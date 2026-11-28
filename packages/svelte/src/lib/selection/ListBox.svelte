<script lang="ts">
  import type { Component, Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { ManaIconProps } from "../icons/makeIcon.js";
  import { CheckmarkSmallBoldIcon } from "../icons/generated.js";
  import Spinner from "../extras/Spinner.svelte";

  export interface ListOptionItem {
    id?: string | undefined;
    value: string;
    label: string;
    description?: string | undefined;
    group?: string | undefined;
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
    emptyText = "No items",
    loading = false,
    scrollable = false,
    maxVisibleItems,
    class: className = "",
    onchange,
    onselectionchange,
    option,
    empty,
    footer,
    ...rest
  }: Props = $props();

  let activeIndex = $state(-1);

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
    maxVisibleItems != null
      ? `calc(var(--select-option-height, 40px) * ${maxVisibleItems} + var(--space-4) * 2)`
      : undefined,
  );
</script>

<div
  data-mana-component="listbox"
  data-scrollable={scrollable ? "true" : undefined}
  role="listbox"
  aria-multiselectable={selectionMode === "multiple" ? "true" : undefined}
  aria-busy={loading ? "true" : undefined}
  tabindex="0"
  class={cx(className)}
  style:max-height={maxHeightStyle}
  onkeydown={onKeyDown}
  {...rest}
>
  {#if loading}
    <div class="mana-listbox-loading">
      <Spinner type="spinningCircle" style="width: 24px; height: 24px;" />
    </div>
  {:else if items.length === 0}
    <div class="mana-listbox-empty mana-text-body-sm-normal">
      {#if empty}
        {@render empty()}
      {:else}
        {emptyText}
      {/if}
    </div>
  {:else}
    {#each items as item, idx (item.id ?? item.value)}
      {@const prevGroup = idx > 0 ? items[idx - 1].group : undefined}
      {#if item.group && item.group !== prevGroup}
        <div class="mana-listbox-group-label mana-text-body-xs-semibold">{item.group}</div>
      {/if}
      {@const selected = isSelected(item)}
      {@const active = idx === activeIndex}
      <div
        class="mana-listbox-option"
        role="option"
        aria-selected={selected ? "true" : "false"}
        aria-disabled={item.disabled ? "true" : undefined}
        data-focus-visible={active ? "true" : undefined}
        onclick={() => select(item, idx)}
      >
        <div class="mana-listbox-option-content">
          {#if option}
            {@render option({ item, selected, active, index: idx })}
          {:else}
            {#if item.icon}
              {@const Icon = item.icon}
              <span class="mana-listbox-option-leading" aria-hidden="true">
                <Icon size="sm" />
              </span>
            {/if}
            <span class="mana-listbox-option-text">
              <span class="mana-listbox-option-label mana-text-body-md-medium">{item.label}</span>
              {#if item.description}
                <span class="mana-listbox-option-description mana-text-body-xs-normal">{item.description}</span>
              {/if}
            </span>
            {#if selected}
              <span class="mana-listbox-selected-icon" aria-hidden="true">
                <CheckmarkSmallBoldIcon size="xs" />
              </span>
            {/if}
          {/if}
        </div>
      </div>
    {/each}
  {/if}

  {#if footer}
    <div class="mana-listbox-footer">
      {@render footer()}
    </div>
  {/if}
</div>
