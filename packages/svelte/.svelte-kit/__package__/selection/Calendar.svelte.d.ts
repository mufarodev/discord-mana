import type { HTMLAttributes } from "svelte/elements";
import { type CalendarDateValue } from "@mana/core";
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    value?: string;
    min?: string;
    max?: string;
    disabled?: boolean;
    onchange?: (value: string, date: CalendarDateValue) => void;
}
declare const Calendar: import("svelte").Component<Props, {}, "value">;
type Calendar = ReturnType<typeof Calendar>;
export default Calendar;
