import type { Snippet } from "svelte";
interface Props {
    open?: boolean;
    title?: string;
    body?: string;
    confirmText?: string;
    cancelText?: string;
    variant?: "primary" | "critical";
    onconfirm?: () => void;
    oncancel?: () => void;
    children?: Snippet;
}
declare const ConfirmModal: import("svelte").Component<Props, {}, "open">;
type ConfirmModal = ReturnType<typeof ConfirmModal>;
export default ConfirmModal;
