import type { Component, Snippet } from "svelte";
import type { HTMLButtonAttributes } from "svelte/elements";
import type { ManaIconProps } from "../icons/makeIcon.js";
interface Props extends HTMLButtonAttributes {
    variant?: "icon-only" | "primary" | "secondary" | "critical-primary" | "critical-secondary" | "overlay-primary" | "overlay-secondary" | "input-accessory";
    size?: "xs" | "sm" | "md";
    icon?: Component<ManaIconProps>;
    children?: Snippet;
}
declare const IconButton: Component<Props, {}, "">;
type IconButton = ReturnType<typeof IconButton>;
export default IconButton;
