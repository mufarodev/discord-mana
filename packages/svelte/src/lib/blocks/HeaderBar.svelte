<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import SearchBar from "../inputs/SearchBar.svelte";

  export interface HeaderBarActionDef {
    id: string;
    label: string;
    active?: boolean;
    dot?: boolean;
  }

  interface Props extends HTMLAttributes<HTMLElement> {
    title: string;
    topic?: string;
    searchable?: boolean;
    searchPlaceholder?: string;
    searchValue?: string;
    actions?: readonly HeaderBarActionDef[];
    leading?: Snippet;
    trailing?: Snippet;
    onaction?: (id: string, action: HeaderBarActionDef) => void;
    onsearch?: (value: string) => void;
  }

  let {
    title,
    topic,
    searchable = false,
    searchPlaceholder = "Search",
    searchValue = $bindable(""),
    actions = [],
    class: className = "",
    leading,
    trailing,
    onaction,
    onsearch,
    ...rest
  }: Props = $props();
</script>

<header class={cx("mana-header-bar", className)} {...rest}>
  <div class="mana-header-bar-leading">
    {@render leading?.()}
    <h1 class="mana-header-bar-title mana-text-heading-sm-semibold mana-heading-default-color">{title}</h1>
    {#if topic}
      <span class="mana-header-bar-divider" aria-hidden="true"></span>
      <span class="mana-header-bar-topic mana-text-body-sm-normal">{topic}</span>
    {/if}
  </div>
  <div class="mana-header-bar-trailing">
    {#each actions as act (act.id)}
      <button
        type="button"
        class="mana-header-bar-action"
        aria-label={act.label}
        aria-pressed={act.active != null ? (act.active ? "true" : "false") : undefined}
        data-active={act.active ? "true" : undefined}
        onclick={() => onaction?.(act.id, act)}
      >
        <span class="mana-text-body-xs-semibold">{act.label.slice(0, 1)}</span>
        {#if act.dot}
          <span class="mana-header-bar-action-dot" aria-hidden="true"></span>
        {/if}
      </button>
    {/each}
    {#if searchable}
      <div class="mana-header-bar-search">
        <SearchBar size="sm" placeholder={searchPlaceholder} bind:value={searchValue} oninput={onsearch} />
      </div>
    {/if}
    {@render trailing?.()}
  </div>
</header>
