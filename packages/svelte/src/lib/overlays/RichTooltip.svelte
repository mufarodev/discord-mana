<script lang="ts">
  import type { Snippet } from "svelte";
  import { getBasePlacement, type Placement } from "@mana/core";
  import { floating, portal } from "../actions.js";

  interface Props {
    title: string;
    body?: string;
    position?: Placement;
    forceOpen?: boolean;
    maxWidth?: number | string;
    graphic?: Snippet;
    content?: Snippet;
    children?: Snippet;
  }

  let {
    title,
    body,
    position = "top",
    forceOpen = false,
    maxWidth,
    graphic,
    content,
    children,
  }: Props = $props();

  let hovered = $state(false);
  let anchorEl = $state<HTMLSpanElement | null>(null);
  let visible = $derived((hovered || forceOpen) && Boolean(title || body || content));
  let maxWidthStyle = $derived(
    maxWidth == null ? undefined : typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth,
  );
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
    data-rich="true"
    data-position={getBasePlacement(position)}
    role="tooltip"
    style:max-width={maxWidthStyle}
  >
    {#if graphic}
      <div class="mana-rich-tooltip-graphic">
        {@render graphic()}
      </div>
    {/if}
    <div class="mana-rich-tooltip-body">
      {#if title}
        <span class="mana-text-body-sm-semibold" style="color: var(--text-strong);">{title}</span>
      {/if}
      {#if content}
        <div class="mana-text-body-xs-normal" style="color: var(--text-subtle);">
          {@render content()}
        </div>
      {:else if body}
        <span class="mana-text-body-xs-normal" style="color: var(--text-subtle);">{body}</span>
      {/if}
    </div>
  </div>
{/if}
