import React, { createContext, useContext, useEffect, useMemo, useRef } from "react";
import {
  applyThemeAttributes,
  getThemeClasses,
  type ManaDensity,
  type ManaTheme,
  type ManaPlatform,
} from "@mana/tokens";
import { cx, DEFAULT_MANA_I18N, type ManaI18nStrings } from "@mana/core";

export interface ManaContextValue {
  i18n: ManaI18nStrings;
  theme: ManaTheme;
  density: ManaDensity;
  highContrast: boolean;
  locale: string;
  saturation: number;
  defaultLayerContext?: unknown;
  trackImpression?: (event: { componentName: string; payload: unknown }) => void;
  isWindowFocused?: () => boolean;
  isMainWindowVisible?: () => boolean;
  dynamicGraphicComponents?: Record<string, React.ComponentType<Record<string, unknown>>>;
}

const DEFAULT_MANA_CONTEXT: ManaContextValue = {
  i18n: DEFAULT_MANA_I18N,
  theme: "dark",
  density: "default",
  highContrast: false,
  locale: "en-US",
  saturation: 1,
};

export const ManaContext = createContext<ManaContextValue>(DEFAULT_MANA_CONTEXT);

export function useManaContext(): ManaContextValue {
  return useContext(ManaContext);
}

export interface ManaProviderProps {
  theme?: ManaTheme;
  density?: ManaDensity;
  highContrast?: boolean;
  /** Metric set: "auto" detects touch devices (default), or force "mobile" / "desktop". */
  platform?: ManaPlatform;
  locale?: string;
  saturation?: number;
  i18n?: Partial<ManaI18nStrings>;
  applyToDocument?: boolean;
  className?: string;
  value?: Partial<ManaContextValue>;
  children: React.ReactNode;
}

export function ManaProvider({
  theme = "dark",
  density = "default",
  highContrast = false,
  platform = "auto",
  locale = "en-US",
  saturation = 1,
  i18n,
  applyToDocument = false,
  className,
  value,
  children,
}: ManaProviderProps) {
  const effectiveTheme = value?.theme ?? theme;
  const effectiveDensity = value?.density ?? density;
  const effectiveHC = value?.highContrast ?? highContrast;
  const effectiveSat = value?.saturation ?? saturation;

  const a11y = useAccessibilityPreferences();
  const effectiveReducedMotion = a11y.reducedMotion.enabled;

  useEffect(() => {
    if (applyToDocument && typeof document !== "undefined") {
      applyThemeAttributes(document.documentElement, {
        theme: effectiveTheme,
        density: effectiveDensity,
        highContrast: effectiveHC,
        platform,
        saturation: effectiveSat,
        reducedMotion: effectiveReducedMotion,
      });
    }
  }, [applyToDocument, effectiveTheme, effectiveDensity, effectiveHC, effectiveSat, effectiveReducedMotion, platform]);

  const ctxValue = useMemo<ManaContextValue>(
    () => ({
      ...DEFAULT_MANA_CONTEXT,
      ...value,
      theme: effectiveTheme,
      density: effectiveDensity,
      highContrast: effectiveHC,
      locale: value?.locale ?? locale,
      saturation: effectiveSat,
      i18n: { ...DEFAULT_MANA_I18N, ...i18n, ...value?.i18n },
    }),
    [effectiveTheme, effectiveDensity, effectiveHC, effectiveSat, locale, i18n, value],
  );

  return (
    <ManaContext.Provider value={ctxValue}>
      <div
        data-theme={effectiveTheme}
        data-density={effectiveDensity}
        data-high-contrast={effectiveHC ? "true" : undefined}
        data-mana-platform={platform === "auto" ? undefined : platform}
        className={cx(
          (effectiveTheme === "darker" || effectiveTheme === "midnight") && "theme-dark",
          `theme-${effectiveTheme}`,
          `density-${effectiveDensity}`,
          effectiveHC && "high-contrast-mode",
          effectiveReducedMotion ? "reduce-motion" : "full-motion",
          className,
        )}
        style={{ ["--saturation-factor" as string]: effectiveSat }}
      >
        {children}
      </div>
    </ManaContext.Provider>
  );
}

export interface ThemeContextValue {
  theme: ManaTheme;
  density: ManaDensity;
  contrast: number;
  saturation: number;
  disableAdaptiveTheme: boolean;
  reduceAdaptiveTheme: boolean;
}

export const ThemeContext = createContext<ThemeContextValue | null>({
  theme: "dark",
  density: "default",
  contrast: 1,
  saturation: 1,
  disableAdaptiveTheme: false,
  reduceAdaptiveTheme: false,
});

export function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (ctx == null) {
    throw new Error("useThemeContext must be used within a ThemeContext.Provider");
  }
  return ctx;
}

export interface ThemeProviderProps {
  theme?: ManaTheme;
  density?: ManaDensity;
  disableAdaptiveTheme?: boolean;
  reduceAdaptiveTheme?: boolean;
  customBackgroundClassName?: string;
  children: React.ReactNode | ((themeClassName: string) => React.ReactNode);
}

export function ThemeProvider({
  theme,
  density,
  disableAdaptiveTheme = false,
  reduceAdaptiveTheme = false,
  customBackgroundClassName,
  children,
}: ThemeProviderProps) {
  const parent = useContext(ThemeContext);
  const resolvedTheme = theme ?? parent?.theme ?? "dark";
  const resolvedDensity = density ?? parent?.density ?? "default";
  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: resolvedTheme,
      density: resolvedDensity,
      contrast: parent?.contrast ?? 1,
      saturation: parent?.saturation ?? 1,
      disableAdaptiveTheme,
      reduceAdaptiveTheme,
    }),
    [resolvedTheme, resolvedDensity, parent, disableAdaptiveTheme, reduceAdaptiveTheme],
  );

  const themeClassName = cx(
    getThemeClasses(resolvedTheme),
    `density-${resolvedDensity}`,
    customBackgroundClassName,
    disableAdaptiveTheme && "disable-adaptive-theme",
    reduceAdaptiveTheme && "reduce-adaptive-theme",
  );

  return (
    <ThemeContext.Provider value={value}>
      {typeof children === "function" ? children(themeClassName) : children}
    </ThemeContext.Provider>
  );
}

export interface AccessibilityPreferences {
  reducedMotion: { enabled: boolean; rawValue: "no-preference" | "reduce" };
  prefersCrossfades: boolean;
  forcedColors: { enabled: boolean; rawValue: "none" | "active" };
  alwaysShowLinkDecorations: boolean;
  highContrastModeEnabled: boolean;
  keyboardModeEnabled: boolean;
  switchIconsEnabled: boolean;
  minToastDurationMs: number;
}

export const DEFAULT_A11Y_PREFERENCES: AccessibilityPreferences = {
  reducedMotion: { enabled: false, rawValue: "no-preference" },
  prefersCrossfades: false,
  forcedColors: { enabled: false, rawValue: "none" },
  alwaysShowLinkDecorations: false,
  highContrastModeEnabled: false,
  keyboardModeEnabled: true,
  switchIconsEnabled: false,
  minToastDurationMs: 0,
};

export const AccessibilityPreferencesContext = createContext<AccessibilityPreferences>(
  DEFAULT_A11Y_PREFERENCES,
);

export function useAccessibilityPreferences(): AccessibilityPreferences {
  return useContext(AccessibilityPreferencesContext);
}

interface HeadingLevelState {
  level: number;
  consumed: React.MutableRefObject<boolean>;
  getLevelAndMarkUsed: () => number;
}

const defaultConsumedRef = { current: false };
export const HeadingLevelContext = createContext<HeadingLevelState>({
  level: 2,
  consumed: defaultConsumedRef,
  getLevelAndMarkUsed() {
    defaultConsumedRef.current = true;
    return 2;
  },
});

export function useHeadingLevel(): number {
  return useContext(HeadingLevelContext).getLevelAndMarkUsed();
}

export interface HeadingLevelProviderProps {
  component?: React.ReactNode;
  forceLevel?: number;
  children?: React.ReactNode;
}

export function HeadingLevelProvider({ component, forceLevel, children }: HeadingLevelProviderProps) {
  const parent = useContext(HeadingLevelContext);
  const baseLevel = forceLevel ?? parent.level;
  const shouldIncrement = component != null || (forceLevel == null && parent.consumed.current);
  const childLevel = shouldIncrement ? baseLevel + 1 : baseLevel;

  const baseConsumed = useRef(false);
  const childConsumed = useRef(false);

  const baseValue = useMemo<HeadingLevelState>(
    () => ({
      level: baseLevel,
      consumed: baseConsumed,
      getLevelAndMarkUsed() {
        baseConsumed.current = true;
        return baseLevel;
      },
    }),
    [baseLevel],
  );

  const childValue = useMemo<HeadingLevelState>(
    () => ({
      level: childLevel,
      consumed: childConsumed,
      getLevelAndMarkUsed() {
        childConsumed.current = true;
        return childLevel;
      },
    }),
    [childLevel],
  );

  if (component != null) {
    return (
      <>
        <HeadingLevelContext.Provider value={baseValue}>{component}</HeadingLevelContext.Provider>
        <HeadingLevelContext.Provider value={childValue}>{children}</HeadingLevelContext.Provider>
      </>
    );
  }
  return <HeadingLevelContext.Provider value={childValue}>{children}</HeadingLevelContext.Provider>;
}

export interface HiddenVisuallyProps extends React.HTMLAttributes<HTMLElement> {
  tag?: React.ElementType;
  showOnFocus?: boolean;
  ref?: React.Ref<HTMLElement>;
}

export function HiddenVisually({
  tag: Tag = "span",
  showOnFocus = false,
  className,
  children,
  ...rest
}: HiddenVisuallyProps) {
  return (
    <Tag
      className={cx(
        showOnFocus ? "mana-hidden-visually--show-on-focus" : "mana-hidden-visually",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
