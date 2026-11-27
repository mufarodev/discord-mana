import { clearToasts, createToast, dismissToast, getToastQueues, popToast, showToast, subscribeToasts, } from "@mana/core";
export { clearToasts, createToast, dismissToast, getToastQueues, popToast, showToast, subscribeToasts, };
export function useToasts(surface = "app") {
    const getSurface = typeof surface === "function" ? surface : () => surface;
    let items = $state(getToastQueues()[getSurface()] ?? []);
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
