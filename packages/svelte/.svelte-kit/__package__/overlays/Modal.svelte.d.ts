import type { Snippet } from "svelte";
interface Props {
    open?: boolean;
    size?: "sm" | "md" | "lg" | "dynamic";
    title?: string;
    subtitle?: string;
    dismissable?: boolean;
    paddingSize?: "sm" | "md" | "lg";
    "aria-label"?: string;
    class?: string;
    onclose?: () => void;
    children?: Snippet;
    footer?: Snippet;
}
declare const Modal: import("svelte").Component<Props, {}, "open">;
type Modal = ReturnType<typeof Modal>;
export default Modal;
