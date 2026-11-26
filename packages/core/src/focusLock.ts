export interface FocusLockEntry {
  uid: string;
  setEnabled: (enabled: boolean) => void;
  enabled: boolean;
}

class FocusLockStack {
  private locks: FocusLockEntry[] = [];

  add(uid: string, setEnabled: (enabled: boolean) => void): void {
    const prev = this.current();
    if (prev) {
      prev.enabled = false;
      prev.setEnabled(false);
    }
    const entry: FocusLockEntry = { uid, setEnabled, enabled: true };
    this.locks.push(entry);
    setEnabled(true);
  }

  remove(uid: string): void {
    const idx = this.locks.findIndex((l) => l.uid === uid);
    if (idx === -1) return;
    const [removed] = this.locks.splice(idx, 1);
    removed.enabled = false;
    removed.setEnabled(false);
    const next = this.current();
    if (next && !next.enabled) {
      next.enabled = true;
      next.setEnabled(true);
    }
  }

  current(): FocusLockEntry | undefined {
    return this.locks[this.locks.length - 1];
  }

  isActive(): boolean {
    return this.locks.length > 0;
  }
}

export const focusLockStack = new FocusLockStack();

export function isFocusLockActive(): boolean {
  return focusLockStack.isActive();
}

export function getTabbableElements(container: HTMLElement): HTMLElement[] {
  const result: HTMLElement[] = [];
  const walker = container.ownerDocument.createTreeWalker(container, NodeFilter.SHOW_ELEMENT, {
    acceptNode(node) {
      const el = node as HTMLElement & { disabled?: boolean };
      if (el.disabled) return NodeFilter.FILTER_SKIP;
      if (el.getAttribute("aria-hidden") === "true") return NodeFilter.FILTER_REJECT;
      if (el.tabIndex >= 0) return NodeFilter.FILTER_ACCEPT;
      return NodeFilter.FILTER_SKIP;
    },
  });
  let curr = walker.nextNode();
  while (curr) {
    result.push(curr as HTMLElement);
    curr = walker.nextNode();
  }
  return result;
}

export function focusFirstOrContainer(container: HTMLElement, reverse = false): void {
  const tabbable = getTabbableElements(container);
  if (tabbable.length > 0) {
    (reverse ? tabbable[tabbable.length - 1] : tabbable[0]).focus();
  } else {
    container.focus();
  }
}
