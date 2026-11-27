<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import { getThemeClasses, type ManaDensity, type ManaTheme } from "@mana/tokens";
  import { getThemeContext, setThemeContext } from "./context.js";

  interface Props {
    theme?: ManaTheme;
    density?: ManaDensity;
    disableAdaptiveTheme?: boolean;
    reduceAdaptiveTheme?: boolean;
    class?: string;
    children?: Snippet<[string]>;
  }

  let {
    theme,
    density,
    disableAdaptiveTheme = false,
    reduceAdaptiveTheme = false,
    class: className = "",
    children,
  }: Props = $props();

  const parent = getThemeContext();
  let resolvedTheme = $derived(theme ?? parent.theme);
  let resolvedDensity = $derived(density ?? parent.density);

  setThemeContext(() => ({
    theme: resolvedTheme,
    density: resolvedDensity,
    contrast: parent.contrast,
    saturation: parent.saturation,
  }));

  let themeClassName = $derived(
    cx(
      getThemeClasses(resolvedTheme),
      `density-${resolvedDensity}`,
      className,
      disableAdaptiveTheme && "disable-adaptive-theme",
      reduceAdaptiveTheme && "reduce-adaptive-theme",
    ),
  );
</script>

{@render children?.(themeClassName)}
