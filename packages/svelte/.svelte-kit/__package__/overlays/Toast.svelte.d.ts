import type { HTMLAttributes } from "svelte/elements";
import { type ToastVariant } from "@mana/core";
interface Props extends HTMLAttributes<HTMLDivElement> {
    text: string;
    variant?: ToastVariant;
}
declare const Toast: import("svelte").Component<Props, {}, "">;
type Toast = ReturnType<typeof Toast>;
export default Toast;
