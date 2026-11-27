import type { HTMLAttributes } from "svelte/elements";
export interface ListOptionItem {
    id?: string;
    value: string;
    label: string;
    group?: string;
    disabled?: boolean;
}
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    items: readonly ListOptionItem[];
    value?: string;
    emptyText?: string;
    scrollable?: boolean;
    onchange?: (value: string, item: ListOptionItem) => void;
}
declare const ListBox: import("svelte").Component<Props, {}, "value">;
type ListBox = ReturnType<typeof ListBox>;
export default ListBox;
