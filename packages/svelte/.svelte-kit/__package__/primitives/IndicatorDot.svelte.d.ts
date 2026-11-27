import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLSpanElement> {
    variant?: "primary" | "secondary" | "brand" | "positive" | "warning" | "critical" | (string & {});
    size?: "xs" | "sm" | "md" | "lg";
    cutout?: string;
}
declare const IndicatorDot: import("svelte").Component<Props, {}, "">;
type IndicatorDot = ReturnType<typeof IndicatorDot>;
export default IndicatorDot;
