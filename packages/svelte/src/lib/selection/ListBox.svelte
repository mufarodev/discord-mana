<script lang="ts">
  import type { Component, Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { ManaIconProps } from "../icons/makeIcon.js";
  import { CheckmarkSmallBoldIcon } from "../icons/generated.js";
  import Spinner from "../extras/Spinner.svelte";
  import Checkbox from "../inputs/Checkbox.svelte";
  import Text from "../primitives/Text.svelte";
  import { getManaContext } from "../context.js";

  export interface ListOptionItem {
    id?: string | undefined;
    value: string;
    label: string;
    description?: string | undefined;
    group?: string | undefined;
    /** Rendered before the label (React `leading`). */
    leading?: Snippet | undefined;
    disabled?: boolean | undefined;
    icon?: Component<ManaIconProps> | undefined;
    [key: string]: unknown;
  }

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange" | "onselectionchange"> {
    items: readonly ListOptionItem[];
    value?: string | undefined;
    values?: string[] | undefined;
    selectionMode?: "single" | "multiple" | undefined;
    emptyText?: string | undefined;
    loading?: boolean | undefined;
    scrollable?: boolean | undefined;
    maxVisibleItems?: number | undefined;
    "aria-label"?: string | undefined;
    onchange?: ((value: string, item: ListOptionItem) => void ) | undefined;
    onselectionchange?: ((values: string[], item: ListOptionItem) => void ) | undefined;
    option?: Snippet<[{ item: ListOptionItem; selected: boolean; active: boolean; index: number }]> | undefined;
    empty?: Snippet | undefined;
    footer?: Snippet | undefined;
  }

  let {
    items,
    value = $bindable(""),
    values = $bindable<string[]>([]),
    selectionMode = "single",
    emptyText,
    loading = false,
    scrollable,
    maxVisibleItems = 5,
    "aria-label": ariaLabel,
    class: className = "",
    onchange,
    onselectionchange,
    option,
    empty,
    footer,
    ...rest
  }: Props = $props();

  const { i18n } = $derived(getManaContext());
  const listId = `mana-listbox-${Math.random().toString(36).slice(2, 9)}`;
  let activeIndex = $state(-1);
  const isScrollable = $derived(scrollable ?? items.length > maxVisibleItems);
  const grouped = $derived.by(() => {
    const map = new Map<string, ListOptionItem[]>();
    for (const item of items) {
      const g = item.group ?? "";
      const arr = map.get(g) ?? [];
      arr.push(item);
      map.set(g, arr);
    }
    return [...map.entries()].map(([name, groupItems]) => ({
      name,
      items: groupItems.map((item) => ({ item, idx: items.indexOf(item) })),
    }));
  });

  function isSelected(item: ListOptionItem): boolean {
    if (selectionMode === "multiple") return values.includes(item.value);
    return item.value === value;
  }

  function select(item: ListOptionItem, idx: number) {
    if (item.disabled) return;
    activeIndex = idx;
    if (selectionMode === "multiple") {
      const next = values.includes(item.value)
        ? values.filter((v) => v !== item.value)
        : [...values, item.value];
      values = next;
      onselectionchange?.(next, item);
      onchange?.(item.value, item);
    } else {
      value = item.value;
      values = [item.value];
      onchange?.(item.value, item);
      onselectionchange?.([item.value], item);
    }
  }

  function onKeyDown(e: KeyboardEvent) {
    if (!items.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      if (e.key === "Home") activeIndex = 0;
      else if (e.key === "End") activeIndex = items.length - 1;
      else activeIndex = (activeIndex + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    } else if ((e.key === "Enter" || e.key === " ") && activeIndex >= 0 && items[activeIndex]) {
      e.preventDefault();
      select(items[activeIndex], activeIndex);
    }
  }

  let maxHeightStyle = $derived(
    isScrollable
      ? `calc(var(--select-option-height, 40px) * ${maxVisibleItems} + var(--space-4) * 2)`
      : undefined,
  );
</script>

<div
  data-mana-component="listbox"
  data-scrollable={isScrollable ? "true" : undefined}
  role="listbox"
  tabindex="0"
  aria-label={ariaLabel}
  aria-multiselectable={selectionMode === "multiple" || undefined}
  aria-activedescendant={activeIndex >= 0 && items[activeIndex] ? `${listId}-opt-${activeIndex}` : undefined}
  class={cx(className)}
  style:max-height={maxHeightStyle}
  onkeydown={onKeyDown}
  onmouseleave={() => (activeIndex = -1)}
  {...rest}
>
  {#if loading}
    <div class="mana-listbox-empty">
      <Spinner type="spinningCircle" style="width: 24px; height: 24px;" />
    </div>
  {:else if items.length === 0}
    <div class="mana-listbox-empty">
      {#if empty}
        {@render empty()}
      {:else}
        <Text variant="body-sm/normal" color="text-subtle">{emptyText ?? i18n.LISTBOX_EMPTY_STATE}</Text>
      {/if}
    </div>
  {:else}
    {#each grouped as group (group.name || "__default")}
      {#if group.name}
        <Text variant="footnote/semibold" color="text-muted" class="mana-listbox-group-label">{group.name}</Text>
      {/if}
      {#each group.items as { item, idx } (item.id ?? item.value)}
        {@const selected = isSelected(item)}
        {@const active = idx === activeIndex}
        <div
          id="{listId}-opt-{idx}"
          class="mana-listbox-option"
          role="option"
          aria-selected={selected}
          aria-disabled={item.disabled || undefined}
          data-selected={selected ? "true" : undefined}
          data-focus-visible={active ? "true" : undefined}
          onmouseenter={() => (activeIndex = idx)}
          onclick={() => select(item, idx)}
        >
          <div class="mana-listbox-option-content">
            {#if option}
              {@render option({ item, selected, active, index: idx })}
            {:else}
              {#if item.leading}
                {@render item.leading()}
              {:else if item.icon}
                {@const Icon = item.icon}
                <Icon size="sm" color="currentColor" />
              {/if}
              <span class="mana-listbox-option-text">
                <Text tag="span" variant="body-md/normal" color="currentColor" lineClamp={1} class="mana-listbox-option-label">{item.label}</Text>
                {#if item.description != null}
                  <Text tag="span" variant="body-xs/normal" color="text-subtle" class="mana-listbox-option-description">{item.description}</Text>
                {/if}
              </span>
            {/if}
          </div>
          {#if !option}
            <div class="mana-listbox-selected-icon" aria-hidden="true">
              {#if selectionMode === "multiple"}
                <Checkbox displayOnly checked={selected} />
              {:else if selected}
                <CheckmarkSmallBoldIcon size="sm" color="currentColor" />
              {/if}
            </div>
          {/if}
        </div>
      {/each}
    {/each}
  {/if}

  {#if footer}
    <div class="mana-listbox-footer">
      {@render footer()}
    </div>
  {/if}
</div>
