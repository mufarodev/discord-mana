import type { SVGAttributes } from "svelte/elements";
import { type IconElement, type ManaIconSize } from "./makeIcon.js";
interface Props extends Omit<SVGAttributes<SVGSVGElement>, "color"> {
    size?: ManaIconSize;
    color?: string;
    els?: readonly IconElement[];
}
declare const ManaIcon: import("svelte").Component<Props, {}, "">;
type ManaIcon = ReturnType<typeof ManaIcon>;
export default ManaIcon;
