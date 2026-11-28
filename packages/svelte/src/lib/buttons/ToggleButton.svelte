<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLButtonAttributes, "onchange" | "children"> {
    pressed?: boolean | undefined;
    size?: "xs" | "sm" | "md" | undefined;
    text?: string | undefined;
    onchange?: ((pressed: boolean) => void ) | undefined;
    children?: Snippet | undefined;
  }

  let {
    pressed = $bindable(false),
    size = "md",
    text,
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
  data-mana-component="toggle-button"
  data-size={size}
  aria-pressed={pressed ? "true" : "false"}
  class={cx(className)}
  onclick={handleClick}
  {...rest}
>
  <span class="mana-button-children-wrapper">
    <span class="mana-button-children">
      {#if children}{@render children()}{:else}{text}{/if}
    </span>
  </span>
</button>
