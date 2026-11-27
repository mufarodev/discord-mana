import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type TextVariant } from "@mana/tokens";
interface Props extends Omit<HTMLAttributes<HTMLElement>, "color"> {
    variant?: TextVariant;
    level?: number;
    color?: "currentColor" | "none" | string;
    children?: Snippet;
}
declare const Heading: import("svelte").Component<Props, {}, "">;
type Heading = ReturnType<typeof Heading>;
export default Heading;
