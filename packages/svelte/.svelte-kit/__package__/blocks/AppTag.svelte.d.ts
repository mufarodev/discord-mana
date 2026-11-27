import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLSpanElement> {
    label?: string;
    verified?: boolean;
}
declare const AppTag: import("svelte").Component<Props, {}, "">;
type AppTag = ReturnType<typeof AppTag>;
export default AppTag;
