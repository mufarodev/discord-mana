import type { HTMLAttributes } from "svelte/elements";
export interface TagItemConfig {
    id: string;
    label: string;
    selected?: boolean;
    disabled?: boolean;
    removable?: boolean;
}
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    items: readonly TagItemConfig[];
    layout?: "inline" | "wrap";
    size?: "xs" | "sm" | "md";
    variant?: string;
    onchange?: (id: string, selected: boolean, item: TagItemConfig) => void;
    onremove?: (id: string, item: TagItemConfig) => void;
}
declare const TagGroup: import("svelte").Component<Props, {}, "">;
type TagGroup = ReturnType<typeof TagGroup>;
export default TagGroup;
