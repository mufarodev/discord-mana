import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
export interface HeaderBarActionDef {
    id: string;
    label: string;
    active?: boolean;
    dot?: boolean;
}
interface Props extends HTMLAttributes<HTMLElement> {
    title: string;
    topic?: string;
    searchable?: boolean;
    searchPlaceholder?: string;
    searchValue?: string;
    actions?: readonly HeaderBarActionDef[];
    leading?: Snippet;
    trailing?: Snippet;
    onaction?: (id: string, action: HeaderBarActionDef) => void;
    onsearch?: (value: string) => void;
}
declare const HeaderBar: import("svelte").Component<Props, {}, "searchValue">;
type HeaderBar = ReturnType<typeof HeaderBar>;
export default HeaderBar;
