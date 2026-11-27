import type { Snippet } from "svelte";
import { type Placement } from "@mana/core";
interface Props {
    text: string;
    shortcut?: string;
    position?: Placement;
    forceOpen?: boolean;
    children?: Snippet;
}
declare const Tooltip: import("svelte").Component<Props, {}, "">;
type Tooltip = ReturnType<typeof Tooltip>;
export default Tooltip;
