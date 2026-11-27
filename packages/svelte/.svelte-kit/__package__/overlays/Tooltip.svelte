<script lang="ts">
  import type { Snippet } from "svelte";
  import { getBasePlacement, type Placement } from "@mana/core";
  import { floating, portal } from "../actions.js";

  interface Props {
    text: string;
    shortcut?: string;
    position?: Placement;
    forceOpen?: boolean;
    children?: Snippet;
  }

  let {
    text,
    shortcut,
    position = "top",
    forceOpen = false,
    children,
  }: Props = $props();

  let hovered = $state(false);
  let anchorEl = $state<HTMLSpanElement | null>(null);
  let visible = $derived((hovered || forceOpen) && Boolean(text));
</script>

<span
  bind:this={anchorEl}
  style="display: inline-flex;"
  onmouseenter={() => { hovered = true; }}
  onmouseleave={() => { hovered = false; }}
  onfocusin={() => { hovered = true; }}
  onfocusout={() => { hovered = false; }}
>
  {@render children?.()}
</span>

{#if visible}
  <div
    use:portal
    use:floating={{ anchor: anchorEl, placement: position, spacing: 8 }}
    data-mana-component="tooltip"
    data-position={getBasePlacement(position)}
    role="tooltip"
  >
    <span class="mana-text-body-sm-medium">{text}</span>
    {#if shortcut}
      <kbd class="mana-tooltip-shortcut mana-text-body-xs-semibold">{shortcut}</kbd>
    {/if}
  </div>
{/if}
