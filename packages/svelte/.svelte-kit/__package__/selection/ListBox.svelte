<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { CheckmarkSmallBoldIcon } from "../icons/generated.js";

  export interface ListOptionItem {
    id?: string;
    value: string;
    label: string;
    group?: string;
    disabled?: boolean;
  }

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    items: readonly ListOptionItem[];
    value?: string;
    emptyText?: string;
    scrollable?: boolean;
    onchange?: (value: string, item: ListOptionItem) => void;
  }

  let {
    items,
    value = $bindable(""),
    emptyText = "No items",
    scrollable = false,
    class: className = "",
    onchange,
    ...rest
  }: Props = $props();

  let activeIndex = $state(-1);

  function select(item: ListOptionItem, idx: number) {
    if (item.disabled) return;
    activeIndex = idx;
    value = item.value;
    onchange?.(item.value, item);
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
</script>

<div
  data-mana-component="listbox"
  data-scrollable={scrollable ? "true" : undefined}
  role="listbox"
  tabindex="0"
  class={cx(className)}
  onkeydown={onKeyDown}
  {...rest}
>
  {#if items.length === 0}
    <div class="mana-listbox-empty mana-text-body-sm-normal">{emptyText}</div>
  {:else}
    {#each items as item, idx (item.id ?? item.value)}
      {@const prevGroup = idx > 0 ? items[idx - 1].group : undefined}
      {#if item.group && item.group !== prevGroup}
        <div class="mana-listbox-group-label mana-text-body-xs-semibold">{item.group}</div>
      {/if}
      {@const selected = item.value === value}
      <div
        class="mana-listbox-option"
        role="option"
        aria-selected={selected ? "true" : "false"}
        aria-disabled={item.disabled ? "true" : undefined}
        data-focus-visible={idx === activeIndex ? "true" : undefined}
        onclick={() => select(item, idx)}
      >
        <div class="mana-listbox-option-content">
          <span class="mana-listbox-option-label mana-text-body-md-medium">{item.label}</span>
          {#if selected}
            <span class="mana-listbox-selected-icon" aria-hidden="true">
              <CheckmarkSmallBoldIcon size="xs" />
            </span>
          {/if}
        </div>
      </div>
    {/each}
  {/if}
</div>
