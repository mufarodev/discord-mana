<script lang="ts">
  /** Port of React `TagGroup` (`tag-group` > `tag-list`). */
  import type { Component } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { ManaIconProps } from "../icons/makeIcon.js";
  import Text from "../primitives/Text.svelte";
  import Tag from "./Tag.svelte";

  export interface TagItemConfig {
    id: string;
    label: string;
    href?: string | undefined;
    icon?: Component<ManaIconProps> | undefined;
    selected?: boolean | undefined;
    disabled?: boolean | undefined;
    removable?: boolean | undefined;
  }

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    items: readonly TagItemConfig[];
    label?: string | undefined;
    layout?: "default" | "inline" | "wrap" | undefined;
    size?: "xs" | "sm" | "md" | undefined;
    variant?: "default" | "filter" | (string & {}) | undefined;
    selectionMode?: "none" | "single" | "multiple" | undefined;
    selectedKeys?: string[] | undefined;
    disabled?: boolean | undefined;
    /** Show a remove button on every tag. */
    removable?: boolean | undefined;
    onSelectionChange?: ((keys: string[]) => void) | undefined;
    /** Called with the changed tag (legacy per-tag callback). */
    onchange?: ((id: string, selected: boolean, item: TagItemConfig) => void) | undefined;
    onremove?: ((id: string, item: TagItemConfig) => void) | undefined;
  }

  let {
    items,
    label,
    layout = "default",
    size,
    variant = "default",
    selectionMode,
    selectedKeys = $bindable(undefined),
    disabled = false,
    removable = false,
    class: className,
    onSelectionChange,
    onchange,
    onremove,
    ...rest
  }: Props = $props();

  // Items may carry their own `selected` flag (selection then defaults to "multiple").
  const mode = $derived(selectionMode ?? (items.some((i) => i.selected !== undefined) || selectedKeys ? "multiple" : "none"));
  let internal = $state<string[] | null>(null);
  const selectedSet = $derived(
    new Set(selectedKeys ?? internal ?? items.filter((i) => i.selected).map((i) => i.id)),
  );
  const effectiveSize = $derived(size ?? (layout === "inline" ? "sm" : "md"));

  function handleSelect(item: TagItemConfig) {
    if (mode === "none") return;
    const next = new Set(selectedSet);
    if (mode === "single") {
      if (next.has(item.id)) next.clear();
      else {
        next.clear();
        next.add(item.id);
      }
    } else if (next.has(item.id)) next.delete(item.id);
    else next.add(item.id);
    const arr = [...next];
    if (selectedKeys !== undefined) selectedKeys = arr;
    else internal = arr;
    onSelectionChange?.(arr);
    onchange?.(item.id, next.has(item.id), item);
  }
</script>

<div data-mana-component="tag-group" data-layout={layout} class={cx(className)} aria-label={label} {...rest}>
  {#if label}
    <Text tag="span" variant="body-sm/medium" color="text-strong">{label}</Text>
  {/if}
  <div class="mana-tag-list" role={mode === "none" ? undefined : "listbox"}>
    {#each items as item (item.id)}
      <Tag
        label={item.label}
        href={item.href}
        icon={item.icon}
        size={effectiveSize}
        {variant}
        disabled={disabled || item.disabled}
        selected={selectedSet.has(item.id)}
        removable={item.removable ?? removable}
        onselect={() => handleSelect(item)}
        onremove={() => onremove?.(item.id, item)}
      />
    {/each}
  </div>
</div>
