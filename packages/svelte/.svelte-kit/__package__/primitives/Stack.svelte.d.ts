import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { SpaceToken } from "@mana/tokens";
interface Props extends HTMLAttributes<HTMLDivElement> {
    gap?: SpaceToken | string;
    direction?: "vertical" | "horizontal";
    align?: "start" | "center" | "end" | "stretch" | "baseline";
    justify?: "start" | "center" | "end" | "space-between" | "space-around" | "space-evenly";
    wrap?: boolean;
    padding?: SpaceToken | string;
    fullWidth?: boolean;
    children?: Snippet;
}
declare const Stack: import("svelte").Component<Props, {}, "">;
type Stack = ReturnType<typeof Stack>;
export default Stack;
