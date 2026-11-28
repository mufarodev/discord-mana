<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLSpanElement> {
    variant?: "primary" | "secondary" | "brand" | "positive" | "warning" | "critical" | (string & {}) | undefined;
    size?: "xs" | "sm" | "md" | "lg" | undefined;
    cutout?: string | undefined;
  }

  let {
    variant = "primary",
    size = "md",
    cutout,
    class: className = "",
    "aria-label": ariaLabel,
    ...rest
  }: Props = $props();
</script>

<span
  class={cx(
    "mana-indicator-dot",
    `mana-indicator-dot--${variant}`,
    `mana-indicator-dot--${size}`,
    cutout && `mana-indicator-dot--cutout-${cutout}`,
    className,
  )}
  role={ariaLabel ? "img" : undefined}
  aria-label={ariaLabel}
  aria-hidden={ariaLabel ? undefined : "true"}
  {...rest}
></span>
