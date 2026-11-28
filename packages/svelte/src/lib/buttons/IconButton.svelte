<script lang="ts">
  import type { Component, Snippet } from "svelte";
  import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { ManaIconProps } from "../icons/makeIcon.js";

  interface Props extends Omit<HTMLButtonAttributes, "type" | "onclick" | "children"> {
    variant?: "icon-only" | "primary" | "secondary" | "critical-primary" | "critical-secondary" | "overlay-primary" | "overlay-secondary" | "input-accessory" | undefined;
    size?: "xs" | "sm" | "md" | undefined;
    type?: HTMLButtonAttributes["type"] | undefined;
    href?: string | undefined;
    target?: HTMLAnchorAttributes["target"] | undefined;
    rel?: HTMLAnchorAttributes["rel"] | undefined;
    download?: HTMLAnchorAttributes["download"] | undefined;
    icon?: Component<ManaIconProps> | undefined;
    onclick?: (((e: MouseEvent) => void) ) | undefined;
    children?: Snippet | undefined;
  }

  let {
    variant = "icon-only",
    size = "sm",
    icon: Icon,
    type = "button",
    href,
    target,
    rel,
    download,
    disabled = false,
    class: className = "",
    onclick,
    children,
    ...rest
  }: Props = $props();
</script>

{#snippet inner()}
  <span class="mana-button-children-wrapper">
    <span class="mana-button-children">
      {#if Icon}<span aria-hidden="true"><Icon size={size === "xs" ? "xxs" : "xs"} color="currentColor" /></span>{:else}{@render children?.()}{/if}
    </span>
  </span>
{/snippet}

{#if href && !disabled}
  <a
    {href}
    {target}
    {rel}
    {download}
    data-mana-component="button"
    data-variant={variant}
    data-size={size}
    class={cx(className)}
    {onclick}
    {...(rest as unknown as HTMLAnchorAttributes)}
  >
    {@render inner()}
  </a>
{:else}
  <button
    {type}
    {disabled}
    data-mana-component="button"
    data-variant={variant}
    data-size={size}
    class={cx(className)}
    {onclick}
    {...rest}
  >
    {@render inner()}
  </button>
{/if}
