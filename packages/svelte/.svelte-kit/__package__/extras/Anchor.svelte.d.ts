import type { Snippet } from "svelte";
import type { HTMLAnchorAttributes } from "svelte/elements";
interface Props extends HTMLAnchorAttributes {
    href?: string;
    underlineOnHover?: boolean;
    children?: Snippet;
}
declare const Anchor: import("svelte").Component<Props, {}, "">;
type Anchor = ReturnType<typeof Anchor>;
export default Anchor;
