import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLSpanElement> {
    label: string;
    iconSrc?: string;
    clickable?: boolean;
}
declare const ServerTag: import("svelte").Component<Props, {}, "">;
type ServerTag = ReturnType<typeof ServerTag>;
export default ServerTag;
