<script lang="ts">
  /** Port of React `MiniPremiumTooltip` (rarity-tinted tooltip with eyebrow / title / body). */
  import type { Snippet } from "svelte";
  import type { Placement } from "@mana/core";
  import FloatingLayer from "../primitives/FloatingLayer.svelte";
  import Heading from "../primitives/Heading.svelte";
  import IndicatorDot from "../primitives/IndicatorDot.svelte";
  import Stack from "../primitives/Stack.svelte";
  import Text from "../primitives/Text.svelte";

  interface Props {
    title: string;
    eyebrow?: string | undefined;
    body?: string | undefined;
    rarity?: "COMMON" | "RARE" | "EPIC" | "MYTHIC" | undefined;
    shouldShow?: boolean | undefined;
    position?: Placement | undefined;
    children?: Snippet | undefined;
  }

  let { title, eyebrow, body, rarity = "RARE", shouldShow, position = "top", children }: Props = $props();

  let hovered = $state(false);
  let anchorEl = $state<HTMLSpanElement | null>(null);
  const open = $derived(shouldShow ?? hovered);
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<span
  bind:this={anchorEl}
  style="display: inline-flex;"
  onmouseenter={() => (hovered = true)}
  onmouseleave={() => (hovered = false)}
>
  {@render children?.()}
</span>

<FloatingLayer {open} onOpenChange={(v) => (hovered = v)} anchor={anchorEl} placement={position}>
  {#snippet layer()}
    <div data-mana-component="mini-premium-tooltip" data-rarity={rarity} role="tooltip">
      <Stack gap={4}>
        {#if eyebrow}
          <span style="display: inline-flex; align-items: center; gap: 6px;">
            <IndicatorDot variant="primary" size="xs" />
            <Text tag="span" variant="footnote/semibold" color="text-subtle">{eyebrow}</Text>
          </span>
        {/if}
        <Heading variant="heading-xs/semibold">{title}</Heading>
        {#if body}
          <Text variant="body-xs/normal" color="text-subtle">{body}</Text>
        {/if}
      </Stack>
    </div>
  {/snippet}
</FloatingLayer>
