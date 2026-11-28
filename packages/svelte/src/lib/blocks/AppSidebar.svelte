<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import SearchBar from "../inputs/SearchBar.svelte";
  import { ChevronSmallDownIcon } from "../icons/generated.js";

  export interface SidebarNavItem {
    id: string;
    label: string;
    badge?: string | undefined;
    disabled?: boolean | undefined;
    variant?: "default" | "destructive" | undefined;
  }

  export interface SidebarNavGroup {
    id: string;
    label?: string | undefined;
    collapsible?: boolean | undefined;
    defaultCollapsed?: boolean | undefined;
    items: readonly SidebarNavItem[];
  }

  interface Props extends Omit<HTMLAttributes<HTMLElement>, "onselect"> {
    groups: readonly SidebarNavGroup[];
    activeId?: string | undefined;
    searchable?: boolean | undefined;
    searchPlaceholder?: string | undefined;
    onselect?: ((id: string, item: SidebarNavItem) => void ) | undefined;
  }

  let {
    groups,
    activeId = $bindable(""),
    searchable = false,
    searchPlaceholder = "Filter…",
    "aria-label": ariaLabel = "Navigation",
    class: className = "",
    onselect,
    ...rest
  }: Props = $props();

  let query = $state("");
  let collapsed = $state<Record<string, boolean>>({});

  let filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({ ...g, items: g.items.filter((i) => i.label.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length > 0);
  });

  function toggleGroup(id: string) {
    collapsed = { ...collapsed, [id]: !collapsed[id] };
  }
</script>

<nav class={cx("mana-app-sidebar", className)} aria-label={ariaLabel} {...rest}>
  {#if searchable}
    <div class="mana-app-sidebar-search">
      <SearchBar size="sm" placeholder={searchPlaceholder} bind:value={query} />
    </div>
  {/if}
  <div class="mana-scroller mana-app-sidebar-scroller" data-orientation="vertical" data-variant="thin" data-fade="">
    {#each filtered as group (group.id)}
      {@const isCollapsed = Boolean(group.collapsible && (collapsed[group.id] ?? group.defaultCollapsed) && !query.trim())}
      <section class="mana-app-sidebar-group" data-collapsed={isCollapsed ? "true" : undefined}>
        {#if group.label}
          <div class="mana-app-sidebar-group-header">
            {#if group.collapsible}
              <button
                type="button"
                class="mana-app-sidebar-group-toggle"
                aria-expanded={isCollapsed ? "false" : "true"}
                onclick={() => toggleGroup(group.id)}
              >
                <span class="mana-app-sidebar-group-caret" aria-hidden="true">
                  <ChevronSmallDownIcon size="xxs" />
                </span>
                <span class="mana-text-body-xs-medium">{group.label}</span>
              </button>
            {:else}
              <span class="mana-app-sidebar-group-label mana-text-body-xs-medium">{group.label}</span>
            {/if}
          </div>
        {/if}
        {#if !isCollapsed}
          <ul class="mana-app-sidebar-list">
            {#each group.items as item (item.id)}
              {@const active = item.id === activeId}
              <li>
                <button
                  type="button"
                  class="mana-app-sidebar-item"
                  disabled={Boolean(item.disabled)}
                  data-active={active ? "true" : undefined}
                  data-variant={item.variant ?? "default"}
                  aria-current={active ? "page" : undefined}
                  onclick={() => {
                    if (item.disabled) return;
                    activeId = item.id;
                    onselect?.(item.id, item);
                  }}
                >
                  <span class="mana-app-sidebar-item-label mana-text-body-sm-medium">{item.label}</span>
                  {#if item.badge}
                    <span class="mana-app-sidebar-item-badge">{item.badge}</span>
                  {/if}
                </button>
              </li>
            {/each}
          </ul>
        {/if}
      </section>
    {/each}
  </div>
</nav>
