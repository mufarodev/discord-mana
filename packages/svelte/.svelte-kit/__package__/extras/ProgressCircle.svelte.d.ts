import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLDivElement> {
    value: number;
    max?: number;
    size?: number;
    strokeWidth?: number;
    children?: Snippet;
}
declare const ProgressCircle: import("svelte").Component<Props, {}, "">;
type ProgressCircle = ReturnType<typeof ProgressCircle>;
export default ProgressCircle;
