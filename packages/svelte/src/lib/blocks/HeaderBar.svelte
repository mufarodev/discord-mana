<script module lang="ts">
  import type { Component, Snippet } from "svelte";
  import type { ManaIconProps } from "../icons/makeIcon.js";

  export interface HeaderBarActionDef {
    id: string;
    label: string;
    icon?: Component<ManaIconProps> | undefined;
    active?: boolean | undefined;
    dot?: boolean | undefined;
    onClick?: (() => void) | undefined;
  }
</script>

<script lang="ts">
  /** Port of the React `HeaderBar` block. */
  import { cx } from "@mana/core";
  import SearchBar from "../inputs/SearchBar.svelte";
  import Tooltip from "../overlays/Tooltip.svelte";
  import Text from "../primitives/Text.svelte";

  interface Props {
    icon?: Component<ManaIconProps> | Snippet | undefined;
    title: string;
    badge?: Snippet | undefined;
    topic?: string | undefined;
    onTopicClick?: (() => void) | undefined;
    actions?: readonly HeaderBarActionDef[] | undefined;
    searchable?: boolean | undefined;
    searchValue?: string | undefined;
    searchPlaceholder?: string | undefined;
    class?: string | undefined;
    /** Rendered before the title (alias of `icon` for a snippet). */
    leading?: Snippet | undefined;
    trailing?: Snippet | undefined;
    onaction?: ((id: string, action: HeaderBarActionDef) => void) | undefined;
    onsearch?: ((value: string) => void) | undefined;
  }

  let {
    icon,
    title,
    badge,
    topic,
    onTopicClick,
    actions = [],
    searchable = false,
    searchValue = $bindable(""),
    searchPlaceholder = "Search",
    class: className,
    leading,
    trailing,
    onaction,
    onsearch,
  }: Props = $props();
</script>

<header class={cx("mana-header-bar", className)}>
  <div class="mana-header-bar-leading">
    {#if icon || leading}
      <span class="mana-header-bar-icon" aria-hidden="true">
        {#if leading}
          {@render leading()}
        {:else if icon}
          {@const Icon = icon as Component<ManaIconProps>}
          <Icon size="sm" color="currentColor" />
        {/if}
      </span>
    {/if}
    <Text tag="h1" variant="heading-sm/semibold" color="text-strong" class="mana-header-bar-title">{title}</Text>
    {#if badge}{@render badge()}{/if}
    {#if topic != null}
      <span class="mana-header-bar-divider" aria-hidden="true"></span>
      {#if onTopicClick}
        <button type="button" class="mana-header-bar-topic" data-clickable="true" onclick={onTopicClick}>
          <Text tag="span" variant="body-sm/normal" color="currentColor">{topic}</Text>
        </button>
      {:else}
        <span class="mana-header-bar-topic">
          <Text tag="span" variant="body-sm/normal" color="currentColor">{topic}</Text>
        </span>
      {/if}
    {/if}
  </div>

  <div class="mana-header-bar-trailing">
    {#each actions as act (act.id)}
      {@const ActIcon = act.icon}
      <Tooltip text={act.label} position="bottom">
        <button
          type="button"
          class="mana-header-bar-action"
          aria-label={act.label}
          aria-pressed={act.active}
          data-active={act.active ? "true" : undefined}
          onclick={() => {
            act.onClick?.();
            onaction?.(act.id, act);
          }}
        >
          {#if ActIcon}<ActIcon size="sm" color="currentColor" />{/if}
          {#if act.dot}<span class="mana-header-bar-action-dot" aria-hidden="true"></span>{/if}
        </button>
      </Tooltip>
    {/each}

    {#if searchable}
      <div class="mana-header-bar-search">
        <SearchBar
          size="sm"
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          bind:value={searchValue}
          onquerychange={(q) => onsearch?.(q)}
        />
      </div>
    {/if}

    {#if trailing}{@render trailing()}{/if}
  </div>
</header>
