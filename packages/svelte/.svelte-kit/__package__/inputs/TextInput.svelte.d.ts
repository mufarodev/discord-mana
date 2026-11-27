import type { Snippet } from "svelte";
import type { HTMLInputAttributes } from "svelte/elements";
interface Props extends Omit<HTMLInputAttributes, "size" | "value" | "oninput"> {
    value?: string;
    size?: "sm" | "md";
    clearable?: boolean;
    error?: boolean;
    showCharacterCount?: boolean;
    leading?: Snippet;
    trailing?: Snippet;
    oninput?: (value: string) => void;
    onclear?: () => void;
}
declare const TextInput: import("svelte").Component<Props, {}, "value">;
type TextInput = ReturnType<typeof TextInput>;
export default TextInput;
