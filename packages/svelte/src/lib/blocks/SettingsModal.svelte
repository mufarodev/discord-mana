<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import { focusLock, lockBodyScroll, portal } from "../actions.js";
  import Button from "../buttons/Button.svelte";
  import CloseButton from "../buttons/CloseButton.svelte";
  import TextButton from "../buttons/TextButton.svelte";
  import SearchBar from "../inputs/SearchBar.svelte";

  export interface SettingsItemDef {
    id: string;
    label: string;
    content?: string | undefined;
  }

  export interface SettingsSectionDef {
    id: string;
    label?: string | undefined;
    items: readonly SettingsItemDef[];
  }

  interface Props {
    open?: boolean | undefined;
    inline?: boolean | undefined;
    sections: readonly SettingsSectionDef[];
    activeId?: string | undefined;
    searchable?: boolean | undefined;
    unsaved?: boolean | undefined;
    "aria-label"?: string | undefined;
    class?: string | undefined;
    onclose?: (() => void ) | undefined;
    onsectionchange?: ((id: string, item: SettingsItemDef) => void ) | undefined;
    onsave?: (() => void ) | undefined;
    onreset?: (() => void ) | undefined;
    panel?: Snippet<[SettingsItemDef]> | undefined;
  }

  let {
    open = $bindable(false),
    inline = false,
    sections,
    activeId = $bindable(""),
    searchable = false,
    unsaved = false,
    "aria-label": ariaLabel = "Settings",
    class: className = "",
    onclose,
    onsectionchange,
    onsave,
    onreset,
    panel,
  }: Props = $props();

  let query = $state("");
  let allItems = $derived(sections.flatMap((s) => s.items));
  let resolvedActiveId = $derived(activeId || allItems[0]?.id || "");
  let activeItem = $derived(allItems.find((i) => i.id === resolvedActiveId) ?? null);
  let visible = $derived(inline || open);

  let filteredSections = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sections;
    return sections
      .map((s) => ({ ...s, items: s.items.filter((i) => i.label.toLowerCase().includes(q)) }))
      .filter((s) => s.items.length > 0);
  });

  function close() {
    open = false;
    onclose?.();
  }

  $effect(() => {
    if (!open || inline || typeof document === "undefined") return;
    const unlock = lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
    };
  });
</script>

{#snippet settingsShell()}
  <div
    class={cx("mana-settings-modal", className)}
    data-mana-component="layer-modal"
    role="dialog"
    aria-modal={inline ? undefined : "true"}
    aria-label={ariaLabel}
    tabindex="-1"
    use:focusLock={{ enabled: !inline }}
  >
    <div class="mana-settings-layout">
      <aside class="mana-settings-sidebar">
        {#if searchable}
          <div class="mana-settings-search">
            <SearchBar size="sm" placeholder="Search" bind:value={query} />
          </div>
        {/if}
        <nav class="mana-settings-nav">
          {#each filteredSections as sec (sec.id)}
            {#if sec.label}
              <div class="mana-settings-section-label mana-text-body-xs-semibold">{sec.label}</div>
            {/if}
            {#each sec.items as item (item.id)}
              {@const active = item.id === resolvedActiveId}
              <button
                type="button"
                class="mana-settings-item"
                data-active={active ? "true" : undefined}
                aria-current={active ? "page" : undefined}
                onclick={() => {
                  activeId = item.id;
                  onsectionchange?.(item.id, item);
                }}
              >
                <span class="mana-text-body-md-medium">{item.label}</span>
              </button>
            {/each}
          {/each}
        </nav>
      </aside>
      <div class="mana-settings-content">
        <div class="mana-settings-content-header">
          <h2 class="mana-text-heading-lg-semibold mana-heading-default-color">
            {activeItem?.label ?? "Settings"}
          </h2>
          {#if !inline}
            <CloseButton onclick={close} />
          {/if}
        </div>
        <div class="mana-settings-content-body mana-text-body-md-normal">
          {#if activeItem && panel}
            {@render panel(activeItem)}
          {:else}
            {activeItem?.content ?? ""}
          {/if}
        </div>
        {#if unsaved}
          <div class="mana-settings-save-notice">
            <div class="mana-settings-save-flex">
              <span class="mana-settings-save-message mana-text-body-sm-medium">
                Careful — you have unsaved changes!
              </span>
              <div class="mana-settings-save-actions">
                <TextButton variant="secondary" text="Reset" onclick={onreset} />
                <Button variant="active" size="sm" text="Save Changes" onclick={onsave} />
              </div>
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
{/snippet}

{#if visible}
  {#if inline}
    {@render settingsShell()}
  {:else}
    <div
      use:portal
      class="mana-modal-backdrop"
      role="presentation"
      onclick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        class="mana-modal-outer"
        role="presentation"
        onclick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {@render settingsShell()}
      </div>
    </div>
  {/if}
{/if}
