import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLElement> {
    tag?: string;
    disabled?: boolean;
    children?: Snippet;
}
declare const Clickable: import("svelte").Component<Props, {}, "">;
type Clickable = ReturnType<typeof Clickable>;
export default Clickable;
