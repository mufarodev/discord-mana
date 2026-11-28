<script module lang="ts">
  import type { Component, Snippet } from "svelte";
  import type { ManaIconProps } from "../icons/makeIcon.js";

  export interface SidebarNavItem {
    id: string;
    label: string;
    icon?: Component<ManaIconProps> | undefined;
    badge?: Snippet | string | undefined;
    disabled?: boolean | undefined;
    variant?: "default" | "destructive" | undefined;
    onClick?: (() => void) | undefined;
  }

  export interface SidebarNavGroup {
    id: string;
    label?: string | undefined;
    collapsible?: boolean | undefined;
    defaultCollapsed?: boolean | undefined;
    trailing?: Snippet | undefined;
    items: readonly SidebarNavItem[];
  }
</script>

<script lang="ts">
  /** Port of the React `AppSidebar` block. */
  import { cx } from "@mana/core";
  import Scroller from "../extras/Scroller.svelte";
  import { ChevronSmallDownIcon } from "../icons/generated.js";
  import SearchBar from "../inputs/SearchBar.svelte";
  import Text from "../primitives/Text.svelte";

  interface Props {
    header?: Snippet | undefined;
    searchable?: boolean | undefined;
    searchPlaceholder?: string | undefined;
    groups: readonly SidebarNavGroup[];
    activeId?: string | undefined;
    footer?: Snippet | undefined;
    bottomPadding?: number | undefined;
    "aria-label"?: string | undefined;
    class?: string | undefined;
    onselect?: ((id: string, item: SidebarNavItem) => void) | undefined;
  }

  let {
    header,
    searchable = false,
    searchPlaceholder = "Filter…",
    groups,
    activeId = $bindable(""),
    footer,
    bottomPadding,
    "aria-label": ariaLabel = "Navigation",
    class: className,
    onselect,
  }: Props = $props();

  let query = $state("");
  let collapsed = $state<Record<string, boolean | undefined>>({});
  const q = $derived(query.trim().toLowerCase());
  const filtered = $derived(
    q
      ? groups
          .map((g) => ({ ...g, items: g.items.filter((it) => it.label.toLowerCase().includes(q)) }))
          .filter((g) => g.items.length > 0)
      : groups,
  );
  const isCollapsed = (g: SidebarNavGroup) => Boolean(g.collapsible && (collapsed[g.id] ?? g.defaultCollapsed) && !q);
</script>

<nav class={cx("mana-app-sidebar", className)} aria-label={ariaLabel}>
  {#if header}<div class="mana-app-sidebar-header">{@render header()}</div>{/if}

  {#if searchable}
    <div class="mana-app-sidebar-search">
      <SearchBar size="sm" placeholder={searchPlaceholder} aria-label={searchPlaceholder} bind:value={query} />
    </div>
  {/if}

  <Scroller fade class="mana-app-sidebar-scroller" style={bottomPadding != null ? `padding-bottom: ${bottomPadding}px` : ""}>
    {#each filtered as group (group.id)}
      {@const groupCollapsed = isCollapsed(group)}
      <section class="mana-app-sidebar-group" data-collapsed={groupCollapsed ? "true" : undefined}>
        {#if group.label != null}
          <div class="mana-app-sidebar-group-header">
            {#if group.collapsible}
              <button
                type="button"
                class="mana-app-sidebar-group-toggle"
                aria-expanded={!groupCollapsed}
                onclick={() => (collapsed[group.id] = !(collapsed[group.id] ?? group.defaultCollapsed))}
              >
                <span class="mana-app-sidebar-group-caret" aria-hidden="true"><ChevronSmallDownIcon size="xxs" color="currentColor" /></span>
                <Text tag="span" variant="body-xs/medium" color="currentColor">{group.label}</Text>
              </button>
            {:else}
              <Text tag="span" variant="body-xs/medium" color="text-muted" class="mana-app-sidebar-group-label">{group.label}</Text>
            {/if}
            {#if group.trailing}{@render group.trailing()}{/if}
          </div>
        {/if}

        {#if !groupCollapsed}
          <ul class="mana-app-sidebar-list">
            {#each group.items as item (item.id)}
              {@const isActive = item.id === activeId}
              <li>
                <button
                  type="button"
                  disabled={item.disabled}
                  class="mana-app-sidebar-item"
                  data-active={isActive ? "true" : undefined}
                  data-variant={item.variant ?? "default"}
                  aria-current={isActive ? "page" : undefined}
                  onclick={() => {
                    if (item.disabled) return;
                    activeId = item.id;
                    item.onClick?.();
                    onselect?.(item.id, item);
                  }}
                >
                  {#if item.icon}
                    {@const Icon = item.icon}
                    <span class="mana-app-sidebar-item-icon" aria-hidden="true"><Icon size="sm" color="currentColor" /></span>
                  {/if}
                  <Text tag="span" variant="body-sm/medium" color="currentColor" class="mana-app-sidebar-item-label">{item.label}</Text>
                  {#if item.badge != null}
                    <span class="mana-app-sidebar-item-badge">
                      {#if typeof item.badge === "string"}{item.badge}{:else}{@render item.badge()}{/if}
                    </span>
                  {/if}
                </button>
              </li>
            {/each}
          </ul>
        {/if}
      </section>
    {/each}
  </Scroller>

  {#if footer}<div class="mana-app-sidebar-footer">{@render footer()}</div>{/if}
</nav>
