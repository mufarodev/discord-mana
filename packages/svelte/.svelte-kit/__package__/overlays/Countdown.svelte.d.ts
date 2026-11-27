import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLSpanElement> {
    endTime: number | string | Date;
    variant?: "overlay-secondary" | "primary" | "secondary" | (string & {});
    showDays?: boolean;
    oncomplete?: () => void;
}
declare const Countdown: import("svelte").Component<Props, {}, "">;
type Countdown = ReturnType<typeof Countdown>;
export default Countdown;
