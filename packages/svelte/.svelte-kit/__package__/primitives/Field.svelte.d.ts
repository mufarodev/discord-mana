import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLDivElement> {
    label?: string;
    description?: string;
    errorMessage?: string;
    helperText?: string;
    required?: boolean;
    disabled?: boolean;
    layout?: "vertical" | "horizontal";
    forId?: string;
    children?: Snippet;
}
declare const Field: import("svelte").Component<Props, {}, "">;
type Field = ReturnType<typeof Field>;
export default Field;
