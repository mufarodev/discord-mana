<script lang="ts">
  /** Port of React `ToggleIconButton`. */
  import type { Component, Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { ManaIconProps } from "../icons/makeIcon.js";

  interface Props extends Omit<HTMLButtonAttributes, "onchange" | "children"> {
    pressed?: boolean | undefined;
    variant?: "default" | "critical" | "icon-only" | undefined;
    size?: "sm" | "md" | undefined;
    icon?: Component<ManaIconProps> | undefined;
    selectedIcon?: Component<ManaIconProps> | undefined;
    onchange?: ((pressed: boolean) => void) | undefined;
    children?: Snippet | undefined;
  }

  let {
    pressed = $bindable(false),
    variant = "default",
    size = "md",
    icon,
    selectedIcon,
    type = "button",
    disabled = false,
    class: className,
    onclick,
    onchange,
    children,
    ...rest
  }: Props = $props();

  const Icon = $derived(pressed && selectedIcon ? selectedIcon : icon);

  function handleClick(e: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
    if (disabled) return;
    pressed = !pressed;
    onchange?.(pressed);
    onclick?.(e);
  }
</script>

<button
  {type}
  {disabled}
  data-mana-component="toggle-icon-button"
  data-variant={variant}
  data-size={size}
  aria-pressed={pressed}
  class={cx(className)}
  onclick={handleClick}
  {...rest}
>
  <span aria-hidden="true">
    {#if Icon}<Icon size="xs" color="currentColor" />{:else}{@render children?.()}{/if}
  </span>
</button>
