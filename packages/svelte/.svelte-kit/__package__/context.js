import { getContext, hasContext, setContext } from "svelte";
import { DEFAULT_MANA_I18N } from "@mana/core";
const MANA_CTX_KEY = Symbol("mana-context");
const THEME_CTX_KEY = Symbol("mana-theme-context");
const HEADING_CTX_KEY = Symbol("mana-heading-level-context");
export const DEFAULT_MANA_CONTEXT = {
    i18n: DEFAULT_MANA_I18N,
    theme: "dark",
    density: "default",
    highContrast: false,
    locale: "en-US",
    saturation: 1,
    reducedMotion: false,
};
export function setManaContext(getter) {
    setContext(MANA_CTX_KEY, getter);
}
export function getManaContext() {
    if (hasContext(MANA_CTX_KEY)) {
        const getter = getContext(MANA_CTX_KEY);
        return getter();
    }
    return DEFAULT_MANA_CONTEXT;
}
export function setThemeContext(getter) {
    setContext(THEME_CTX_KEY, getter);
}
export function getThemeContext() {
    if (hasContext(THEME_CTX_KEY)) {
        const getter = getContext(THEME_CTX_KEY);
        return getter();
    }
    const mana = getManaContext();
    return {
        theme: mana.theme,
        density: mana.density,
        contrast: mana.highContrast ? 1.5 : 1,
        saturation: mana.saturation,
    };
}
export function setHeadingLevelContext(value) {
    setContext(HEADING_CTX_KEY, value);
}
export function getHeadingLevel() {
    if (hasContext(HEADING_CTX_KEY)) {
        return getContext(HEADING_CTX_KEY).getLevel();
    }
    return 2;
}
