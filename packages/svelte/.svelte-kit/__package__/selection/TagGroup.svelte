<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import Tag from "./Tag.svelte";

  export interface TagItemConfig {
    id: string;
    label: string;
    selected?: boolean;
    disabled?: boolean;
    removable?: boolean;
  }

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    items: readonly TagItemConfig[];
    layout?: "inline" | "wrap";
    size?: "xs" | "sm" | "md";
    variant?: string;
    onchange?: (id: string, selected: boolean, item: TagItemConfig) => void;
    onremove?: (id: string, item: TagItemConfig) => void;
  }

  let {
    items,
    layout,
    size = "sm",
    variant = "default",
    class: className = "",
    onchange,
    onremove,
    ...rest
  }: Props = $props();
</script>

<div
  data-mana-component="tag-group"
  data-layout={layout}
  role="listbox"
  class={cx(className)}
  {...rest}
>
  {#each items as item (item.id)}
    <Tag
      label={item.label}
      {size}
      {variant}
      selected={Boolean(item.selected)}
      disabled={Boolean(item.disabled)}
      removable={Boolean(item.removable)}
      onchange={(s) => onchange?.(item.id, s, item)}
      onremove={() => onremove?.(item.id, item)}
    />
  {/each}
</div>
