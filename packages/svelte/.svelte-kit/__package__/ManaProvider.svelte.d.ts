import type { Snippet } from "svelte";
import { type ManaI18nStrings } from "@mana/core";
import { type ManaDensity, type ManaTheme } from "@mana/tokens";
interface Props {
    theme?: ManaTheme;
    density?: ManaDensity;
    highContrast?: boolean;
    reducedMotion?: boolean;
    locale?: string;
    saturation?: number;
    i18n?: Partial<ManaI18nStrings>;
    applyToDocument?: boolean;
    class?: string;
    children?: Snippet;
}
declare const ManaProvider: import("svelte").Component<Props, {}, "">;
type ManaProvider = ReturnType<typeof ManaProvider>;
export default ManaProvider;
