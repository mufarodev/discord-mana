<script lang="ts">
  /** Port of React `Tag` (a `span role=option`, or an `a` when `href` is set). */
  import type { Component } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { getManaContext } from "../context.js";
  import type { ManaIconProps } from "../icons/makeIcon.js";
  import Text from "../primitives/Text.svelte";
  import { XSmallIcon } from "../icons/generated.js";

  interface Props extends Omit<HTMLAttributes<HTMLElement>, "onchange"> {
    label: string;
    variant?: "default" | "filter" | "brand" | "positive" | "warning" | "critical" | (string & {}) | undefined;
    size?: "xs" | "sm" | "md" | undefined;
    selected?: boolean | undefined;
    disabled?: boolean | undefined;
    removable?: boolean | undefined;
    href?: string | undefined;
    icon?: Component<ManaIconProps> | undefined;
    onchange?: ((selected: boolean) => void) | undefined;
    onselect?: (() => void) | undefined;
    onremove?: (() => void) | undefined;
  }

  let {
    label,
    variant = "default",
    size = "md",
    selected = $bindable(false),
    disabled = false,
    removable = false,
    href,
    icon: Icon,
    class: className,
    onchange,
    onselect,
    onremove,
    ...rest
  }: Props = $props();

  const { i18n } = $derived(getManaContext());

  function select() {
    if (disabled) return;
    if (onselect) onselect();
    else {
      selected = !selected;
      onchange?.(selected);
    }
  }

  function onkeydown(e: KeyboardEvent) {
    if (disabled) return;
    if (e.key === "Enter" || e.key === " ") {
      if (!href) {
        e.preventDefault();
        select();
      }
    } else if ((e.key === "Backspace" || e.key === "Delete") && removable) {
      e.preventDefault();
      onremove?.();
    }
  }
</script>

{#snippet inner()}
  {#if Icon}<span aria-hidden="true"><Icon size="xxs" color="currentColor" /></span>{/if}
  <Text tag="span" variant={size === "xs" ? "body-xs/medium" : "body-sm/medium"} color="currentColor">{label}</Text>
  {#if removable && !disabled}
    <button
      type="button"
      class="mana-tag-remove"
      aria-label="{i18n.PRESS_DELETE_TO_REMOVE_TAG}: {label}"
      onclick={(e) => {
        e.stopPropagation();
        onremove?.();
      }}
    >
      <XSmallIcon size="xxs" />
    </button>
  {/if}
{/snippet}

{#if href}
  <a
    {href}
    data-mana-component="tag"
    data-size={size}
    data-variant={variant}
    data-selected={selected ? "true" : undefined}
    data-disabled={disabled ? "true" : undefined}
    aria-disabled={disabled || undefined}
    tabindex={disabled ? -1 : 0}
    class={cx(className)}
    onclick={select}
    {onkeydown}
    {...rest}
  >
    {@render inner()}
  </a>
{:else}
  <span
    data-mana-component="tag"
    data-size={size}
    data-variant={variant}
    data-selected={selected ? "true" : undefined}
    data-disabled={disabled ? "true" : undefined}
    role="option"
    aria-selected={selected}
    aria-disabled={disabled || undefined}
    tabindex={disabled ? -1 : 0}
    class={cx(className)}
    onclick={select}
    {onkeydown}
    {...rest}
  >
    {@render inner()}
  </span>
{/if}
