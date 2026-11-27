import type { HTMLAttributes } from "svelte/elements";
export interface ChannelItemDef {
    id: string;
    name: string;
    kind?: "text" | "voice" | "announcement" | "forum" | "stage" | "custom";
    unread?: boolean;
    muted?: boolean;
    mentions?: number;
}
export interface ChannelCategoryDef {
    id: string;
    label: string;
    defaultCollapsed?: boolean;
    channels: readonly ChannelItemDef[];
}
interface Props extends Omit<HTMLAttributes<HTMLElement>, "onselect"> {
    title: string;
    categories: readonly ChannelCategoryDef[];
    activeChannelId?: string;
    onselect?: (channelId: string, channel: ChannelItemDef) => void;
}
declare const ChannelSidebar: import("svelte").Component<Props, {}, "activeChannelId">;
type ChannelSidebar = ReturnType<typeof ChannelSidebar>;
export default ChannelSidebar;
