import type { HTMLAttributes } from "svelte/elements";
import { type ListOptionItem } from "./ListBox.svelte";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    options: readonly ListOptionItem[];
    value?: string;
    placeholder?: string;
    disabled?: boolean;
    readonly?: boolean;
    clearable?: boolean;
    fullWidth?: boolean;
    onchange?: (value: string, item: ListOptionItem | null) => void;
}
declare const Select: import("svelte").Component<Props, {}, "value">;
type Select = ReturnType<typeof Select>;
export default Select;
