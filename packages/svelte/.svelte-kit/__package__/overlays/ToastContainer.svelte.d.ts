import { type ToastSurface } from "@mana/core";
interface Props {
    surface?: ToastSurface;
    position?: "top" | "bottom";
}
declare const ToastContainer: import("svelte").Component<Props, {}, "">;
type ToastContainer = ReturnType<typeof ToastContainer>;
export default ToastContainer;
