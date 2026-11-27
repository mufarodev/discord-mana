import type { Snippet } from "svelte";
import type { HTMLButtonAttributes } from "svelte/elements";
import { type TextVariant } from "@mana/tokens";
interface Props extends HTMLButtonAttributes {
    variant?: "primary" | "secondary" | "critical" | "always-white" | (string & {});
    textVariant?: TextVariant;
    text?: string;
    children?: Snippet;
}
declare const TextButton: import("svelte").Component<Props, {}, "">;
type TextButton = ReturnType<typeof TextButton>;
export default TextButton;
