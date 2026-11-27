import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLButtonElement>, "onchange"> {
    checked?: boolean;
    disabled?: boolean;
    hasIcon?: boolean;
    label?: string;
    onchange?: (checked: boolean) => void;
}
declare const Switch: import("svelte").Component<Props, {}, "checked">;
type Switch = ReturnType<typeof Switch>;
export default Switch;
