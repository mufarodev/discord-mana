import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLElement> {
    name?: string;
    status?: "online" | "idle" | "dnd" | "offline";
    statusText?: string;
    avatarSrc?: string;
    muted?: boolean;
    deafened?: boolean;
    onprofileclick?: () => void;
    onmutetoggle?: (muted: boolean) => void;
    ondeafentoggle?: (deafened: boolean) => void;
    onsettingsclick?: () => void;
}
declare const UserDock: import("svelte").Component<Props, {}, "muted" | "deafened">;
type UserDock = ReturnType<typeof UserDock>;
export default UserDock;
