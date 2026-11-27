import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLDivElement> {
    type?: "info" | "warning" | "critical" | "success" | "positive";
    title?: string;
    message?: string;
    dismissible?: boolean;
    ondismiss?: () => void;
    children?: Snippet;
}
declare const InlineNotice: import("svelte").Component<Props, {}, "">;
type InlineNotice = ReturnType<typeof InlineNotice>;
export default InlineNotice;
