<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLSpanElement> {
    endTime: number | string | Date;
    variant?: "overlay-secondary" | "primary" | "secondary" | (string & {}) | undefined;
    showDays?: boolean | undefined;
    oncomplete?: (() => void ) | undefined;
  }

  let {
    endTime,
    variant = "overlay-secondary",
    showDays = false,
    class: className = "",
    oncomplete,
    ...rest
  }: Props = $props();

  let now = $state(Date.now());
  let completed = $state(false);

  let targetMs = $derived(
    endTime instanceof Date
      ? endTime.getTime()
      : typeof endTime === "number"
        ? endTime
        : Date.parse(endTime),
  );

  $effect(() => {
    if (typeof window === "undefined") return;
    const id = window.setInterval(() => {
      now = Date.now();
    }, 1000);
    return () => window.clearInterval(id);
  });

  let diff = $derived(Math.max(0, Math.floor((targetMs - now) / 1000)));
  let days = $derived(Math.floor(diff / 86400));
  let hours = $derived(showDays ? Math.floor((diff % 86400) / 3600) : Math.floor(diff / 3600));
  let mins = $derived(Math.floor((diff % 3600) / 60));
  let secs = $derived(diff % 60);

  $effect(() => {
    if (diff === 0 && !completed) {
      completed = true;
      oncomplete?.();
    }
  });

  const pad = (n: number) => String(n).padStart(2, "0");
</script>

<span class={cx("mana-countdown mana-text-body-xs-semibold", className)} data-variant={variant} {...rest}>
  <span class="mana-countdown-digits">
    {#if showDays && days > 0}
      <span>{days}d</span>
      <span class="mana-countdown-separator" aria-hidden="true"></span>
    {/if}
    <span>{pad(hours)}</span>
    <span class="mana-countdown-separator" aria-hidden="true"></span>
    <span>{pad(mins)}</span>
    <span class="mana-countdown-separator" aria-hidden="true"></span>
    <span>{pad(secs)}</span>
  </span>
</span>
