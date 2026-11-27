import { getContext, hasContext, setContext } from "svelte";
import { DEFAULT_MANA_I18N, type ManaI18nStrings } from "@mana/core";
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

const MANA_CTX_KEY = Symbol("mana-context");
const THEME_CTX_KEY = Symbol("mana-theme-context");
const HEADING_CTX_KEY = Symbol("mana-heading-level-context");

export const DEFAULT_MANA_CONTEXT: ManaContextValue = {
  i18n: DEFAULT_MANA_I18N,
  theme: "dark",
  density: "default",
  highContrast: false,
  locale: "en-US",
  saturation: 1,
  reducedMotion: false,
};

export function setManaContext(getter: () => ManaContextValue): void {
  setContext(MANA_CTX_KEY, getter);
}

export function getManaContext(): ManaContextValue {
  if (hasContext(MANA_CTX_KEY)) {
    const getter = getContext<() => ManaContextValue>(MANA_CTX_KEY);
    return getter();
  }
  return DEFAULT_MANA_CONTEXT;
}

export function setThemeContext(getter: () => ThemeContextValue): void {
  setContext(THEME_CTX_KEY, getter);
}

export function getThemeContext(): ThemeContextValue {
  if (hasContext(THEME_CTX_KEY)) {
    const getter = getContext<() => ThemeContextValue>(THEME_CTX_KEY);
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

export function setHeadingLevelContext(value: HeadingLevelContextValue): void {
  setContext(HEADING_CTX_KEY, value);
}

export function getHeadingLevel(): number {
  if (hasContext(HEADING_CTX_KEY)) {
    return getContext<HeadingLevelContextValue>(HEADING_CTX_KEY).getLevel();
  }
  return 2;
}
