import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
export interface MessageReactionDef {
    id: string;
    emoji: string;
    count: number;
    active?: boolean;
}
interface Props extends HTMLAttributes<HTMLDivElement> {
    author: string;
    authorColor?: string;
    avatarSrc?: string;
    timestamp?: string;
    isoTimestamp?: string;
    compactTimestamp?: string;
    grouped?: boolean;
    mentioned?: boolean;
    selected?: boolean;
    edited?: boolean;
    content?: string;
    replyAuthor?: string;
    replyPreview?: string;
    reactions?: readonly MessageReactionDef[];
    showAddReaction?: boolean;
    badges?: Snippet;
    accessory?: Snippet;
    children?: Snippet;
    onauthorclick?: (author: string) => void;
    onreactionclick?: (reaction: MessageReactionDef) => void;
    onaddreaction?: () => void;
}
declare const MessageItem: import("svelte").Component<Props, {}, "">;
type MessageItem = ReturnType<typeof MessageItem>;
export default MessageItem;
