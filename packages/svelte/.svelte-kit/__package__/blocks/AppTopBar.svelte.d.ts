import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLElement> {
    centerAlign?: "start" | "center";
    height?: number;
    leading?: Snippet;
    center?: Snippet;
    trailing?: Snippet;
    children?: Snippet;
}
declare const AppTopBar: import("svelte").Component<Props, {}, "">;
type AppTopBar = ReturnType<typeof AppTopBar>;
export default AppTopBar;
