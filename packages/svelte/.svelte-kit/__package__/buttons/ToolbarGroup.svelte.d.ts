import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLDivElement> {
    children?: Snippet;
}
declare const ToolbarGroup: import("svelte").Component<Props, {}, "">;
type ToolbarGroup = ReturnType<typeof ToolbarGroup>;
export default ToolbarGroup;
