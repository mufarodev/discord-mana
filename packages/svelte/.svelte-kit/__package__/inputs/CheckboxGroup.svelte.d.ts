import type { HTMLAttributes } from "svelte/elements";
export interface CheckboxOptionItem {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
}
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    options: readonly CheckboxOptionItem[];
    values?: string[];
    disabled?: boolean;
    onchange?: (values: string[]) => void;
}
declare const CheckboxGroup: import("svelte").Component<Props, {}, "values">;
type CheckboxGroup = ReturnType<typeof CheckboxGroup>;
export default CheckboxGroup;
