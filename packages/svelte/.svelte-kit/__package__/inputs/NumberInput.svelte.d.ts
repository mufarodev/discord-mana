import type { HTMLInputAttributes } from "svelte/elements";
interface Props extends Omit<HTMLInputAttributes, "size" | "value" | "min" | "max" | "step" | "onchange"> {
    value?: number;
    min?: number;
    max?: number;
    step?: number;
    size?: "sm" | "md";
    onchange?: (value: number) => void;
}
declare const NumberInput: import("svelte").Component<Props, {}, "value">;
type NumberInput = ReturnType<typeof NumberInput>;
export default NumberInput;
