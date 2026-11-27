import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type TextVariant } from "@mana/tokens";
interface Props extends Omit<HTMLAttributes<HTMLElement>, "color"> {
    variant?: TextVariant;
    tag?: string;
    selectable?: boolean;
    lineClamp?: number;
    color?: "currentColor" | "none" | string;
    tabularNumbers?: boolean;
    scaleFontToUserSetting?: boolean;
    children?: Snippet;
}
declare const Text: import("svelte").Component<Props, {}, "">;
type Text = ReturnType<typeof Text>;
export default Text;
