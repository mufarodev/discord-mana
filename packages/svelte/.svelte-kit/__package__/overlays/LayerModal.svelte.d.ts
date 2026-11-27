import type { Snippet } from "svelte";
interface Props {
    open?: boolean;
    dismissable?: boolean;
    "aria-label"?: string;
    class?: string;
    onclose?: () => void;
    children?: Snippet;
}
declare const LayerModal: import("svelte").Component<Props, {}, "open">;
type LayerModal = ReturnType<typeof LayerModal>;
export default LayerModal;
