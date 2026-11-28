<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLButtonAttributes {
    label?: string | undefined;
    collapsed?: boolean | undefined;
    variant?: "primary" | "secondary" | "critical" | undefined;
    size?: "sm" | "md" | undefined;
    position?: "inline" | "bottom-right" | "bottom-center" | undefined;
    icon?: Snippet | undefined;
  }

  let {
    label,
    collapsed = false,
    variant = "primary",
    size = "md",
    position = "inline",
    icon,
    class: className = "",
    "aria-label": ariaLabel,
    ...rest
  }: Props = $props();

  let isCollapsed = $derived(collapsed || !label);
</script>

<button
  type="button"
  data-mana-component="floating-action-button"
  data-variant={variant}
  data-size={size}
  data-position={position}
  data-collapsed={isCollapsed ? "true" : undefined}
  aria-label={ariaLabel ?? label ?? "Action"}
  class={cx(className)}
  {...rest}
>
  {#if icon}
    {@render icon()}
  {:else}
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path fill="currentColor" d="M13 6a1 1 0 1 0-2 0v5H6a1 1 0 1 0 0 2h5v5a1 1 0 1 0 2 0v-5h5a1 1 0 1 0 0-2h-5V6Z" />
    </svg>
  {/if}
  {#if label}
    <span class="mana-fab-label">{label}</span>
  {/if}
</button>
