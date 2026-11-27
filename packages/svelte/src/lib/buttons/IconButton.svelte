<script lang="ts">
  import type { Component, Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { ManaIconProps } from "../icons/makeIcon.js";

  interface Props extends HTMLButtonAttributes {
    variant?: "icon-only" | "primary" | "secondary" | "critical-primary" | "critical-secondary" | "overlay-primary" | "overlay-secondary" | "input-accessory";
    size?: "xs" | "sm" | "md";
    icon?: Component<ManaIconProps>;
    children?: Snippet;
  }

  let {
    variant = "icon-only",
    size = "sm",
    icon: Icon,
    type = "button",
    class: className = "",
    children,
    ...rest
  }: Props = $props();
</script>

<button
  {type}
  data-mana-component="button"
  data-variant={variant}
  data-size={size}
  class={cx(className)}
  {...rest}
>
  <span class="mana-button-children-wrapper">
    <span class="mana-button-children">
      {#if Icon}<Icon size={size === "xs" ? "xs" : "sm"} />{:else}{@render children?.()}{/if}
    </span>
  </span>
</button>
