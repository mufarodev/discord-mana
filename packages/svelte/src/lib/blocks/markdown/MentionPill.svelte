<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import { getMarkdownScope } from "./context.js";

  interface Props {
    color?: string | number | undefined;
    class?: string | undefined;
    onclick?: (() => void) | undefined;
    role?: string | undefined;
    children?: Snippet | undefined;
  }

  let { color, class: className, onclick, role, children }: Props = $props();

  const scope = getMarkdownScope();
  let hover = $state(false);
  const hex = (n: number) => `#${(n & 0xffffff).toString(16).padStart(6, "0")}`;
  const rgba = (n: number, a: number) => `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  const style = $derived.by(() => {
    if (color == null || color === 0 || color === "") return undefined;
    const c = typeof color === "number" ? hex(color) : color;
    return `color: ${c};` + (typeof color === "number" ? `background-color: ${rgba(color, hover ? 0.3 : 0.1)};` : "");
  });
  const interactive = $derived(!scope?.ctx.noStyleAndInteraction && onclick != null);
</script>

<span
  role={role ?? (interactive ? "button" : undefined)}
  tabindex={interactive ? 0 : -1}
  onclick={interactive ? (e) => { e.stopPropagation(); onclick?.(); } : undefined}
  onkeydown={interactive ? (e) => e.key === "Enter" && onclick?.() : undefined}
  onmouseenter={() => (hover = true)}
  onmouseleave={() => (hover = false)}
  {style}
  class={cx("mention", "wrapper_NDaLCQ", interactive && "interactive", className)}
>{@render children?.()}</span>
