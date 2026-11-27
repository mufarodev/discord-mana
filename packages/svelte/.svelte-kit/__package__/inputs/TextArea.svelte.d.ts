import type { HTMLTextareaAttributes } from "svelte/elements";
interface Props extends Omit<HTMLTextareaAttributes, "value" | "oninput"> {
    value?: string;
    error?: boolean;
    showCharacterCount?: boolean;
    oninput?: (value: string) => void;
}
declare const TextArea: import("svelte").Component<Props, {}, "value">;
type TextArea = ReturnType<typeof TextArea>;
export default TextArea;
