export const THEMES = {
  ASH: "dark",
  LIGHT: "light",
  ONYX: "midnight",
  DARK: "darker",
} as const;

export type ManaTheme = "dark" | "light" | "darker" | "midnight";
export type ManaDensity = "default" | "compact" | "cozy";

export const DENSITIES: readonly ManaDensity[] = ["default", "compact", "cozy"] as const;

export const RADII = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  round: 2147483647,
} as const;

export const MOTION = {
  SUBTLE_SPRING: { mass: 1, stiffness: 300, damping: 27 },
} as const;

export const TYPOGRAPHY_VARIANTS = [
  "heading-xs/medium",
  "heading-xs/semibold",
  "heading-sm/medium",
  "heading-sm/semibold",
  "heading-md/medium",
  "heading-md/semibold",
  "heading-lg/medium",
  "heading-lg/semibold",
  "heading-xl/medium",
  "heading-xl/semibold",
  "heading-xxl/medium",
  "heading-xxl/semibold",
  "body-xs/normal",
  "body-xs/medium",
  "body-xs/semibold",
  "body-sm/normal",
  "body-sm/medium",
  "body-sm/semibold",
  "body-md/normal",
  "body-md/medium",
  "body-md/semibold",
  "body-lg/normal",
  "body-lg/medium",
  "body-lg/semibold",
  "footnote/normal",
  "footnote/medium",
  "footnote/semibold",
  "display-xs",
  "display-sm",
  "display-md",
  "display-lg",
  "nitro-xs",
  "nitro-sm",
  "nitro-md",
  "nitro-lg",
  "mono-md/normal",
  "mono-md/bold",
] as const;

export type TextVariant = (typeof TYPOGRAPHY_VARIANTS)[number];

export type SpaceToken =
  | 0 | 4 | 6 | 8 | 10 | 12 | 16 | 20 | 24 | 26 | 30 | 32 | 40 | 48 | 64 | 80 | 96 | 128 | 160 | 192
  | "xxs" | "xs" | "sm" | "md" | "lg" | "xl" | "xxl";

export function resolveColorCss(colorKey: string): string {
  if (colorKey === "currentColor") return "currentColor";
  if (colorKey.startsWith("var(")) return colorKey;
  const slug = colorKey.toLowerCase().replace(/_/g, "-").replace(/^--/, "");
  return `var(--${slug})`;
}

export function variantToSlug(variant: TextVariant): string {
  return variant.replace(/\//g, "-");
}

export function getThemeClasses(theme: ManaTheme | null | undefined): string | undefined {
  if (theme == null) return undefined;
  const mapped = theme === "dark" || theme === "midnight" ? "dark" : theme;
  return `theme-${mapped} theme-${theme} images-${mapped}`;
}

export interface ThemeAttributeOptions {
  theme?: ManaTheme;
  density?: ManaDensity;
  highContrast?: boolean;
  saturation?: number;
  reducedMotion?: boolean;
  /** "auto" (default) detects touch devices in CSS; "mobile"/"desktop" force the metric set. */
  platform?: ManaPlatform;
}

export type ManaPlatform = "auto" | "mobile" | "desktop";

export function applyThemeAttributes(
  el: HTMLElement | null | undefined,
  options: ThemeAttributeOptions = {},
): void {
  if (!el) return;
  const theme: ManaTheme = options.theme ?? "dark";
  const density: ManaDensity = options.density ?? "default";
  const highContrast = Boolean(options.highContrast);
  const reducedMotion = Boolean(options.reducedMotion);

  el.setAttribute("data-theme", theme);
  if (options.platform === "mobile" || options.platform === "desktop") {
    el.setAttribute("data-mana-platform", options.platform);
  } else {
    el.removeAttribute("data-mana-platform");
  }
  el.setAttribute("data-density", density);
  if (highContrast) {
    el.setAttribute("data-high-contrast", "true");
  } else {
    el.removeAttribute("data-high-contrast");
  }

  el.classList.remove("theme-dark", "theme-light", "theme-darker", "theme-midnight");
  if (theme === "darker" || theme === "midnight") {
    el.classList.add("theme-dark", `theme-${theme}`);
  } else {
    el.classList.add(`theme-${theme}`);
  }

  el.classList.remove("density-default", "density-compact", "density-cozy");
  el.classList.add(`density-${density}`);

  el.classList.toggle("high-contrast-mode", highContrast);
  el.classList.toggle("reduce-motion", reducedMotion);
  el.classList.toggle("full-motion", !reducedMotion);

  if (typeof options.saturation === "number") {
    el.style.setProperty("--saturation-factor", String(options.saturation));
  }
}
