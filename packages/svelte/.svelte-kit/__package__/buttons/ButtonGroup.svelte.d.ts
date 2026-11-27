import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { SpaceToken } from "@mana/tokens";
interface Props extends HTMLAttributes<HTMLDivElement> {
    direction?: "horizontal" | "vertical";
    fullWidth?: boolean;
    gap?: SpaceToken | string;
    align?: "start" | "center" | "end" | "stretch";
    justify?: "start" | "center" | "end" | "space-between";
    wrap?: boolean;
    children?: Snippet;
}
declare const ButtonGroup: import("svelte").Component<Props, {}, "">;
type ButtonGroup = ReturnType<typeof ButtonGroup>;
export default ButtonGroup;
