<script lang="ts">
  import type { Component, Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { ManaIconProps } from "../icons/makeIcon.js";
  import Text from "../primitives/Text.svelte";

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
    "aria-label": ariaLabel,
    ...rest
  }: Props = $props();

  const baseId = `mana-tabs-${Math.random().toString(36).slice(2, 9)}`;

  let activeId = $derived(value || items[0]?.id || "");
  let activeTab = $derived(items.find((t) => t.id === activeId) ?? null);
  let listEl = $state<HTMLDivElement | null>(null);
  let indicator = $state<{ left: number; width: number } | null>(null);

  $effect(() => {
    void activeId;
    void items;
    if (!listEl) return;
    const activeEl = listEl.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (activeEl) indicator = { left: activeEl.offsetLeft, width: activeEl.offsetWidth };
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

{#snippet tabContent(item: TabItemConfig)}
  {#if item.icon}
    {@const Icon = item.icon}
    <Icon size="xs" />
  {/if}
  <Text tag="span" variant="body-sm/medium" color="currentColor">{item.label}</Text>
  {#if item.count != null}
    <Text tag="span" variant="body-sm/normal" color="text-muted">({item.count})</Text>
  {/if}
{/snippet}

<div data-mana-component="tabs" data-variant={variant} class={cx(className)} {...rest}>
  <div class="mana-tabs-strip">
    <div bind:this={listEl} class="mana-tabs-list" role="tablist" aria-label={ariaLabel} data-indicator-ready={indicator ? "true" : undefined}>
      {#each items as item, idx (item.id)}
        {@const selected = item.id === activeId}
        {#if tabSnippet}
          {@render tabSnippet({ item, selected, index: idx })}
        {:else if item.href && !item.disabled}
          <a
            id="{baseId}-tab-{item.id}"
            href={item.href}
            target={item.target}
            rel={item.rel}
            class="mana-tab-item"
            role="tab"
            aria-selected={selected}
            aria-controls="{baseId}-panel-{item.id}"
            aria-label={item["aria-label"]}
            tabindex={selected ? 0 : -1}
            onclick={() => select(item)}
            onkeydown={(e) => handleTabKeyDown(e, item)}
          >
            {@render tabContent(item)}
          </a>
        {:else}
          <button
            id="{baseId}-tab-{item.id}"
            type="button"
            class="mana-tab-item"
            role="tab"
            aria-selected={selected}
            aria-controls="{baseId}-panel-{item.id}"
            aria-label={item["aria-label"]}
            disabled={Boolean(item.disabled)}
            tabindex={selected ? 0 : -1}
            onclick={() => select(item)}
            onkeydown={(e) => handleTabKeyDown(e, item)}
          >
            {@render tabContent(item)}
          </button>
        {/if}
      {/each}
      {#if indicator}
        <div class="mana-tabs-indicator" style="width: {indicator.width}px; transform: translateX({indicator.left}px);"></div>
      {/if}
    </div>
    <div class="mana-tabs-rail"></div>
  </div>
  {#if activeTab && (panel || activeTab.content != null)}
    <div id="{baseId}-panel-{activeTab.id}" class="mana-tab-panel" role="tabpanel" aria-labelledby="{baseId}-tab-{activeTab.id}">
      {#if panel}{@render panel(activeTab)}{:else}{activeTab.content}{/if}
    </div>
  {/if}
</div>
