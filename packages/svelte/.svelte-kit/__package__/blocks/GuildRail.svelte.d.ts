import type { HTMLAttributes } from "svelte/elements";
export interface GuildRailItemDef {
    type?: "item";
    id: string;
    name: string;
    iconSrc?: string;
    acronym?: string;
    color?: string;
    unread?: boolean;
    mentions?: number;
    action?: boolean;
}
export interface GuildRailFolderDef {
    type: "folder";
    id: string;
    name: string;
    color?: string;
    defaultExpanded?: boolean;
    items: readonly GuildRailItemDef[];
}
export type GuildRailEntryDef = GuildRailItemDef | GuildRailFolderDef;
interface Props extends Omit<HTMLAttributes<HTMLElement>, "onselect"> {
    items: readonly GuildRailEntryDef[];
    activeId?: string;
    hasDock?: boolean;
    onselect?: (id: string, item: GuildRailItemDef) => void;
}
declare const GuildRail: import("svelte").Component<Props, {}, "activeId">;
type GuildRail = ReturnType<typeof GuildRail>;
export default GuildRail;
