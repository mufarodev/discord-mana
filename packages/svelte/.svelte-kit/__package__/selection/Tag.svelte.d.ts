import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    label: string;
    variant?: "default" | "brand" | "positive" | "warning" | "critical" | (string & {});
    size?: "xs" | "sm" | "md";
    selected?: boolean;
    disabled?: boolean;
    removable?: boolean;
    onchange?: (selected: boolean) => void;
    onremove?: () => void;
}
declare const Tag: import("svelte").Component<Props, {}, "selected">;
type Tag = ReturnType<typeof Tag>;
export default Tag;
