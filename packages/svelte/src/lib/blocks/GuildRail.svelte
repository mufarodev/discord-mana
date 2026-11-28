<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import NumberBadge from "../extras/NumberBadge.svelte";
  import { FolderIcon } from "../icons/generated.js";
  import { getInitials } from "./helpers.js";

  export interface GuildRailItemDef {
    type?: "item" | undefined;
    id: string;
    name: string;
    iconSrc?: string | undefined;
    acronym?: string | undefined;
    color?: string | undefined;
    unread?: boolean | undefined;
    mentions?: number | undefined;
    action?: boolean | undefined;
  }

  export interface GuildRailFolderDef {
    type: "folder";
    id: string;
    name: string;
    color?: string | undefined;
    defaultExpanded?: boolean | undefined;
    items: readonly GuildRailItemDef[];
  }

  export type GuildRailEntryDef = GuildRailItemDef | GuildRailFolderDef;

  interface Props extends Omit<HTMLAttributes<HTMLElement>, "onselect"> {
    items: readonly GuildRailEntryDef[];
    activeId?: string | undefined;
    hasDock?: boolean | undefined;
    onselect?: ((id: string, item: GuildRailItemDef) => void ) | undefined;
  }

  let {
    items,
    activeId = $bindable(""),
    hasDock = false,
    "aria-label": ariaLabel = "Servers",
    class: className = "",
    onselect,
    ...rest
  }: Props = $props();

  let expandedFolders = $state<Record<string, boolean>>({});

  function selectItem(item: GuildRailItemDef) {
    if (!item.action) activeId = item.id;
    onselect?.(item.id, item);
  }
</script>

{#snippet railItem(item: GuildRailItemDef)}
  {@const active = item.id === activeId}
  <div
    class="mana-guild-item"
    data-active={active ? "true" : undefined}
    data-unread={!active && (item.unread || (item.mentions ?? 0) > 0) ? "true" : undefined}
  >
    {#if !item.action}
      <span class="mana-guild-pill" aria-hidden="true">
        <span class="mana-guild-pill-bar"></span>
      </span>
    {/if}
    <button
      type="button"
      class="mana-guild-btn"
      aria-label={item.name}
      aria-current={active ? "page" : undefined}
      data-active={active ? "true" : undefined}
      data-action={item.action ? "true" : undefined}
      style={item.color && !active ? `background-color: ${item.color}; color: var(--white);` : undefined}
      onclick={() => selectItem(item)}
    >
      {#if item.iconSrc}
        <img src={item.iconSrc} alt="" />
      {:else}
        <span>{item.acronym ?? getInitials(item.name)}</span>
      {/if}
    </button>
    {#if item.mentions && item.mentions > 0}
      <span class="mana-guild-badge" aria-label="{item.mentions} mentions">
        <NumberBadge count={item.mentions} />
      </span>
    {/if}
  </div>
{/snippet}

<nav class={cx("mana-guild-rail", className)} aria-label={ariaLabel} {...rest}>
  <div class="mana-guild-rail-scroller" style={hasDock ? "padding-bottom: 72px;" : undefined}>
    {#each items as entry (entry.id)}
      {#if entry.type === "folder"}
        {@const expanded = expandedFolders[entry.id] ?? Boolean(entry.defaultExpanded)}
        <div
          class="mana-guild-folder"
          data-expanded={expanded ? "true" : undefined}
          style={entry.color ? `--mana-folder-color: ${entry.color};` : undefined}
        >
          <div class="mana-guild-folder-bg" aria-hidden="true"></div>
          <div class="mana-guild-item">
            <button
              type="button"
              class="mana-guild-folder-btn"
              aria-label={entry.name}
              aria-expanded={expanded ? "true" : "false"}
              onclick={() => { expandedFolders = { ...expandedFolders, [entry.id]: !expanded }; }}
            >
              {#if expanded}
                <FolderIcon size="sm" />
              {:else}
                <span class="mana-guild-folder-preview" aria-hidden="true">
                  {#each entry.items.slice(0, 4) as it (it.id)}
                    <span class="mana-guild-folder-mini">{(it.acronym ?? getInitials(it.name)).slice(0, 2)}</span>
                  {/each}
                </span>
              {/if}
            </button>
          </div>
          {#if expanded}
            <div class="mana-guild-folder-items" role="group" aria-label={entry.name}>
              {#each entry.items as it (it.id)}
                {@render railItem(it)}
              {/each}
            </div>
          {/if}
        </div>
      {:else}
        {@render railItem(entry)}
      {/if}
    {/each}
  </div>
</nav>
