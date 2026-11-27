export declare const SpinnerTypes: {
    readonly WANDERING_CUBES: "wanderingCubes";
    readonly CHASING_DOTS: "chasingDots";
    readonly PULSING_ELLIPSIS: "pulsingEllipsis";
    readonly SPINNING_CIRCLE: "spinningCircle";
    readonly SPINNING_CIRCLE_SIMPLE: "spinningCircleSimple";
    readonly LOW_MOTION: "lowMotion";
};
export type SpinnerType = (typeof SpinnerTypes)[keyof typeof SpinnerTypes];
import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLDivElement> {
    type?: SpinnerType;
    animated?: boolean;
}
declare const Spinner: import("svelte").Component<Props, {}, "">;
type Spinner = ReturnType<typeof Spinner>;
export default Spinner;
