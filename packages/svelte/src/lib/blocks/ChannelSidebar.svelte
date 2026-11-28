<script module lang="ts">
  import type { Component, Snippet } from "svelte";
  import type { ManaIconProps } from "../icons/makeIcon.js";

  export type SidebarChannelKind = "text" | "voice" | "announcement" | "forum" | "stage" | "custom";

  export interface SidebarVoiceParticipant {
    id: string;
    name: string;
    avatarSrc?: string | undefined;
    speaking?: boolean | undefined;
    muted?: boolean | undefined;
  }

  export interface SidebarChannelAction {
    id: string;
    label: string;
    icon: Component<ManaIconProps>;
    onClick: () => void;
  }

  export interface ChannelItemDef {
    id: string;
    name: string;
    kind?: SidebarChannelKind | undefined;
    icon?: Component<ManaIconProps> | undefined;
    locked?: boolean | undefined;
    unread?: boolean | undefined;
    muted?: boolean | undefined;
    mentions?: number | undefined;
    badge?: Snippet | undefined;
    actions?: readonly SidebarChannelAction[] | undefined;
    participants?: readonly SidebarVoiceParticipant[] | undefined;
  }

  export interface ChannelCategoryDef {
    id: string;
    label: string;
    defaultCollapsed?: boolean | undefined;
    onAddClick?: (() => void) | undefined;
    addLabel?: string | undefined;
    channels: readonly ChannelItemDef[];
  }

  export interface SidebarTopItem {
    id: string;
    label: string;
    icon?: Component<ManaIconProps> | undefined;
    badge?: Snippet | undefined;
    active?: boolean | undefined;
    onClick?: (() => void) | undefined;
  }
</script>

<script lang="ts">
  /** Port of the React `ChannelSidebar` block. */
  import { cx } from "@mana/core";
  import Scroller from "../extras/Scroller.svelte";
  import NumberBadge from "../extras/NumberBadge.svelte";
  import {
    AnnouncementsIcon,
    ChevronSmallDownIcon,
    ForumIcon,
    HashmarkIcon,
    LockIcon,
    PlusSmallIcon,
    StageIcon,
    VoiceLockIcon,
    VoiceLowIcon,
  } from "../icons/generated.js";
  import Tooltip from "../overlays/Tooltip.svelte";
  import Text from "../primitives/Text.svelte";

  interface Props {
    title: string;
    headerBadge?: Snippet | undefined;
    headerTrailing?: Snippet | undefined;
    onHeaderClick?: (() => void) | undefined;
    topItems?: readonly SidebarTopItem[] | undefined;
    categories: readonly ChannelCategoryDef[];
    activeChannelId?: string | undefined;
    dockClearance?: number | undefined;
    "aria-label"?: string | undefined;
    class?: string | undefined;
    onselect?: ((channelId: string, channel: ChannelItemDef) => void) | undefined;
  }

  let {
    title,
    headerBadge,
    headerTrailing,
    onHeaderClick,
    topItems,
    categories,
    activeChannelId = $bindable(""),
    dockClearance = 76,
    "aria-label": ariaLabel = "Channels",
    class: className,
    onselect,
  }: Props = $props();

  let collapsedMap = $state<Record<string, boolean | undefined>>({});
  const isCollapsed = (cat: ChannelCategoryDef) => collapsedMap[cat.id] ?? cat.defaultCollapsed ?? false;

  function visibleChannels(cat: ChannelCategoryDef) {
    if (!isCollapsed(cat)) return cat.channels;
    return cat.channels.filter(
      (ch) => ch.id === activeChannelId || ch.unread || (ch.mentions ?? 0) > 0 || (ch.participants && ch.participants.length > 0),
    );
  }

  function pick(ch: ChannelItemDef) {
    activeChannelId = ch.id;
    onselect?.(ch.id, ch);
  }
</script>

{#snippet channelIcon(ch: ChannelItemDef)}
  {#if ch.icon}
    {@const Icon = ch.icon}
    <Icon size="xs" color="currentColor" />
  {:else if ch.kind === "voice"}
    {#if ch.locked}<VoiceLockIcon size="xs" color="currentColor" />{:else}<VoiceLowIcon size="xs" color="currentColor" />{/if}
  {:else if ch.kind === "announcement"}
    <AnnouncementsIcon size="xs" color="currentColor" />
  {:else if ch.kind === "forum"}
    <ForumIcon size="xs" color="currentColor" />
  {:else if ch.kind === "stage"}
    <StageIcon size="xs" color="currentColor" />
  {:else if ch.locked}
    <LockIcon size="xs" color="currentColor" />
  {:else}
    <HashmarkIcon size="xs" color="currentColor" />
  {/if}
{/snippet}

{#snippet headerContent()}
  <span class="mana-channel-sidebar-title-wrap">
    {#if headerBadge}{@render headerBadge()}{/if}
    <Text tag="span" variant="heading-sm/semibold" color="currentColor" class="mana-channel-sidebar-title">{title}</Text>
  </span>
  {#if headerTrailing}
    {@render headerTrailing()}
  {:else if onHeaderClick}
    <ChevronSmallDownIcon size="xs" color="var(--icon-subtle)" />
  {/if}
{/snippet}

<aside class={cx("mana-channel-sidebar", className)} aria-label={ariaLabel}>
  {#if onHeaderClick}
    <button type="button" class="mana-channel-sidebar-header" data-clickable="true" onclick={onHeaderClick}>
      {@render headerContent()}
    </button>
  {:else}
    <div class="mana-channel-sidebar-header">
      {@render headerContent()}
    </div>
  {/if}

  <Scroller fade class="mana-channel-sidebar-scroller" style="padding-bottom: {dockClearance}px">
    {#if topItems && topItems.length > 0}
      <div class="mana-channel-sidebar-top">
        {#each topItems as item (item.id)}
          <button type="button" class="mana-sidebar-channel" data-active={item.active ? "true" : undefined} onclick={item.onClick}>
            {#if item.icon}
              {@const Icon = item.icon}
              <span class="mana-sidebar-channel-icon"><Icon size="xs" color="currentColor" /></span>
            {/if}
            <Text tag="span" variant="body-md/medium" color="currentColor" class="mana-sidebar-channel-name">{item.label}</Text>
            {#if item.badge}{@render item.badge()}{/if}
          </button>
        {/each}
      </div>
      <div class="mana-channel-sidebar-divider" role="separator"></div>
    {/if}

    {#each categories as cat (cat.id)}
      {@const collapsed = isCollapsed(cat)}
      {@const channels = visibleChannels(cat)}
      <section class="mana-sidebar-category" data-collapsed={collapsed ? "true" : undefined} aria-label={cat.label}>
        <div class="mana-sidebar-category-header">
          <button
            type="button"
            class="mana-sidebar-category-toggle"
            aria-expanded={!collapsed}
            onclick={() => (collapsedMap[cat.id] = !collapsed)}
          >
            <Text tag="span" variant="footnote/semibold" color="currentColor" class="mana-sidebar-category-name">{cat.label}</Text>
            <span class="mana-sidebar-category-caret" aria-hidden="true"><ChevronSmallDownIcon size="xxs" color="currentColor" /></span>
          </button>
          {#if cat.onAddClick}
            <Tooltip text={cat.addLabel ?? `Create Channel in ${cat.label}`} position="top">
              <button type="button" class="mana-sidebar-category-add" aria-label={cat.addLabel ?? `Create Channel in ${cat.label}`} onclick={cat.onAddClick}>
                <PlusSmallIcon size="xs" color="currentColor" />
              </button>
            </Tooltip>
          {/if}
        </div>

        {#if channels.length > 0}
          <ul class="mana-sidebar-category-list">
            {#each channels as ch (ch.id)}
              {@const isActive = ch.id === activeChannelId}
              {@const isUnread = Boolean(ch.unread && !isActive && !ch.muted)}
              <li class="mana-sidebar-channel-wrap">
                {#if isUnread}<span class="mana-sidebar-channel-unread-pip" aria-hidden="true"></span>{/if}
                <div
                  role="button"
                  tabindex="0"
                  class="mana-sidebar-channel"
                  data-active={isActive ? "true" : undefined}
                  data-unread={isUnread ? "true" : undefined}
                  data-muted={ch.muted ? "true" : undefined}
                  aria-current={isActive ? "page" : undefined}
                  onclick={() => pick(ch)}
                  onkeydown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      pick(ch);
                    }
                  }}
                >
                  <span class="mana-sidebar-channel-icon" aria-hidden="true">{@render channelIcon(ch)}</span>
                  <Text tag="span" variant={isUnread || isActive ? "body-md/semibold" : "body-md/medium"} color="currentColor" class="mana-sidebar-channel-name">{ch.name}</Text>
                  <span class="mana-sidebar-channel-trailing">
                    {#if ch.actions && ch.actions.length > 0}
                      <span class="mana-sidebar-channel-actions">
                        {#each ch.actions as act (act.id)}
                          {@const ActIcon = act.icon}
                          <Tooltip text={act.label} position="top">
                            <button
                              type="button"
                              class="mana-sidebar-channel-action-btn"
                              aria-label={act.label}
                              onclick={(e) => {
                                e.stopPropagation();
                                act.onClick();
                              }}
                            >
                              <ActIcon size="xs" color="currentColor" />
                            </button>
                          </Tooltip>
                        {/each}
                      </span>
                    {/if}
                    {#if ch.mentions != null && ch.mentions > 0}<NumberBadge count={ch.mentions} />{/if}
                    {#if ch.badge}{@render ch.badge()}{/if}
                  </span>
                </div>

                {#if ch.participants && ch.participants.length > 0}
                  <ul class="mana-sidebar-voice-users" aria-label="Users in {ch.name}">
                    {#each ch.participants as u (u.id)}
                      <li class="mana-sidebar-voice-user">
                        <span class="mana-sidebar-voice-avatar" data-speaking={u.speaking ? "true" : undefined} aria-hidden="true">
                          {#if u.avatarSrc}<img src={u.avatarSrc} alt="" />{:else}{u.name.slice(0, 1).toUpperCase()}{/if}
                        </span>
                        <Text tag="span" variant="body-sm/medium" color="currentColor" class="mana-sidebar-channel-name">{u.name}</Text>
                      </li>
                    {/each}
                  </ul>
                {/if}
              </li>
            {/each}
          </ul>
        {/if}
      </section>
    {/each}
  </Scroller>
</aside>
