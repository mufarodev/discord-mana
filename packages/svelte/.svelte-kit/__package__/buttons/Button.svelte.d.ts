import type { Component, Snippet } from "svelte";
import type { HTMLButtonAttributes } from "svelte/elements";
import type { ManaIconProps } from "../icons/makeIcon.js";
export type ButtonVariant = "primary" | "secondary" | "critical-primary" | "critical-secondary" | "active" | "overlay-primary" | "overlay-secondary" | "icon-only" | "input-accessory" | "expressive";
interface Props extends HTMLButtonAttributes {
    variant?: ButtonVariant;
    size?: "xs" | "sm" | "md";
    text?: string;
    loading?: boolean;
    fullWidth?: boolean;
    rounded?: boolean;
    minWidth?: number | string;
    icon?: Component<ManaIconProps>;
    iconPosition?: "start" | "end";
    children?: Snippet;
}
declare const Button: Component<Props, {}, "">;
type Button = ReturnType<typeof Button>;
export default Button;
