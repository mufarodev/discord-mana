import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLDivElement> {
    surfaceStyle?: "inset" | "flush";
    sidebarStyle?: "outer" | "inner";
    framed?: boolean;
    height?: number | string;
    sidebarWidth?: number;
    asideWidth?: number;
    asideOpen?: boolean;
    topBar?: Snippet;
    rail?: Snippet;
    sidebar?: Snippet;
    dock?: Snippet;
    header?: Snippet;
    aside?: Snippet;
    statusBar?: Snippet;
    children?: Snippet;
}
declare const AppShell: import("svelte").Component<Props, {}, "">;
type AppShell = ReturnType<typeof AppShell>;
export default AppShell;
