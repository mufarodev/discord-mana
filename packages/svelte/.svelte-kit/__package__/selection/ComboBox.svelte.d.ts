import type { HTMLAttributes } from "svelte/elements";
import { type ListOptionItem } from "./ListBox.svelte";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    options: readonly ListOptionItem[];
    value?: string;
    placeholder?: string;
    disabled?: boolean;
    fullWidth?: boolean;
    onchange?: (value: string, item: ListOptionItem) => void;
}
declare const ComboBox: import("svelte").Component<Props, {}, "value">;
type ComboBox = ReturnType<typeof ComboBox>;
export default ComboBox;
