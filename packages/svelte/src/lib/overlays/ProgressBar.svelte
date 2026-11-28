<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLDivElement> {
    value: number;
    max?: number | undefined;
    size?: "xs" | "sm" | "md" | "lg" | undefined;
  }

  let {
    value,
    max = 100,
    size = "md",
    class: className = "",
    ...rest
  }: Props = $props();

  let pct = $derived(max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0);
</script>

<div
  class={cx("mana-progress-bar", className)}
  data-size={size}
  role="progressbar"
  aria-valuenow={value}
  aria-valuemin={0}
  aria-valuemax={max}
  {...rest}
>
  <div class="mana-progress-bar-fill" style="width: {pct}%;"></div>
</div>
