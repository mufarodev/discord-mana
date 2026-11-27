<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  export interface TabItemConfig {
    id: string;
    label: string;
    disabled?: boolean;
    content?: string;
  }

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    items: readonly TabItemConfig[];
    value?: string;
    variant?: "default" | "pill" | (string & {});
    onchange?: (value: string, item: TabItemConfig) => void;
    panel?: Snippet<[TabItemConfig]>;
  }

  let {
    items,
    value = $bindable(""),
    variant = "default",
    class: className = "",
    onchange,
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
    if (!listEl) return;
    const btn = listEl.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]');
    if (btn) {
      indWidth = btn.offsetWidth || 48;
      indOffset = btn.offsetLeft || 0;
    }
  });

  function select(tab: TabItemConfig) {
    if (tab.disabled) return;
    value = tab.id;
    onchange?.(tab.id, tab);
  }
</script>

<div data-mana-component="tabs" data-variant={variant} class={cx(className)} {...rest}>
  <div class="mana-tabs-strip">
    <div class="mana-tabs-rail"></div>
    <div bind:this={listEl} class="mana-tabs-list" role="tablist">
      {#each items as tab (tab.id)}
        {@const selected = tab.id === activeId}
        <button
          type="button"
          class="mana-tab-item mana-text-body-md-semibold"
          role="tab"
          aria-selected={selected ? "true" : "false"}
          disabled={Boolean(tab.disabled)}
          tabindex={selected ? 0 : -1}
          onclick={() => select(tab)}
          onkeydown={(e) => {
            if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
            e.preventDefault();
            const enabled = items.filter((t) => !t.disabled);
            if (!enabled.length) return;
            const ci = enabled.findIndex((t) => t.id === tab.id);
            const next = enabled[(ci + (e.key === "ArrowRight" ? 1 : -1) + enabled.length) % enabled.length];
            select(next);
          }}
        >
          {tab.label}
        </button>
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
