<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import Collapsible from "./Collapsible.svelte";

  export interface AccordionItemDef {
    id: string;
    title: string;
    subtitle?: string | undefined;
    content?: string | undefined;
    disabled?: boolean | undefined;
  }

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange" | "children"> {
    items?: readonly AccordionItemDef[] | undefined;
    value?: string | string[] | undefined;
    multiple?: boolean | undefined;
    collapsible?: boolean | undefined;
    variant?: "default" | "card" | "flush" | undefined;
    onchange?: ((value: string | string[]) => void ) | undefined;
    itemContent?: Snippet<[AccordionItemDef]> | undefined;
    itemTrailing?: Snippet<[AccordionItemDef]> | undefined;
    children?: Snippet | undefined;
  }

  let {
    items = [],
    value = $bindable<string | string[]>(""),
    multiple = false,
    collapsible = true,
    variant = "default",
    class: className = "",
    onchange,
    itemContent,
    itemTrailing,
    children,
    ...rest
  }: Props = $props();

  function isItemOpen(id: string): boolean {
    if (Array.isArray(value)) return value.includes(id);
    return value === id;
  }

  function handleItemChange(id: string, nextOpen: boolean) {
    if (multiple) {
      const current = Array.isArray(value) ? value : value ? [value] : [];
      const next = nextOpen
        ? current.includes(id) ? current : [...current, id]
        : current.filter((v) => v !== id);
      value = next;
      onchange?.(next);
    } else {
      if (nextOpen) {
        value = id;
        onchange?.(id);
      } else if (collapsible) {
        value = "";
        onchange?.("");
      }
    }
  }
</script>

<div
  data-mana-component="accordion"
  data-variant={variant}
  class={cx(className)}
  {...rest}
>
  {#if items.length > 0}
    {#each items as item (item.id)}
      <Collapsible
        open={isItemOpen(item.id)}
        title={item.title}
        subtitle={item.subtitle}
        disabled={item.disabled}
        {variant}
        onchange={(nextOpen) => handleItemChange(item.id, nextOpen)}
      >
        {#snippet trailing()}
          {#if itemTrailing}
            {@render itemTrailing(item)}
          {/if}
        {/snippet}
        {#if itemContent}
          {@render itemContent(item)}
        {:else if item.content}
          <span class="mana-text-body-sm-normal">{item.content}</span>
        {/if}
      </Collapsible>
    {/each}
  {:else}
    {@render children?.()}
  {/if}
</div>
