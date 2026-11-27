import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLDivElement> {
    variant?: "purple" | "blue" | "pink" | "green" | "orange" | (string & {});
    offsetBottom?: string;
    children?: Snippet;
}
declare const Gradient: import("svelte").Component<Props, {}, "">;
type Gradient = ReturnType<typeof Gradient>;
export default Gradient;
