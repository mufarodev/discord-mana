import type { HTMLAttributes } from "svelte/elements";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    start?: string;
    end?: string;
    min?: string;
    max?: string;
    disabled?: boolean;
    onchange?: (range: {
        start: string;
        end: string;
    }) => void;
}
declare const RangeCalendar: import("svelte").Component<Props, {}, "end" | "start">;
type RangeCalendar = ReturnType<typeof RangeCalendar>;
export default RangeCalendar;
