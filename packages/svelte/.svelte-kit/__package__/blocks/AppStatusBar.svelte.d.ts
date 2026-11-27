import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLElement> {
    leading?: Snippet;
    trailing?: Snippet;
    children?: Snippet;
}
declare const AppStatusBar: import("svelte").Component<Props, {}, "">;
type AppStatusBar = ReturnType<typeof AppStatusBar>;
export default AppStatusBar;
