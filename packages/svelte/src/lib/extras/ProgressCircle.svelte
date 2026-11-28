<script module lang="ts">
  export const ProgressCircleStrokeSizes = { XSMALL: 0.8, SMALL: 1, MEDIUM: 2, LARGE: 4 } as const;
</script>

<script lang="ts">
  /** Port of React `ProgressCircle` (20-unit viewBox, 0–100 percent). */
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";

  interface Props {
    percent: number;
    strokeSize?: number | undefined;
    colorOverride?: string | undefined;
    "aria-label"?: string | undefined;
    class?: string | undefined;
    style?: string | undefined;
    children?: Snippet | undefined;
  }

  let { percent, strokeSize = 2, colorOverride, "aria-label": ariaLabel, class: className, style, children }: Props = $props();

  const SIZE = 20;
  const pct = $derived(Math.min(Math.max(percent, 0), 100));
  const r = $derived((SIZE - strokeSize) / 2);
  const c = $derived(r * Math.PI * 2);
</script>

<div
  class={cx("mana-progress-circle", className)}
  {style}
  role="progressbar"
  aria-valuemin={0}
  aria-valuemax={100}
  aria-valuenow={pct}
  aria-label={ariaLabel}
>
  <svg viewBox="0 0 {SIZE} {SIZE}" class="mana-progress-circle-svg">
    <circle class="mana-progress-circle-background" cx={SIZE / 2} cy={SIZE / 2} r={(SIZE - strokeSize * 2) / 2} />
    <circle
      class="mana-progress-circle-progress"
      cx={SIZE / 2}
      cy={SIZE / 2}
      {r}
      stroke-width="{strokeSize}px"
      stroke-linecap="round"
      transform="rotate(-90 {SIZE / 2} {SIZE / 2})"
      stroke={colorOverride ?? "currentColor"}
      style="stroke-dasharray: {c}; stroke-dashoffset: {(1 - pct / 100) * c};"
    />
  </svg>
  {#if children}<div class="mana-progress-circle-overlay">{@render children()}</div>{/if}
</div>
