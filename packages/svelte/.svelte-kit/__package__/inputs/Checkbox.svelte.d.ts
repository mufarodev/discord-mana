import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    checked?: boolean;
    indeterminate?: boolean;
    disabled?: boolean;
    label?: string;
    description?: string;
    onchange?: (checked: boolean) => void;
}
declare const Checkbox: import("svelte").Component<Props, {}, "checked" | "indeterminate">;
type Checkbox = ReturnType<typeof Checkbox>;
export default Checkbox;
