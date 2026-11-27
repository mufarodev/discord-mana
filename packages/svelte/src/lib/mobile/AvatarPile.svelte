<script module lang="ts">
  export interface PileItem {
    id: string;
    name: string;
    src?: string;
    color?: string;
  }
</script>

<script lang="ts">
  import { cx } from "@mana/core";

  interface Props {
    items: readonly PileItem[];
    max?: number;
    size?: number;
    shape?: "circle" | "guild";
    cutoutColor?: string;
    class?: string;
  }

  let {
    items,
    max = 4,
    size = 32,
    shape = "circle",
    cutoutColor,
    class: className = "",
  }: Props = $props();

  let visible = $derived(items.slice(0, max));
  let overflow = $derived(Math.max(0, items.length - visible.length));
</script>

<div
  data-mana-component={shape === "guild" ? "guild-icon-pile" : "avatar-pile"}
  class={cx(className)}
  style:--mana-pile-size="{size}px"
  style:--mana-pile-cutout={cutoutColor}
  aria-label="{items.length} {shape === 'guild' ? 'servers' : 'users'}"
>
  {#each visible as item (item.id)}
    <span
      class="mana-pile-item"
      title={item.name}
      style:background={item.color}
      style:color={item.color ? "#fff" : undefined}
    >
      {#if item.src}
        <img src={item.src} alt={item.name} />
      {:else}
        {item.name.slice(0, 2).toUpperCase()}
      {/if}
    </span>
  {/each}
  {#if overflow > 0}
    <span class="mana-pile-item mana-pile-overflow">+{overflow}</span>
  {/if}
</div>
