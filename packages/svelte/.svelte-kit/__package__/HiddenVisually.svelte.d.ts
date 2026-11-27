import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLElement> {
    tag?: string;
    showOnFocus?: boolean;
    children?: Snippet;
}
declare const HiddenVisually: import("svelte").Component<Props, {}, "">;
type HiddenVisually = ReturnType<typeof HiddenVisually>;
export default HiddenVisually;
