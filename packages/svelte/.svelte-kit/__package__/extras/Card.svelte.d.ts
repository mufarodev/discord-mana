import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { SpaceToken } from "@mana/tokens";
interface Props extends HTMLAttributes<HTMLDivElement> {
    type?: "primary" | "editable" | "warning" | "danger" | "success" | "brand" | (string & {});
    outline?: boolean;
    padding?: SpaceToken | string;
    children?: Snippet;
}
declare const Card: import("svelte").Component<Props, {}, "">;
type Card = ReturnType<typeof Card>;
export default Card;
