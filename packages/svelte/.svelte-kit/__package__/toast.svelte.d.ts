import { clearToasts, createToast, dismissToast, getToastQueues, popToast, showToast, subscribeToasts, type ToastItem, type ToastOptions, type ToastSurface, type ToastVariant } from "@mana/core";
export { clearToasts, createToast, dismissToast, getToastQueues, popToast, showToast, subscribeToasts, type ToastItem, type ToastOptions, type ToastSurface, type ToastVariant, };
export declare function useToasts(surface?: ToastSurface | (() => ToastSurface)): {
    readonly current: ToastItem | null;
    readonly queue: readonly ToastItem[];
};
