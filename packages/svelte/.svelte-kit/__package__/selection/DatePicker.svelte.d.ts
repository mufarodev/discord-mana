import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    value?: string;
    min?: string;
    max?: string;
    placeholder?: string;
    disabled?: boolean;
    onchange?: (value: string) => void;
}
declare const DatePicker: import("svelte").Component<Props, {}, "value">;
type DatePicker = ReturnType<typeof DatePicker>;
export default DatePicker;
