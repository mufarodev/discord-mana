<script lang="ts">
  import type { Component, Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { ManaIconProps } from "../icons/makeIcon.js";

  export interface TabItemConfig {
    id: string;
    label: string;
    href?: string | undefined;
    target?: string | undefined;
    rel?: string | undefined;
    icon?: Component<ManaIconProps> | undefined;
    count?: number | undefined;
    disabled?: boolean | undefined;
    content?: string | undefined;
    "aria-label"?: string | undefined;
    [key: string]: unknown;
  }

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    items: readonly TabItemConfig[];
    value?: string | undefined;
    variant?: "default" | "overlay" | "pill" | (string & {}) | undefined;
    onchange?: ((value: string, item: TabItemConfig) => void ) | undefined;
    tab?: Snippet<[{ item: TabItemConfig; selected: boolean; index: number }]> | undefined;
    panel?: Snippet<[TabItemConfig]> | undefined;
  }

  let {
    items,
    value = $bindable(""),
    variant = "default",
    class: className = "",
    onchange,
    tab: tabSnippet,
    panel,
    ...rest
  }: Props = $props();

  let activeId = $derived(value || items[0]?.id || "");
  let activeTab = $derived(items.find((t) => t.id === activeId) ?? null);
  let listEl = $state<HTMLDivElement | null>(null);
  let indWidth = $state(48);
  let indOffset = $state(0);

  $effect(() => {
    void activeId;
    void items;
    if (!listEl) return;
    const activeEl = listEl.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (activeEl) {
      indWidth = activeEl.offsetWidth || 48;
      indOffset = activeEl.offsetLeft || 0;
    }
  });

  function select(tab: TabItemConfig) {
    if (tab.disabled) return;
    value = tab.id;
    onchange?.(tab.id, tab);
  }

  function handleTabKeyDown(e: KeyboardEvent, currentTab: TabItemConfig) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const enabled = items.filter((t) => !t.disabled);
    if (!enabled.length) return;
    const ci = enabled.findIndex((t) => t.id === currentTab.id);
    const next = enabled[(ci + (e.key === "ArrowRight" ? 1 : -1) + enabled.length) % enabled.length];
    select(next);
  }
</script>

<div data-mana-component="tabs" data-variant={variant} class={cx(className)} {...rest}>
  <div class="mana-tabs-strip">
    <div class="mana-tabs-rail"></div>
    <div bind:this={listEl} class="mana-tabs-list" role="tablist">
      {#each items as item, idx (item.id)}
        {@const selected = item.id === activeId}
        {#if tabSnippet}
          {@render tabSnippet({ item, selected, index: idx })}
        {:else if item.href && !item.disabled}
          <a
            href={item.href}
            target={item.target}
            rel={item.rel}
            class="mana-tab-item mana-text-body-md-semibold"
            role="tab"
            aria-selected={selected ? "true" : "false"}
            aria-label={item["aria-label"]}
            tabindex={selected ? 0 : -1}
            onclick={() => select(item)}
            onkeydown={(e) => handleTabKeyDown(e, item)}
          >
            {#if item.icon}
              {@const Icon = item.icon}
              <span class="mana-tab-item-icon" aria-hidden="true">
                <Icon size="xs" />
              </span>
            {/if}
            <span>{item.label}</span>
            {#if item.count != null}
              <span class="mana-tab-item-count mana-text-body-sm-normal">({item.count})</span>
            {/if}
          </a>
        {:else}
          <button
            type="button"
            class="mana-tab-item mana-text-body-md-semibold"
            role="tab"
            aria-selected={selected ? "true" : "false"}
            aria-disabled={item.disabled ? "true" : undefined}
            aria-label={item["aria-label"]}
            disabled={Boolean(item.disabled)}
            tabindex={selected ? 0 : -1}
            onclick={() => select(item)}
            onkeydown={(e) => handleTabKeyDown(e, item)}
          >
            {#if item.icon}
              {@const Icon = item.icon}
              <span class="mana-tab-item-icon" aria-hidden="true">
                <Icon size="xs" />
              </span>
            {/if}
            <span>{item.label}</span>
            {#if item.count != null}
              <span class="mana-tab-item-count mana-text-body-sm-normal">({item.count})</span>
            {/if}
          </button>
        {/if}
      {/each}
    </div>
    <div
      class="mana-tabs-indicator"
      style="width: {indWidth}px; transform: translateX({indOffset}px);"
    ></div>
  </div>
  {#if activeTab && (panel || activeTab.content != null)}
    <div class="mana-tab-panel" role="tabpanel">
      {#if panel}{@render panel(activeTab)}{:else}{activeTab.content}{/if}
    </div>
  {/if}
</div>
