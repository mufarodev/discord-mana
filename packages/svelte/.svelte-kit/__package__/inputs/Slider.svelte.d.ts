import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange" | "oninput"> {
    value?: number;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    marks?: readonly number[];
    showBubble?: boolean;
    oninput?: (value: number) => void;
    onchange?: (value: number) => void;
}
declare const Slider: import("svelte").Component<Props, {}, "value">;
type Slider = ReturnType<typeof Slider>;
export default Slider;
