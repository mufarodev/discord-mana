import type { Component, Snippet } from "svelte";
import type { HTMLButtonAttributes } from "svelte/elements";
import type { ManaIconProps } from "../icons/makeIcon.js";
interface Props extends Omit<HTMLButtonAttributes, "onchange"> {
    pressed?: boolean;
    variant?: "primary" | "secondary" | "overlay" | (string & {});
    size?: "xs" | "sm" | "md";
    icon?: Component<ManaIconProps>;
    onchange?: (pressed: boolean) => void;
    children?: Snippet;
}
declare const ToggleIconButton: Component<Props, {}, "pressed">;
type ToggleIconButton = ReturnType<typeof ToggleIconButton>;
export default ToggleIconButton;
