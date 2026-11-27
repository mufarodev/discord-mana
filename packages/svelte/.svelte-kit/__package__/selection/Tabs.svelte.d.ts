import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
export interface TabItemConfig {
    id: string;
    label: string;
    disabled?: boolean;
    content?: string;
}
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    items: readonly TabItemConfig[];
    value?: string;
    variant?: "default" | "pill" | (string & {});
    onchange?: (value: string, item: TabItemConfig) => void;
    panel?: Snippet<[TabItemConfig]>;
}
declare const Tabs: import("svelte").Component<Props, {}, "value">;
type Tabs = ReturnType<typeof Tabs>;
export default Tabs;
