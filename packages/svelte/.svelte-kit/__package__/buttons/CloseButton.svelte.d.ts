import type { HTMLButtonAttributes } from "svelte/elements";
interface Props extends HTMLButtonAttributes {
    size?: "xs" | "sm" | "md";
}
declare const CloseButton: import("svelte").Component<Props, {}, "">;
type CloseButton = ReturnType<typeof CloseButton>;
export default CloseButton;
