import type { Snippet } from "svelte";
import { type ManaDensity, type ManaTheme } from "@mana/tokens";
interface Props {
    theme?: ManaTheme;
    density?: ManaDensity;
    disableAdaptiveTheme?: boolean;
    reduceAdaptiveTheme?: boolean;
    class?: string;
    children?: Snippet<[string]>;
}
declare const ThemeProvider: import("svelte").Component<Props, {}, "">;
type ThemeProvider = ReturnType<typeof ThemeProvider>;
export default ThemeProvider;
