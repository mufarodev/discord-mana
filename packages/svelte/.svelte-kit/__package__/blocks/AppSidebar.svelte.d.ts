import type { HTMLAttributes } from "svelte/elements";
export interface SidebarNavItem {
    id: string;
    label: string;
    badge?: string;
    disabled?: boolean;
    variant?: "default" | "destructive";
}
export interface SidebarNavGroup {
    id: string;
    label?: string;
    collapsible?: boolean;
    defaultCollapsed?: boolean;
    items: readonly SidebarNavItem[];
}
interface Props extends Omit<HTMLAttributes<HTMLElement>, "onselect"> {
    groups: readonly SidebarNavGroup[];
    activeId?: string;
    searchable?: boolean;
    searchPlaceholder?: string;
    onselect?: (id: string, item: SidebarNavItem) => void;
}
declare const AppSidebar: import("svelte").Component<Props, {}, "activeId">;
type AppSidebar = ReturnType<typeof AppSidebar>;
export default AppSidebar;
