<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { ChevronSmallDownIcon, HashmarkIcon, VoiceNormalIcon } from "../icons/generated.js";

  export interface ChannelItemDef {
    id: string;
    name: string;
    kind?: "text" | "voice" | "announcement" | "forum" | "stage" | "custom" | undefined;
    unread?: boolean | undefined;
    muted?: boolean | undefined;
    mentions?: number | undefined;
  }

  export interface ChannelCategoryDef {
    id: string;
    label: string;
    defaultCollapsed?: boolean | undefined;
    channels: readonly ChannelItemDef[];
  }

  interface Props extends Omit<HTMLAttributes<HTMLElement>, "onselect"> {
    title: string;
    categories: readonly ChannelCategoryDef[];
    activeChannelId?: string | undefined;
    onselect?: ((channelId: string, channel: ChannelItemDef) => void ) | undefined;
  }

  let {
    title,
    categories,
    activeChannelId = $bindable(""),
    "aria-label": ariaLabel = "Channels",
    class: className = "",
    onselect,
    ...rest
  }: Props = $props();

  let collapsed = $state<Record<string, boolean>>({});
</script>

<aside class={cx("mana-channel-sidebar", className)} aria-label={ariaLabel} {...rest}>
  <div class="mana-channel-sidebar-header">
    <span class="mana-channel-sidebar-title-wrap">
      <span class="mana-channel-sidebar-title mana-text-heading-sm-semibold">{title}</span>
    </span>
  </div>
  <div class="mana-scroller mana-channel-sidebar-scroller" data-orientation="vertical" data-variant="thin" data-fade="">
    {#each categories as cat (cat.id)}
      {@const isCollapsed = collapsed[cat.id] ?? Boolean(cat.defaultCollapsed)}
      {@const visible = isCollapsed ? cat.channels.filter((c) => c.id === activeChannelId || c.unread) : cat.channels}
      <section class="mana-sidebar-category" data-collapsed={isCollapsed ? "true" : undefined}>
        <div class="mana-sidebar-category-header">
          <button
            type="button"
            class="mana-sidebar-category-toggle"
            aria-expanded={isCollapsed ? "false" : "true"}
            onclick={() => { collapsed = { ...collapsed, [cat.id]: !isCollapsed }; }}
          >
            <span class="mana-sidebar-category-caret" aria-hidden="true">
              <ChevronSmallDownIcon size="xxs" />
            </span>
            <span class="mana-text-body-xs-semibold">{cat.label}</span>
          </button>
        </div>
        <ul class="mana-sidebar-channel-list">
          {#each visible as ch (ch.id)}
            {@const active = ch.id === activeChannelId}
            <li>
              <button
                type="button"
                class="mana-sidebar-channel"
                data-active={active ? "true" : undefined}
                data-unread={!active && ch.unread ? "true" : undefined}
                data-muted={ch.muted ? "true" : undefined}
                aria-current={active ? "page" : undefined}
                onclick={() => {
                  activeChannelId = ch.id;
                  onselect?.(ch.id, ch);
                }}
              >
                <span class="mana-sidebar-channel-icon" aria-hidden="true">
                  {#if ch.kind === "voice"}
                    <VoiceNormalIcon size="sm" />
                  {:else}
                    <HashmarkIcon size="sm" />
                  {/if}
                </span>
                <span class="mana-sidebar-channel-name mana-text-body-md-medium">{ch.name}</span>
              </button>
            </li>
          {/each}
        </ul>
      </section>
    {/each}
  </div>
</aside>
