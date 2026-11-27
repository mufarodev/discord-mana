import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLDivElement> {
    orientation?: "vertical" | "horizontal";
    variant?: "thin" | "auto" | "none";
    fade?: boolean;
    children?: Snippet;
}
declare const Scroller: import("svelte").Component<Props, {}, "">;
type Scroller = ReturnType<typeof Scroller>;
export default Scroller;
