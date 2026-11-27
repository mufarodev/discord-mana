import type { Snippet } from "svelte";
import type { HTMLButtonAttributes } from "svelte/elements";
interface Props extends Omit<HTMLButtonAttributes, "onchange"> {
    pressed?: boolean;
    size?: "xs" | "sm" | "md";
    text?: string;
    onchange?: (pressed: boolean) => void;
    children?: Snippet;
}
declare const ToggleButton: import("svelte").Component<Props, {}, "pressed">;
type ToggleButton = ReturnType<typeof ToggleButton>;
export default ToggleButton;
