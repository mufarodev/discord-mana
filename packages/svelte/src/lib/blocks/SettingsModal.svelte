<script lang="ts">
  /**
   * Port of the React `SettingsModal` block: same element tree and class names
   * (`mana-settings-backdrop` > layer-modal > `mana-settings-shell` > sidebar/content),
   * unsaved-changes guard, sub-nav scroll-spy, sub-panel stack with breadcrumbs, 300ms exit.
   */
  import { onDestroy, setContext, tick, untrack, type Snippet } from "svelte";
  import { cx } from "@mana/core";
  import { focusLock, lockBodyScroll, portal as portalAction } from "../actions.js";
  import HeadingLevelProvider from "../HeadingLevelProvider.svelte";
  import IconButton from "../buttons/IconButton.svelte";
  import Scroller from "../extras/Scroller.svelte";
  import Heading from "../primitives/Heading.svelte";
  import Text from "../primitives/Text.svelte";
  import SearchBar from "../inputs/SearchBar.svelte";
  import { ArrowSmallLeftIcon, XLargeIcon } from "../icons/generated.js";
  import SettingSaveNotice from "./SettingSaveNotice.svelte";
  import SettingsSubnav from "./SettingsSubnav.svelte";
  import {
    SETTINGS_CONTEXT,
    type SettingsInternalContext,
    type SettingsNavItem,
    type SettingsPanelApi,
    type SettingsSaveNoticeConfig,
    type SettingsSection,
    type SettingsSubPanel,
  } from "./settingsTypes.js";

  interface Props {
    open?: boolean | undefined;
    inline?: boolean | undefined;
    portal?: boolean | undefined;
    sections: readonly SettingsSection[];
    activeItemId?: string | undefined;
    /** Alias of `activeItemId` (kept for older Svelte code). */
    activeId?: string | undefined;
    defaultActiveItemId?: string | undefined;
    searchable?: boolean | undefined;
    searchPlaceholder?: string | undefined;
    emptySearchTitle?: string | undefined;
    emptySearchDescription?: string | undefined;
    saveNotice?: SettingsSaveNoticeConfig | undefined;
    /** Shorthand for `saveNotice={{ visible: true, onSave, onReset }}`. */
    unsaved?: boolean | undefined;
    "aria-label"?: string | undefined;
    class?: string | undefined;
    onclose?: (() => void) | undefined;
    onactiveitemchange?: ((id: string) => void) | undefined;
    onsectionchange?: ((id: string, item: SettingsNavItem) => void) | undefined;
    onsave?: (() => void) | undefined;
    onreset?: (() => void) | undefined;
    sidebarHeader?: Snippet | undefined;
    sidebarFooter?: Snippet | undefined;
    /** Renders the panel for the active item when it has no `render` snippet. */
    panel?: Snippet<[SettingsNavItem, SettingsPanelApi]> | undefined;
  }

  let {
    open = $bindable(false),
    inline = false,
    portal = true,
    sections,
    activeItemId: controlledItemId = $bindable(undefined),
    activeId = $bindable(undefined),
    defaultActiveItemId,
    searchable = true,
    searchPlaceholder = "Search",
    emptySearchTitle = "No search results found",
    emptySearchDescription = "We tried, but came up empty.",
    saveNotice,
    unsaved = false,
    "aria-label": ariaLabel = "Settings",
    class: className,
    onclose,
    onactiveitemchange,
    onsectionchange,
    onsave,
    onreset,
    sidebarHeader,
    sidebarFooter,
    panel,
  }: Props = $props();

  const sectionTitle = (s: SettingsSection) => s.title ?? s.label;
  const allItems = $derived(sections.flatMap((s) => s.items));
  const firstRenderableId = $derived(
    defaultActiveItemId ?? allItems.find((i) => i.render != null)?.id ?? allItems[0]?.id ?? "",
  );

  let internalItemId = $state(untrack(() => controlledItemId ?? activeId ?? ""));
  const activeItemId = $derived(controlledItemId ?? activeId ?? (internalItemId || firstRenderableId));
  const activeItem = $derived(allItems.find((i) => i.id === activeItemId) ?? allItems[0] ?? null);

  let activeCategoryId = $state<string | null>(null);
  let flashCategoryId = $state<string | null>(null);
  let subPanelStack = $state<SettingsSubPanel[]>([]);
  let searchQuery = $state("");
  let sidebarScrolled = $state(false);
  let shaking = $state(false);
  let mounted = $state(untrack(() => inline || open));
  let phase = $state<"enter" | "exit">(untrack(() => (open ? "enter" : "exit")));
  let panelScroller = $state<HTMLDivElement | null>(null);

  const effectiveNotice = $derived<SettingsSaveNoticeConfig | undefined>(
    saveNotice ?? (unsaved ? { visible: true, onSave: onsave, onReset: onreset } : undefined),
  );

  // Reset the active category when the active item changes.
  $effect(() => {
    activeCategoryId = activeItem?.subItems?.[0]?.id ?? null;
  });

  $effect(() => {
    if (inline) {
      mounted = true;
      phase = "enter";
      return;
    }
    if (open) {
      mounted = true;
      phase = "enter";
    } else if (untrack(() => mounted)) {
      phase = "exit";
      const timer = window.setTimeout(() => (mounted = false), 300);
      return () => window.clearTimeout(timer);
    }
  });

  let shakeTimer: number | null = null;
  let flashTimer: number | null = null;
  let suppressSpy = false;
  onDestroy(() => {
    if (shakeTimer != null) window.clearTimeout(shakeTimer);
    if (flashTimer != null) window.clearTimeout(flashTimer);
  });

  function triggerUnsavedEmphasis() {
    shaking = true;
    if (shakeTimer != null) window.clearTimeout(shakeTimer);
    shakeTimer = window.setTimeout(() => (shaking = false), 1000);
  }

  function guardUnsaved(action: () => void) {
    if (effectiveNotice?.visible) {
      triggerUnsavedEmphasis();
      return;
    }
    action();
  }

  function handleClose() {
    guardUnsaved(() => {
      open = false;
      onclose?.();
    });
  }

  $effect(() => {
    if (!open || inline || typeof document === "undefined") return;
    const unlock = lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
    };
  });

  function scrollToCategory(categoryId: string, flash = false) {
    activeCategoryId = categoryId;
    const scroller = panelScroller;
    if (!scroller) return;
    const target = scroller.querySelector<HTMLElement>(`[data-settings-category-key="${CSS.escape(categoryId)}"]`);
    if (target) {
      suppressSpy = true;
      if (typeof target.scrollIntoView === "function") target.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => (suppressSpy = false), 450);
    }
    if (flash) {
      flashCategoryId = categoryId;
      if (flashTimer != null) window.clearTimeout(flashTimer);
      flashTimer = window.setTimeout(() => (flashCategoryId = null), 2250);
    }
  }

  function navigate(itemId: string, categoryId?: string) {
    guardUnsaved(() => {
      const target = allItems.find((i) => i.id === itemId);
      if (!target) return;
      if (target.onClick && !target.render && !panel) {
        target.onClick();
        return;
      }
      const switchingPanel = itemId !== activeItemId || subPanelStack.length > 0;
      if (controlledItemId === undefined && activeId === undefined) internalItemId = itemId;
      else if (controlledItemId !== undefined) controlledItemId = itemId;
      else activeId = itemId;
      onactiveitemchange?.(itemId);
      onsectionchange?.(itemId, target);
      subPanelStack = [];
      if (categoryId) {
        if (switchingPanel) {
          activeCategoryId = categoryId;
          void tick().then(() => requestAnimationFrame(() => scrollToCategory(categoryId, false)));
        } else {
          scrollToCategory(categoryId, false);
        }
      } else {
        activeCategoryId = target.subItems?.[0]?.id ?? null;
        if (panelScroller) panelScroller.scrollTop = 0;
      }
    });
  }

  function pushSubPanel(sp: SettingsSubPanel) {
    guardUnsaved(() => {
      subPanelStack = [...subPanelStack, sp];
      if (panelScroller) panelScroller.scrollTop = 0;
    });
  }

  function popSubPanel() {
    guardUnsaved(() => {
      subPanelStack = subPanelStack.slice(0, -1);
      if (panelScroller) panelScroller.scrollTop = 0;
    });
  }

  // Scroll-spy for the active item's sub-nav.
  $effect(() => {
    const scroller = panelScroller;
    const subItems = activeItem?.subItems;
    void activeItemId;
    if (!scroller || !subItems || subItems.length <= 1 || subPanelStack.length > 0) return;
    if (typeof IntersectionObserver === "undefined") return;
    const validKeys = new Set(subItems.map((s) => s.id));
    const nodes = Array.from(scroller.querySelectorAll<HTMLElement>("[data-settings-category-key]")).filter((el) =>
      validKeys.has(el.getAttribute("data-settings-category-key") ?? ""),
    );
    if (nodes.length === 0) return;
    const visible = new Set<string>();
    const order = nodes.map((n) => n.getAttribute("data-settings-category-key")!);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const key = entry.target.getAttribute("data-settings-category-key");
          if (!key) continue;
          if (entry.isIntersecting) visible.add(key);
          else visible.delete(key);
        }
        if (suppressSpy) return;
        const firstVisible = order.find((k) => visible.has(k));
        if (firstVisible) activeCategoryId = firstVisible;
      },
      { root: scroller, threshold: 0.35 },
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  });

  const filteredSections = $derived.by(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sections;
    return sections
      .map((sec) => {
        const secMatch = sectionTitle(sec)?.toLowerCase().includes(q) ?? false;
        const items = sec.items.filter((item) => {
          if (secMatch) return true;
          if (item.label.toLowerCase().includes(q)) return true;
          if (item.keywords?.some((kw) => kw.toLowerCase().includes(q))) return true;
          return Boolean(
            item.subItems?.some(
              (sub) => sub.label.toLowerCase().includes(q) || sub.keywords?.some((kw) => kw.toLowerCase().includes(q)),
            ),
          );
        });
        return { ...sec, items };
      })
      .filter((sec) => sec.items.length > 0);
  });

  const panelApi = $derived<SettingsPanelApi>({
    activeItemId,
    activeCategoryId,
    navigate,
    pushSubPanel,
    popSubPanel,
  });

  const ctx: SettingsInternalContext = {
    get flashCategoryId() {
      return flashCategoryId;
    },
  };
  setContext(SETTINGS_CONTEXT, ctx);

  const currentSubPanel = $derived(subPanelStack.at(-1) ?? null);
  const breadcrumbs = $derived.by(() => {
    const crumbs: Array<{ id: string; title: string; onClick?: (() => void) | undefined }> = [];
    if (activeItem) {
      crumbs.push({
        id: activeItem.id,
        title: activeItem.label,
        onClick: subPanelStack.length > 0 ? () => guardUnsaved(() => (subPanelStack = [])) : undefined,
      });
    }
    subPanelStack.forEach((sp, idx) => {
      const isLast = idx === subPanelStack.length - 1;
      crumbs.push({
        id: sp.id,
        title: sp.title,
        onClick: isLast ? undefined : () => guardUnsaved(() => (subPanelStack = subPanelStack.slice(0, idx + 1))),
      });
    });
    return crumbs;
  });

  const sidebarHeadingId = `mana-settings-sidebar-${Math.random().toString(36).slice(2, 9)}`;
</script>

{#snippet shellInner()}
  <div class="mana-settings-shell">
    <aside class="mana-settings-sidebar" aria-labelledby={sidebarHeadingId}>
      <span id={sidebarHeadingId} class="mana-hidden-visually">Settings sidebar</span>

      {#if sidebarHeader || searchable}
        <div class="mana-settings-fixed-header" data-scrolled={sidebarScrolled ? "true" : undefined}>
          {#if sidebarHeader}{@render sidebarHeader()}{/if}
          {#if searchable}
            <SearchBar
              size="sm"
              placeholder={searchPlaceholder}
              aria-label="Search settings"
              bind:value={searchQuery}
            />
          {/if}
        </div>
      {/if}

      <nav class="mana-settings-nav" aria-label="Settings pages">
        <Scroller
          fade
          class="mana-settings-nav-scroller"
          onscroll={(e) => (sidebarScrolled = e.currentTarget.scrollTop > 12)}
        >
          {#if filteredSections.length === 0}
            <div class="mana-settings-empty-search">
              <Text variant="body-sm/semibold" color="text-strong">{emptySearchTitle}</Text>
              <Text variant="body-sm/normal" color="text-subtle">{emptySearchDescription}</Text>
            </div>
          {:else}
            <ul class="mana-settings-sublist">
              {#each filteredSections as section (section.id)}
                <li class="mana-settings-section">
                  {#if sectionTitle(section) && !section.hideTitle}
                    <Heading variant="heading-xs/medium" color="text-muted" class="mana-settings-section-label">
                      {sectionTitle(section)}
                    </Heading>
                  {/if}
                  <ul class="mana-settings-section-list">
                    {#each section.items as item (item.id)}
                      {@const isActive = item.id === activeItemId}
                      {@const hasSubItems = Boolean(item.subItems && item.subItems.length > 1)}
                      <li class="mana-settings-item-container">
                        <button
                          type="button"
                          class="mana-settings-item"
                          data-active={isActive ? "true" : undefined}
                          data-variant={item.variant ?? "default"}
                          aria-current={isActive ? "page" : undefined}
                          aria-expanded={hasSubItems ? isActive : undefined}
                          onclick={() => navigate(item.id)}
                        >
                          <span class="mana-settings-item-content">
                            {#if item.icon || item.iconSnippet}
                              <span class="mana-settings-item-icon">
                                {#if item.icon}
                                  {@const Icon = item.icon}
                                  <Icon size="sm" color="currentColor" />
                                {:else if item.iconSnippet}
                                  {@render item.iconSnippet()}
                                {/if}
                              </span>
                            {/if}
                            <Text tag="span" variant="body-md/medium" color="currentColor" class="mana-settings-item-label">
                              {item.label}
                            </Text>
                          </span>
                          {#if item.badge}{@render item.badge()}{/if}
                        </button>

                        {#if hasSubItems && item.subItems}
                          <SettingsSubnav
                            open={isActive && subPanelStack.length === 0}
                            subItems={item.subItems}
                            {activeCategoryId}
                            onselectcategory={(catId) => navigate(item.id, catId)}
                          />
                        {/if}
                      </li>
                    {/each}
                  </ul>
                </li>
              {/each}
            </ul>
          {/if}
          {#if sidebarFooter}<div class="mana-settings-sidebar-footer">{@render sidebarFooter()}</div>{/if}
        </Scroller>
      </nav>
    </aside>

    <div class="mana-settings-content">
      <header class="mana-settings-header" data-has-back={subPanelStack.length > 0 ? "true" : undefined}>
        <div class="mana-settings-header-left">
          {#if subPanelStack.length > 0}
            <IconButton size="sm" variant="icon-only" icon={ArrowSmallLeftIcon} aria-label="Back" onclick={popSubPanel} />
          {/if}
          <nav aria-label="Breadcrumb">
            <ol class="mana-settings-breadcrumbs">
              {#each breadcrumbs as crumb, idx (crumb.id)}
                {@const isLast = idx === breadcrumbs.length - 1}
                <li style="display: inline-flex; align-items: center; gap: 6px;">
                  {#if isLast || !crumb.onClick}
                    <Text tag="span" variant="body-md/medium" color="text-default">{crumb.title}</Text>
                  {:else}
                    <button type="button" class="mana-settings-breadcrumb-btn" onclick={crumb.onClick}>
                      <Text tag="span" variant="body-md/normal" color="currentColor">{crumb.title}</Text>
                    </button>
                    <Text tag="span" variant="body-md/normal" color="text-muted" aria-hidden="true">/</Text>
                  {/if}
                </li>
              {/each}
            </ol>
          </nav>
        </div>
        {#if onclose || !inline}
          <IconButton size="sm" variant="icon-only" icon={XLargeIcon} aria-label="Close" onclick={handleClose} />
        {/if}
      </header>

      <div class="mana-settings-body">
        <Scroller bind:el={panelScroller} class="mana-settings-panel-scroller">
          <div class="mana-settings-panel">
            {#if currentSubPanel}
              {@render currentSubPanel.render(panelApi)}
            {:else if activeItem?.render}
              {@render activeItem.render(panelApi)}
            {:else if activeItem && panel}
              {@render panel(activeItem, panelApi)}
            {:else if activeItem?.content}
              {activeItem.content}
            {/if}
          </div>
        </Scroller>

        {#if effectiveNotice?.visible}
          <div class="mana-settings-notice-dock">
            <SettingSaveNotice
              message={effectiveNotice.message}
              errorMessage={effectiveNotice.errorMessage}
              submitting={effectiveNotice.submitting}
              disabled={effectiveNotice.disabled}
              saveText={effectiveNotice.saveText}
              resetText={effectiveNotice.resetText}
              onSave={effectiveNotice.onSave}
              onReset={effectiveNotice.onReset}
              emphasized={shaking}
            />
          </div>
        {/if}
      </div>
    </div>
  </div>
{/snippet}

{#if inline}
  <div
    data-mana-component="layer-modal"
    data-inline="true"
    data-shaking={shaking ? "true" : undefined}
    class={cx("mana-settings-modal", className)}
  >
    {@render shellInner()}
  </div>
{:else if mounted}
  <div
    use:portalAction={portal}
    class="mana-settings-backdrop"
    data-state={phase}
    role="presentation"
    onclick={(e) => {
      if (e.target === e.currentTarget && phase === "enter") handleClose();
    }}
  >
    <div
      use:focusLock={{ enabled: true }}
      data-dialog="modal"
      role="dialog"
      aria-modal="true"
      tabindex="-1"
      aria-label={ariaLabel}
      data-mana-component="layer-modal"
      data-state={phase}
      data-shaking={shaking ? "true" : undefined}
      class={cx("mana-settings-modal", className)}
    >
      <HeadingLevelProvider forceLevel={1}>
        {@render shellInner()}
      </HeadingLevelProvider>
    </div>
  </div>
{/if}
