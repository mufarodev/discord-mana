export const ModalTransitionState = {
  ENTERING: 0,
  ENTERED: 1,
  EXITING: 2,
  EXITED: 3,
  HIDDEN: 4,
} as const;

export type ModalTransitionStateValue =
  (typeof ModalTransitionState)[keyof typeof ModalTransitionState];

export interface ManagedModalEntry {
  key: string;
  render: (props: { transitionState: ModalTransitionStateValue; onClose: () => Promise<void> }) => unknown;
  onCloseRequest?: () => void;
  onCloseCallback?: () => void;
  instant?: boolean;
  transitionState: ModalTransitionStateValue;
}

type ModalListener = (modals: ManagedModalEntry[]) => void;

let modalId = 0;
let modals: ManagedModalEntry[] = [];
const modalListeners = new Set<ModalListener>();

function emitModals(): void {
  const snap = [...modals];
  for (const l of modalListeners) l(snap);
}

export function openModal(
  render: ManagedModalEntry["render"],
  options: { modalKey?: string; onCloseRequest?: () => void; onCloseCallback?: () => void; instant?: boolean } = {},
): string {
  const key = options.modalKey ?? `mana-modal-${++modalId}`;
  const entry: ManagedModalEntry = {
    key,
    render,
    onCloseRequest: options.onCloseRequest,
    onCloseCallback: options.onCloseCallback,
    instant: options.instant,
    transitionState: ModalTransitionState.ENTERED,
  };
  modals = [...modals.filter((m) => m.key !== key), entry];
  emitModals();
  return key;
}

export function closeModal(key: string): void {
  const target = modals.find((m) => m.key === key);
  if (!target) return;
  modals = modals.filter((m) => m.key !== key);
  emitModals();
  target.onCloseCallback?.();
}

export function closeAllModals(): void {
  const prev = modals;
  modals = [];
  emitModals();
  for (const m of prev) m.onCloseCallback?.();
}

export function getModals(): ManagedModalEntry[] {
  return [...modals];
}

export function subscribeModals(listener: ModalListener): () => void {
  modalListeners.add(listener);
  listener(getModals());
  return () => {
    modalListeners.delete(listener);
  };
}
