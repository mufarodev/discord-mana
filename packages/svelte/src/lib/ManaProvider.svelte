<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx, DEFAULT_MANA_I18N, type ManaI18nStrings } from "@mana/core";
  import { applyThemeAttributes, type ManaDensity, type ManaPlatform, type ManaTheme } from "@mana/tokens";
  import { setManaContext } from "./context.js";

  interface Props {
    theme?: ManaTheme | undefined;
    density?: ManaDensity | undefined;
    highContrast?: boolean | undefined;
    /** "auto" detects touch devices in CSS; "mobile"/"desktop" force the metric set. */
    platform?: ManaPlatform | undefined;
    reducedMotion?: boolean | undefined;
    locale?: string | undefined;
    saturation?: number | undefined;
    i18n?: Partial<ManaI18nStrings> | undefined;
    applyToDocument?: boolean | undefined;
    class?: string | undefined;
    children?: Snippet | undefined;
  }

  let {
    theme = "dark",
    density = "default",
    highContrast = false,
    platform = "auto",
    reducedMotion = false,
    locale = "en-US",
    saturation = 1,
    i18n,
    applyToDocument = false,
    class: className = "",
    children,
  }: Props = $props();

  let mergedI18n = $derived<ManaI18nStrings>({ ...DEFAULT_MANA_I18N, ...i18n });

  setManaContext(() => ({
    theme,
    density,
    highContrast,
    reducedMotion,
    locale,
    saturation,
    i18n: mergedI18n,
  }));

  $effect(() => {
    if (applyToDocument && typeof document !== "undefined") {
      applyThemeAttributes(document.documentElement, {
        theme,
        density,
        highContrast,
        platform,
        saturation,
        reducedMotion,
      });
    }
  });

  let classes = $derived(
    cx(
      (theme === "darker" || theme === "midnight") && "theme-dark",
      `theme-${theme}`,
      `density-${density}`,
      highContrast && "high-contrast-mode",
      reducedMotion ? "reduce-motion" : "full-motion",
      className,
    ),
  );
</script>

<div
  data-theme={theme}
  data-density={density}
  data-high-contrast={highContrast ? "true" : undefined}
  data-mana-platform={platform === "auto" ? undefined : platform}
  class={classes}
  style="--saturation-factor: {saturation};"
>
  {@render children?.()}
</div>
