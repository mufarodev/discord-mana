<script lang="ts">
  /** Port of React `ToggleButton`. */
  import type { Component, Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { ManaIconProps } from "../icons/makeIcon.js";
  import Text from "../primitives/Text.svelte";

  interface Props extends Omit<HTMLButtonAttributes, "onchange" | "children"> {
    pressed?: boolean | undefined;
    size?: "sm" | "md" | undefined;
    text?: string | undefined;
    icon?: Component<ManaIconProps> | undefined;
    onchange?: ((pressed: boolean) => void) | undefined;
    children?: Snippet | undefined;
  }

  let {
    pressed = $bindable(false),
    size = "md",
    text,
    icon: Icon,
    type = "button",
    disabled = false,
    class: className,
    onclick,
    onchange,
    children,
    ...rest
  }: Props = $props();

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
  data-mana-component="toggle-button"
  data-size={size}
  aria-pressed={pressed}
  class={cx(className)}
  onclick={handleClick}
  {...rest}
>
  <span class="mana-button-children-wrapper">
    <span class="mana-button-children">
      {#if Icon}<Icon size="xs" aria-hidden="true" />{/if}
      <Text tag="span" variant="body-sm/medium" color="currentColor">
        {#if children}{@render children()}{:else}{text}{/if}
      </Text>
    </span>
  </span>
</button>
