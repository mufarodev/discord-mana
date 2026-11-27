import type { HTMLAttributes } from "svelte/elements";
export interface EmbedFieldDef {
    name: string;
    value: string;
    inline?: boolean;
}
interface Props extends HTMLAttributes<HTMLElement> {
    title?: string;
    description?: string;
    url?: string;
    color?: string;
    provider?: string;
    authorName?: string;
    authorIcon?: string;
    footer?: string;
    footerIcon?: string;
    timestamp?: string;
    thumbnailSrc?: string;
    imageSrc?: string;
    fields?: readonly EmbedFieldDef[];
}
declare const Embed: import("svelte").Component<Props, {}, "">;
type Embed = ReturnType<typeof Embed>;
export default Embed;
