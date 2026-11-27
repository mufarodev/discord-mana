import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLDivElement> {
    label?: string;
    unread?: boolean;
    unreadLabel?: string;
}
declare const MessageDivider: import("svelte").Component<Props, {}, "">;
type MessageDivider = ReturnType<typeof MessageDivider>;
export default MessageDivider;
