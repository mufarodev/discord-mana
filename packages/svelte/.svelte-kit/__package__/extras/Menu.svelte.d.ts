import type { Snippet } from "svelte";
import { type Placement } from "@mana/core";
export interface MenuItemDef {
    type?: "item" | "checkbox" | "group" | "separator";
    id?: string;
    label?: string;
    subtext?: string;
    variant?: "default" | "danger";
    disabled?: boolean;
    checked?: boolean;
}
interface Props {
    open?: boolean;
    items: readonly MenuItemDef[];
    placement?: Placement;
    onselect?: (item: MenuItemDef) => void;
    onchange?: (item: MenuItemDef, checked: boolean) => void;
    trigger?: Snippet<[{
        toggle: () => void;
        open: boolean;
    }]>;
}
declare const Menu: import("svelte").Component<Props, {}, "open">;
type Menu = ReturnType<typeof Menu>;
export default Menu;
