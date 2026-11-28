<script lang="ts">
  import type { Snippet } from "svelte";
  import { untrack } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { ChevronSmallDownIcon } from "../icons/generated.js";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange" | "title" | "children"> {
    open?: boolean | undefined;
    title?: string | undefined;
    subtitle?: string | undefined;
    disabled?: boolean | undefined;
    variant?: "default" | "card" | "flush" | undefined;
    onchange?: ((open: boolean) => void ) | undefined;
    trigger?: (Snippet<[{ open: boolean; toggle: () => void; disabled: boolean }]>) | undefined;
    trailing?: Snippet | undefined;
    children?: Snippet | undefined;
  }

  let {
    open = $bindable(false),
    title,
    subtitle,
    disabled = false,
    variant = "default",
    class: className = "",
    onchange,
    trigger,
    trailing,
    children,
    ...rest
  }: Props = $props();

  const contentId = `mana-collapsible-${Math.random().toString(36).slice(2, 9)}`;

  // Keep the body mounted while the grid-rows transition plays out so closing animates instead of snapping.
  let bodyMounted = $state(untrack(() => open));
  $effect(() => {
    if (open) {
      bodyMounted = true;
      return;
    }
    const timer = setTimeout(() => (bodyMounted = false), 200);
    return () => clearTimeout(timer);
  });

  function toggle() {
    if (disabled) return;
    open = !open;
    onchange?.(open);
  }
</script>

<div
  data-mana-component="collapsible"
  data-variant={variant}
  data-open={open ? "true" : "false"}
  data-disabled={disabled ? "true" : undefined}
  class={cx(className)}
  {...rest}
>
  {#if trigger}
    {@render trigger({ open, toggle, disabled })}
  {:else}
    <button
      type="button"
      class="mana-collapsible-trigger"
      aria-expanded={open ? "true" : "false"}
      aria-controls={contentId}
      {disabled}
      onclick={toggle}
    >
      <span class="mana-collapsible-header">
        {#if title}
          <span class="mana-collapsible-title mana-text-body-md-semibold">{title}</span>
        {/if}
        {#if subtitle}
          <span class="mana-collapsible-subtitle mana-text-body-xs-normal">{subtitle}</span>
        {/if}
      </span>
      <span class="mana-collapsible-trailing">
        {#if trailing}
          {@render trailing()}
        {/if}
        <span class="mana-collapsible-chevron" aria-hidden="true">
          <ChevronSmallDownIcon size="sm" />
        </span>
      </span>
    </button>
  {/if}

  <div
    id={contentId}
    class="mana-collapsible-content"
    aria-hidden={open ? undefined : "true"}
  >
    <div class="mana-collapsible-inner">
      {#if open || bodyMounted}
        <div class="mana-collapsible-body">
          {@render children?.()}
        </div>
      {/if}
    </div>
  </div>
</div>
