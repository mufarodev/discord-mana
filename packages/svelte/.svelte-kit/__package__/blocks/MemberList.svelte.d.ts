import type { HTMLAttributes } from "svelte/elements";
export interface MemberItemDef {
    id: string;
    name: string;
    nameColor?: string;
    avatarSrc?: string;
    avatarFallback?: string;
    avatarColor?: string;
    status?: "online" | "idle" | "dnd" | "offline";
    subtitle?: string;
}
export interface MemberGroupDef {
    id: string;
    label: string;
    count?: number;
    items: readonly MemberItemDef[];
}
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onselect"> {
    groups: readonly MemberGroupDef[];
    onselect?: (member: MemberItemDef) => void;
}
declare const MemberList: import("svelte").Component<Props, {}, "">;
type MemberList = ReturnType<typeof MemberList>;
export default MemberList;
