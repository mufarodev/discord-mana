<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    value: number;
    max?: number | undefined;
    size?: number | undefined;
    strokeWidth?: number | undefined;
    children?: Snippet | undefined;
  }

  let {
    value,
    max = 100,
    size = 32,
    strokeWidth = 3,
    class: className = "",
    style = "",
    children,
    ...rest
  }: Props = $props();

  let pct = $derived(max > 0 ? Math.min(1, Math.max(0, value / max)) : 0);
  let radius = $derived((size - strokeWidth) / 2);
  let circ = $derived(2 * Math.PI * radius);
  let offset = $derived(circ * (1 - pct));
  let inlineStyle = $derived(
    [`width: ${size}px`, `height: ${size}px`, typeof style === "string" ? style : ""].filter(Boolean).join("; "),
  );
</script>

<div
  class={cx("mana-progress-circle", className)}
  role="progressbar"
  aria-valuenow={value}
  aria-valuemin={0}
  aria-valuemax={max}
  style={inlineStyle}
  {...rest}
>
  <svg class="mana-progress-circle-svg" width={size} height={size} viewBox="0 0 {size} {size}">
    <circle
      class="mana-progress-circle-background"
      cx={size / 2}
      cy={size / 2}
      r={radius}
      stroke-width={strokeWidth}
    />
    <circle
      class="mana-progress-circle-progress"
      cx={size / 2}
      cy={size / 2}
      r={radius}
      stroke="currentColor"
      stroke-width={strokeWidth}
      stroke-dasharray={circ}
      stroke-dashoffset={offset}
      stroke-linecap="round"
      transform="rotate(-90 {size / 2} {size / 2})"
    />
  </svg>
  {#if children}
    <span class="mana-progress-circle-overlay">{@render children()}</span>
  {/if}
</div>
