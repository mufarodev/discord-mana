<script lang="ts">
  import { tick } from "svelte";
  import Text from "../primitives/Text.svelte";
  import type { SettingsSubItem } from "./settingsTypes.js";

  interface Props {
    open: boolean;
    subItems: readonly SettingsSubItem[];
    activeCategoryId: string | null;
    onselectcategory: (id: string) => void;
  }

  let { open, subItems, activeCategoryId, onselectcategory }: Props = $props();

  let itemEls = $state<Array<HTMLButtonElement | null>>([]);
  let trackEl = $state<HTMLDivElement | null>(null);
  let thumb = $state({ top: 0, height: 20 });

  const activeIdx = $derived.by(() => {
    if (!activeCategoryId) return 0;
    const idx = subItems.findIndex((s) => s.id === activeCategoryId);
    return idx >= 0 ? idx : 0;
  });

  $effect(() => {
    void [open, activeIdx, subItems.length];
    if (!open) return;
    void tick().then(() => {
      const btn = itemEls[activeIdx];
      if (!trackEl || !btn) return;
      const trackRect = trackEl.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      if (trackRect.height > 0 && btnRect.height > 0) {
        thumb = { top: Math.max(0, btnRect.top - trackRect.top), height: btnRect.height };
      }
    });
  });
</script>

<div class="mana-settings-subnav-wrap" data-open={open ? "true" : undefined} aria-hidden={!open}>
  <div class="mana-settings-subnav-inner">
    <div class="mana-settings-subnav" role="list" style:--custom-nav-count={subItems.length}>
      <div bind:this={trackEl} class="mana-settings-subnav-track" aria-hidden="true">
        <div class="mana-settings-subnav-thumb" style="height:{thumb.height}px;transform:translateY({thumb.top}px)"></div>
      </div>
      {#each subItems as sub, idx (sub.id)}
        {@const isActive = open && idx === activeIdx}
        <button
          bind:this={itemEls[idx]}
          type="button"
          role="listitem"
          tabindex={open ? 0 : -1}
          aria-current={isActive ? "location" : undefined}
          data-active={isActive ? "true" : undefined}
          class="mana-settings-subnav-item"
          onclick={() => onselectcategory(sub.id)}
        >
          <Text tag="span" variant="body-md/normal" color="none">{sub.label}</Text>
          {#if sub.badge}{@render sub.badge()}{/if}
        </button>
      {/each}
    </div>
  </div>
</div>
