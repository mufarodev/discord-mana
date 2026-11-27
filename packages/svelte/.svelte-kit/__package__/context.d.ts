import { type ManaI18nStrings } from "@mana/core";
import type { ManaDensity, ManaTheme } from "@mana/tokens";
export interface ManaContextValue {
    i18n: ManaI18nStrings;
    theme: ManaTheme;
    density: ManaDensity;
    highContrast: boolean;
    locale: string;
    saturation: number;
    reducedMotion: boolean;
}
export interface ThemeContextValue {
    theme: ManaTheme;
    density: ManaDensity;
    contrast: number;
    saturation: number;
}
export interface HeadingLevelContextValue {
    getLevel: () => number;
}
export declare const DEFAULT_MANA_CONTEXT: ManaContextValue;
export declare function setManaContext(getter: () => ManaContextValue): void;
export declare function getManaContext(): ManaContextValue;
export declare function setThemeContext(getter: () => ThemeContextValue): void;
export declare function getThemeContext(): ThemeContextValue;
export declare function setHeadingLevelContext(value: HeadingLevelContextValue): void;
export declare function getHeadingLevel(): number;
