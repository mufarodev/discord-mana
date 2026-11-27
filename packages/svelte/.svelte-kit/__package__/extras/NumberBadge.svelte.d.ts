import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLSpanElement> {
    count: number;
    max?: number;
    shape?: "round" | "round-left" | "round-right" | "square" | (string & {});
    color?: string;
}
declare const NumberBadge: import("svelte").Component<Props, {}, "">;
type NumberBadge = ReturnType<typeof NumberBadge>;
export default NumberBadge;
