import {
  clearToasts,
  createToast,
  dismissToast,
  getToastQueues,
  popToast,
  showToast,
  subscribeToasts,
  type ToastItem,
  type ToastOptions,
  type ToastSurface,
  type ToastVariant,
} from "@mana/core";

export {
  clearToasts,
  createToast,
  dismissToast,
  getToastQueues,
  popToast,
  showToast,
  subscribeToasts,
  type ToastItem,
  type ToastOptions,
  type ToastSurface,
  type ToastVariant,
};

export function useToasts(surface: ToastSurface | (() => ToastSurface) = "app"): {
  readonly current: ToastItem | null;
  readonly queue: readonly ToastItem[];
} {
  const getSurface = typeof surface === "function" ? surface : () => surface;
  let items = $state<ToastItem[]>(getToastQueues()[getSurface()] ?? []);

  $effect(() => {
    const s = getSurface();
    return subscribeToasts((queues) => {
      items = queues[s] ?? [];
    });
  });

  return {
    get current() {
      return items[0] ?? null;
    },
    get queue() {
      return items;
    },
  };
}
