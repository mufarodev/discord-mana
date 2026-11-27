import type { Snippet } from "svelte";
import { type Placement } from "@mana/core";
interface Props {
    open?: boolean;
    title?: string;
    body?: string;
    size?: "sm" | "md" | "lg";
    gradient?: string;
    placement?: Placement;
    dismissable?: boolean;
    class?: string;
    trigger?: Snippet<[{
        toggle: () => void;
        open: boolean;
    }]>;
    children?: Snippet;
}
declare const Popover: import("svelte").Component<Props, {}, "open">;
type Popover = ReturnType<typeof Popover>;
export default Popover;
