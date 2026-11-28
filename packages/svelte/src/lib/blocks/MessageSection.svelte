<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";

  let { centered, content, accessory }: { centered: boolean; content?: Snippet | undefined; accessory?: Snippet | undefined } = $props();

  let el = $state<HTMLDivElement | null>(null);
  let narrow = $state(false);
  $effect(() => {
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => (narrow = e!.contentRect.width < 370));
    ro.observe(el);
    return () => ro.disconnect();
  });
</script>

<div class="section_5m-AKz" bind:this={el}>
  <div class="children_5m-AKz">
    <div class={cx("textChildren_5m-AKz", centered && "verticallyCenterAlign_5m-AKz")}>{@render content?.()}</div>
    <div class={cx("accessory_5m-AKz", narrow && "restrictWidth_5m-AKz")}>{@render accessory?.()}</div>
  </div>
</div>
