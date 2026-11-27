import type { Snippet } from "svelte";
interface Props {
    forceLevel?: number;
    children?: Snippet;
}
declare const HeadingLevelProvider: import("svelte").Component<Props, {}, "">;
type HeadingLevelProvider = ReturnType<typeof HeadingLevelProvider>;
export default HeadingLevelProvider;
