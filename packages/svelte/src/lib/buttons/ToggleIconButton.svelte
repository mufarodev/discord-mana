<script lang="ts">
  import type { Component, Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { ManaIconProps } from "../icons/makeIcon.js";

  interface Props extends Omit<HTMLButtonAttributes, "onchange"> {
    pressed?: boolean;
    variant?: "primary" | "secondary" | "overlay" | (string & {});
    size?: "xs" | "sm" | "md";
    icon?: Component<ManaIconProps>;
    onchange?: (pressed: boolean) => void;
    children?: Snippet;
  }

  let {
    pressed = $bindable(false),
    variant = "secondary",
    size = "md",
    icon: Icon,
    type = "button",
    disabled = false,
    class: className = "",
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
  data-mana-component="toggle-icon-button"
  data-variant={variant}
  data-size={size}
  aria-pressed={pressed ? "true" : "false"}
  class={cx(className)}
  onclick={handleClick}
  {...rest}
>
  {#if Icon}<Icon size={size === "xs" ? "xs" : "sm"} />{:else}{@render children?.()}{/if}
</button>
