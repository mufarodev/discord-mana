<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    tag?: string | undefined;
    disabled?: boolean | undefined;
    children?: Snippet | undefined;
  }

  let {
    tag = "div",
    disabled = false,
    role = "button",
    tabindex = 0,
    class: className = "",
    onclick,
    onkeydown,
    children,
    ...rest
  }: Props = $props();

  function handleKeyDown(e: KeyboardEvent & { currentTarget: EventTarget & HTMLElement }) {
    onkeydown?.(e);
    if (disabled || e.defaultPrevented) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.currentTarget.click();
    }
  }
</script>

<svelte:element
  this={tag}
  {role}
  tabindex={disabled ? -1 : tabindex}
  aria-disabled={disabled ? "true" : undefined}
  class={cx("mana-clickable", className)}
  onclick={disabled ? undefined : onclick}
  onkeydown={handleKeyDown}
  {...rest}
>
  {@render children?.()}
</svelte:element>
