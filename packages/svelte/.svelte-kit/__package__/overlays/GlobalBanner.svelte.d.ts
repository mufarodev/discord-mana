import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLDivElement> {
    message: string;
    type?: "info" | "warning" | "critical" | "positive" | "brand" | (string & {});
    dismissible?: boolean;
    actionText?: string;
    onaction?: () => void;
    ondismiss?: () => void;
}
declare const GlobalBanner: import("svelte").Component<Props, {}, "">;
type GlobalBanner = ReturnType<typeof GlobalBanner>;
export default GlobalBanner;
