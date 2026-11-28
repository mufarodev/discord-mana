import type { Action } from "svelte/action";
import {
  computeFloatingPosition,
  floatingAutoUpdate,
  focusFirstOrContainer,
  getTabbableElements,
  type Placement,
} from "@mana/core";

export interface FocusLockOptions {
  enabled?: boolean | undefined;
  restoreFocus?: boolean | undefined;
}

export const focusLock: Action<HTMLElement, FocusLockOptions | undefined> = (node, initial) => {
  let opts: FocusLockOptions = { enabled: true, restoreFocus: true, ...initial };
  let prevActive: HTMLElement | null = null;

  function onKeyDown(e: KeyboardEvent) {
    if (!opts.enabled || e.key !== "Tab") return;
    const tabbables = getTabbableElements(node);
    if (tabbables.length === 0) {
      e.preventDefault();
      node.focus();
      return;
    }
    const first = tabbables[0];
    const last = tabbables[tabbables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function activate() {
    if (typeof document === "undefined" || !opts.enabled) return;
    prevActive = document.activeElement as HTMLElement | null;
    if (!node.contains(prevActive)) {
      focusFirstOrContainer(node);
    }
    node.addEventListener("keydown", onKeyDown);
  }

  function deactivate() {
    node.removeEventListener("keydown", onKeyDown);
    if (opts.restoreFocus && prevActive && typeof prevActive.focus === "function") {
      prevActive.focus();
    }
    prevActive = null;
  }

  activate();

  return {
    update(next) {
      const wasEnabled = opts.enabled;
      opts = { enabled: true, restoreFocus: true, ...next };
      if (!wasEnabled && opts.enabled) activate();
      else if (wasEnabled && !opts.enabled) deactivate();
    },
    destroy() {
      deactivate();
    },
  };
};

export interface FloatingOptions {
  anchor: HTMLElement | null;
  placement?: Placement | undefined;
  spacing?: number | undefined;
  matchWidth?: boolean | undefined;
}

export const floating: Action<HTMLElement, FloatingOptions> = (node, initial) => {
  let opts = initial;
  let cleanup: (() => void) | null = null;

  function start() {
    cleanup?.();
    cleanup = null;
    if (!opts.anchor || typeof window === "undefined") return;
    const anchor = opts.anchor;
    const update = () => {
      void computeFloatingPosition(anchor, node, {
        placement: opts.placement ?? "bottom-start",
        spacing: opts.spacing ?? 6,
      }).then((pos) => {
        node.style.position = "fixed";
        node.style.left = `${pos.x}px`;
        node.style.top = `${pos.y}px`;
        if (opts.matchWidth) {
          node.style.minWidth = `${anchor.getBoundingClientRect().width}px`;
        }
      });
    };
    cleanup = floatingAutoUpdate(anchor, node, update);
  }

  start();

  return {
    update(next) {
      opts = next;
      start();
    },
    destroy() {
      cleanup?.();
    },
  };
};

export const portal: Action<HTMLElement, boolean | HTMLElement | undefined> = (node, target = true) => {
  function move(t: boolean | HTMLElement | undefined) {
    if (typeof document === "undefined" || !t) return;
    const dest = t === true ? document.body : t;
    if (node.parentNode !== dest) dest.appendChild(node);
  }

  move(target);

  return {
    update(next) {
      move(next);
    },
    destroy() {
      node.remove();
    },
  };
};

let scrollLockCount = 0;
let savedHtmlOverflow = "";
let savedBodyOverflow = "";

export function lockBodyScroll(): () => void {
  if (typeof document === "undefined") return () => {};
  if (scrollLockCount === 0) {
    savedHtmlOverflow = document.documentElement.style.overflow;
    savedBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
  }
  scrollLockCount += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount === 0) {
      document.documentElement.style.overflow = savedHtmlOverflow;
      document.body.style.overflow = savedBodyOverflow;
    }
  };
}

export const scrollLock: Action<HTMLElement, boolean | undefined> = (_node, enabled = true) => {
  let release: (() => void) | null = null;

  function sync(active: boolean) {
    if (active && !release) {
      release = lockBodyScroll();
    } else if (!active && release) {
      release();
      release = null;
    }
  }

  sync(enabled);

  return {
    update(next = true) {
      sync(next);
    },
    destroy() {
      sync(false);
    },
  };
};

/** Port of React `FocusRingControls`: globally toggles focus rings (read by consumers that render them). */
export const FocusRingControls = {
  ringsEnabled: true,
  setRingsEnabled(enabled: boolean) {
    this.ringsEnabled = enabled;
  },
};
