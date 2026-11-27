import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLDivElement> {
    label?: string;
    description?: string;
    disabled?: boolean;
    children?: Snippet;
}
declare const FieldSet: import("svelte").Component<Props, {}, "">;
type FieldSet = ReturnType<typeof FieldSet>;
export default FieldSet;
