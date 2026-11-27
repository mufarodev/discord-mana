import type { HTMLAttributes } from "svelte/elements";
interface Props extends HTMLAttributes<HTMLDivElement> {
    src: string;
    alt?: string;
    aspectRatio?: "16-9" | "4-3" | "1-1" | "21-9" | (string & {});
    type?: "image" | "video";
}
declare const Graphic: import("svelte").Component<Props, {}, "">;
type Graphic = ReturnType<typeof Graphic>;
export default Graphic;
