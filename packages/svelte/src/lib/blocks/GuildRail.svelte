<script module lang="ts">
  import type { Component } from "svelte";
  import type { ManaIconProps } from "../icons/makeIcon.js";

  export interface GuildRailItemDef {
    type?: "item" | undefined;
    id: string;
    name: string;
    iconSrc?: string | undefined;
    icon?: Component<ManaIconProps> | undefined;
    acronym?: string | undefined;
    color?: string | undefined;
    unread?: boolean | undefined;
    mentions?: number | undefined;
    action?: boolean | undefined;
    onClick?: (() => void) | undefined;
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
</script>

<script lang="ts">
  /** Port of the React `GuildRail` block (item rows, folders, home + footer items). */
  import { cx } from "@mana/core";
  import NumberBadge from "../extras/NumberBadge.svelte";
  import { FolderIcon } from "../icons/generated.js";
  import Tooltip from "../overlays/Tooltip.svelte";
  import { getInitials } from "./helpers.js";

  interface Props {
    homeItem?: GuildRailItemDef | undefined;
    items: readonly GuildRailEntryDef[];
    footerItems?: readonly GuildRailItemDef[] | undefined;
    activeId?: string | undefined;
    hasDock?: boolean | undefined;
    dockClearance?: number | undefined;
    "aria-label"?: string | undefined;
    class?: string | undefined;
    onselect?: ((id: string, item: GuildRailItemDef) => void) | undefined;
  }

  let {
    homeItem,
    items,
    footerItems,
    activeId = $bindable(""),
    hasDock = false,
    dockClearance = 76,
    "aria-label": ariaLabel = "Workspaces",
    class: className,
    onselect,
  }: Props = $props();

  let expandedFolders = $state<Record<string, boolean | undefined>>({});
  const isExpanded = (f: GuildRailFolderDef) => expandedFolders[f.id] ?? f.defaultExpanded ?? false;

  function selectItem(item: GuildRailItemDef) {
    item.onClick?.();
    if (!item.action) {
      activeId = item.id;
      onselect?.(item.id, item);
    }
  }
</script>

{#snippet railItem(item: GuildRailItemDef, active: boolean)}
  <div
    class="mana-guild-item"
    data-active={active ? "true" : undefined}
    data-unread={!active && (item.unread || (item.mentions ?? 0) > 0) ? "true" : undefined}
  >
    {#if !item.action}
      <span class="mana-guild-pill" aria-hidden="true"><span class="mana-guild-pill-bar"></span></span>
    {/if}
    <Tooltip text={item.name} position="right">
      <button
        type="button"
        class="mana-guild-btn"
        aria-label={item.name}
        aria-current={active ? "page" : undefined}
        data-active={active ? "true" : undefined}
        data-action={item.action ? "true" : undefined}
        style={item.color && !active ? `background-color: ${item.color}; color: var(--white)` : undefined}
        onclick={() => selectItem(item)}
      >
        {#if item.iconSrc}
          <img src={item.iconSrc} alt="" />
        {:else if item.icon}
          {@const Icon = item.icon}
          <Icon size="sm" color="currentColor" />
        {:else}
          <span>{item.acronym ?? getInitials(item.name)}</span>
        {/if}
      </button>
    </Tooltip>
    {#if item.mentions != null && item.mentions > 0}
      <span class="mana-guild-badge" aria-label="{item.mentions} mentions"><NumberBadge count={item.mentions} /></span>
    {/if}
  </div>
{/snippet}

{#snippet folderGroup(folder: GuildRailFolderDef)}
  {@const expanded = isExpanded(folder)}
  {@const containsActive = folder.items.some((it) => it.id === activeId)}
  {@const totalMentions = folder.items.reduce((sum, it) => sum + (it.mentions ?? 0), 0)}
  {@const hasUnread = folder.items.some((it) => it.unread || (it.mentions ?? 0) > 0)}
  <div class="mana-guild-folder" data-expanded={expanded ? "true" : undefined} style={folder.color ? `--mana-folder-color: ${folder.color}` : undefined}>
    <div class="mana-guild-folder-bg" aria-hidden="true"></div>
    <div
      class="mana-guild-item"
      data-active={!expanded && containsActive ? "true" : undefined}
      data-unread={!expanded && !containsActive && hasUnread ? "true" : undefined}
    >
      {#if !expanded}
        <span class="mana-guild-pill" aria-hidden="true"><span class="mana-guild-pill-bar"></span></span>
      {/if}
      <Tooltip text={folder.name} position="right">
        <button
          type="button"
          class="mana-guild-folder-btn"
          aria-label={folder.name}
          aria-expanded={expanded}
          onclick={() => (expandedFolders[folder.id] = !expanded)}
        >
          {#if expanded}
            <FolderIcon size="sm" color="currentColor" />
          {:else}
            <span class="mana-guild-folder-preview" aria-hidden="true">
              {#each folder.items.slice(0, 4) as it (it.id)}
                <span class="mana-guild-folder-mini" style={it.color ? `background-color: ${it.color}; color: var(--white)` : undefined}>
                  {#if it.iconSrc}<img src={it.iconSrc} alt="" />{:else}{(it.acronym ?? getInitials(it.name)).slice(0, 2)}{/if}
                </span>
              {/each}
            </span>
          {/if}
        </button>
      </Tooltip>
      {#if !expanded && totalMentions > 0}
        <span class="mana-guild-badge" aria-label="{totalMentions} mentions"><NumberBadge count={totalMentions} /></span>
      {/if}
    </div>
    {#if expanded}
      <div class="mana-guild-folder-items" role="group" aria-label={folder.name}>
        {#each folder.items as it (it.id)}
          {@render railItem(it, it.id === activeId)}
        {/each}
      </div>
    {/if}
  </div>
{/snippet}

<nav aria-label={ariaLabel} data-has-dock={hasDock ? "true" : undefined} class={cx("mana-guild-rail", className)}>
  <div class="mana-guild-rail-scroller" style={hasDock ? `padding-bottom: ${dockClearance}px` : undefined}>
    {#if homeItem}
      {@render railItem(homeItem, homeItem.id === activeId)}
      <div class="mana-guild-rail-separator" role="separator"></div>
    {/if}
    {#each items as entry (entry.id)}
      {#if entry.type === "folder"}
        {@render folderGroup(entry)}
      {:else}
        {@render railItem(entry, entry.id === activeId)}
      {/if}
    {/each}
    {#if footerItems && footerItems.length > 0}
      <div class="mana-guild-rail-separator" role="separator"></div>
      {#each footerItems as it (it.id)}
        {@render railItem({ ...it, action: it.action ?? true }, it.id === activeId)}
      {/each}
    {/if}
  </div>
</nav>
