<script module lang="ts">
  export interface PileItem {
    id: string;
    name: string;
    src?: string | undefined;
    color?: string | undefined;
    [key: string]: unknown;
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";

  interface Props {
    items: readonly PileItem[];
    max?: number | undefined;
    size?: number | undefined;
    shape?: "circle" | "guild" | undefined;
    cutoutColor?: string | undefined;
    class?: string | undefined;
    onitemclick?: (((item: PileItem, e: MouseEvent) => void) ) | undefined;
    onitemcontextmenu?: (((item: PileItem, e: MouseEvent) => void) ) | undefined;
    item?: Snippet<[{ item: PileItem; index: number }]> | undefined;
  }

  let {
    items,
    max = 4,
    size = 32,
    shape = "circle",
    cutoutColor,
    class: className = "",
    onitemclick,
    onitemcontextmenu,
    item: itemSnippet,
  }: Props = $props();

  let visible = $derived(items.slice(0, max));
  let overflow = $derived(Math.max(0, items.length - visible.length));
  let interactive = $derived(Boolean(onitemclick || onitemcontextmenu));
</script>

<div
  data-mana-component={shape === "guild" ? "guild-icon-pile" : "avatar-pile"}
  class={cx(className)}
  style:--mana-pile-size="{size}px"
  style:--mana-pile-cutout={cutoutColor}
  aria-label="{items.length} {shape === 'guild' ? 'servers' : 'users'}"
>
  {#each visible as entry, idx (entry.id)}
    {#if itemSnippet}
      {@render itemSnippet({ item: entry, index: idx })}
    {:else if interactive}
      <button
        type="button"
        class="mana-pile-item"
        title={entry.name}
        aria-label={entry.name}
        style:background={entry.color}
        style:color={entry.color ? "#fff" : undefined}
        onclick={(e) => onitemclick?.(entry, e)}
        oncontextmenu={(e) => onitemcontextmenu?.(entry, e)}
      >
        {#if entry.src}
          <img src={entry.src} alt={entry.name} />
        {:else}
          {entry.name.slice(0, 2).toUpperCase()}
        {/if}
      </button>
    {:else}
      <span
        class="mana-pile-item"
        title={entry.name}
        style:background={entry.color}
        style:color={entry.color ? "#fff" : undefined}
      >
        {#if entry.src}
          <img src={entry.src} alt={entry.name} />
        {:else}
          {entry.name.slice(0, 2).toUpperCase()}
        {/if}
      </span>
    {/if}
  {/each}
  {#if overflow > 0}
    <span class="mana-pile-item mana-pile-overflow">+{overflow}</span>
  {/if}
</div>
