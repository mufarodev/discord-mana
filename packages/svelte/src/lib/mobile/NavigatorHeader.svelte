<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";

  interface Props {
    title?: string | undefined;
    subtitle?: string | undefined;
    titleChevron?: boolean | undefined;
    statusDot?: boolean | undefined;
    leadingAction?: "back" | "close" | undefined;
    backBadge?: number | string | undefined;
    align?: "start" | "center" | undefined;
    scrolled?: boolean | undefined;
    bordered?: boolean | undefined;
    translucent?: boolean | undefined;
    backLabel?: string | undefined;
    onback?: (() => void ) | undefined;
    class?: string | undefined;
    avatar?: Snippet | undefined;
    leading?: Snippet | undefined;
    trailing?: Snippet | undefined;
  }

  let {
    title,
    subtitle,
    titleChevron = false,
    statusDot = false,
    leadingAction = "back",
    backBadge,
    align = "start",
    scrolled = false,
    bordered = false,
    translucent = false,
    backLabel,
    onback,
    class: className = "",
    avatar,
    leading,
    trailing,
  }: Props = $props();

  let resolvedLabel = $derived(backLabel ?? (leadingAction === "close" ? "Close" : "Back"));
</script>

<header
  data-mana-component="navigator-header"
  data-align={align}
  data-scrolled={scrolled ? "true" : undefined}
  data-bordered={bordered ? "true" : undefined}
  data-translucent={translucent ? "true" : undefined}
  class={cx(className)}
>
  <div class="mana-nav-header-side">
    {#if onback}
      <button type="button" class="mana-nav-header-action" aria-label={resolvedLabel} onclick={onback}>
        {#if leadingAction === "close"}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path fill="currentColor" d="M17.3 18.7a1 1 0 0 0 1.4-1.4L13.42 12l5.3-5.3a1 1 0 0 0-1.42-1.4L12 10.58l-5.3-5.3a1 1 0 0 0-1.4 1.42L10.58 12l-5.3 5.3a1 1 0 1 0 1.42 1.4L12 13.42l5.3 5.3Z" />
          </svg>
        {:else}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path fill="currentColor" d="M3.3 11.3a1 1 0 0 0 0 1.4l8 8a1 1 0 1 0 1.4-1.4L6.42 13H20a1 1 0 1 0 0-2H6.41l6.3-6.3a1 1 0 0 0-1.42-1.4l-8 8Z" />
          </svg>
        {/if}
        {#if backBadge != null}
          <span class="mana-nav-header-badge">{backBadge}</span>
        {/if}
      </button>
    {/if}
    {@render leading?.()}
  </div>
  <div class="mana-nav-header-center">
    {@render avatar?.()}
    <div class="mana-nav-header-titles">
      {#if title}
        <span class="mana-nav-header-title-row">
          <h1 class="mana-nav-header-title">{title}</h1>
          {#if titleChevron}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path fill="currentColor" d="M9.3 5.3a1 1 0 0 0 0 1.4l5.29 5.3-5.3 5.3a1 1 0 1 0 1.42 1.4l6-6a1 1 0 0 0 0-1.4l-6-6a1 1 0 0 0-1.42 0Z" />
            </svg>
          {/if}
        </span>
      {/if}
      {#if subtitle}
        <span class="mana-nav-header-subtitle">
          {#if statusDot}<span class="mana-nav-header-status-dot" aria-hidden="true"></span>{/if}
          <span>{subtitle}</span>
        </span>
      {/if}
    </div>
  </div>
  <div class="mana-nav-header-side mana-nav-header-side--end">
    {@render trailing?.()}
  </div>
</header>
