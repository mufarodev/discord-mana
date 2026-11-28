<script module lang="ts">
  import type { Component } from "svelte";
  import type { ManaIconProps } from "../icons/makeIcon.js";

  export interface BottomTabItem {
    id: string;
    label: string;
    icon?: Component<ManaIconProps> | undefined;
    activeIcon?: Component<ManaIconProps> | undefined;
    badgeCount?: number | undefined;
    unread?: boolean | undefined;
    disabled?: boolean | undefined;
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";

  interface Props {
    items: readonly BottomTabItem[];
    activeId?: string | undefined;
    variant?: "floating" | "docked" | undefined;
    onselect?: ((id: string) => void ) | undefined;
    icon?: Snippet<[BottomTabItem, boolean]> | undefined;
    class?: string | undefined;
    "aria-label"?: string | undefined;
  }

  let {
    items,
    activeId = $bindable(""),
    variant = "floating",
    onselect,
    icon,
    class: className = "",
    "aria-label": ariaLabel = "Primary navigation",
  }: Props = $props();

  let current = $derived(activeId || items[0]?.id || "");

  function select(id: string) {
    activeId = id;
    onselect?.(id);
  }
</script>

<nav
  data-mana-component="bottom-tab-bar"
  data-variant={variant}
  role="tablist"
  aria-label={ariaLabel}
  class={cx(className)}
>
  {#each items as item (item.id)}
    {@const selected = item.id === current}
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      disabled={item.disabled}
      class="mana-bottom-tab-item"
      onclick={() => select(item.id)}
    >
      <span class="mana-bottom-tab-icon-wrap">
        {#if icon}
          {@render icon(item, selected)}
        {:else if selected && item.activeIcon}
          {@const ActiveIcon = item.activeIcon}
          <ActiveIcon size="md" color="currentColor" />
        {:else if item.icon}
          {@const ItemIcon = item.icon}
          <ItemIcon size="md" color="currentColor" />
        {:else}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="5" fill="currentColor" />
          </svg>
        {/if}
        {#if item.badgeCount && item.badgeCount > 0}
          <span class="mana-bottom-tab-badge" aria-label="{item.badgeCount} unread">{item.badgeCount > 99 ? "99+" : item.badgeCount}</span>
        {:else if item.unread}
          <span class="mana-bottom-tab-dot" aria-label="Unread"></span>
        {/if}
      </span>
      <span class="mana-bottom-tab-label">{item.label}</span>
    </button>
  {/each}
</nav>
