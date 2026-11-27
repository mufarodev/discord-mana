import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onsubmit" | "oninput"> {
    value?: string;
    placeholder?: string;
    disabled?: boolean;
    replyAuthor?: string;
    showSendButton?: boolean;
    onsubmit?: (value: string) => void;
    oninput?: (value: string) => void;
    onreplycancel?: () => void;
}
declare const MessageComposer: import("svelte").Component<Props, {}, "value">;
type MessageComposer = ReturnType<typeof MessageComposer>;
export default MessageComposer;
