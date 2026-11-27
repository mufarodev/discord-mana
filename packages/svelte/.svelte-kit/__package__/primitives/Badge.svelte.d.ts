import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLSpanElement> {
    type?: "new" | "beta" | "early_access" | "free_trial" | (string & {});
    variant?: "primary" | "secondary" | "brand" | "expressive" | (string & {});
    customText?: string;
    children?: Snippet;
}
declare const Badge: import("svelte").Component<Props, {}, "">;
type Badge = ReturnType<typeof Badge>;
export default Badge;
