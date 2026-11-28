<script lang="ts">
  import { cx } from "@mana/core";
  import Button from "../buttons/Button.svelte";

  interface Props {
    title: string;
    body?: string | undefined;
    placement?: "top" | "bottom" | "none" | undefined;
    variant?: "default" | "brand" | undefined;
    primaryLabel?: string | undefined;
    secondaryLabel?: string | undefined;
    onprimary?: (() => void ) | undefined;
    onsecondary?: (() => void ) | undefined;
    ondismiss?: (() => void ) | undefined;
    class?: string | undefined;
  }

  let {
    title,
    body,
    placement = "bottom",
    variant = "default",
    primaryLabel,
    secondaryLabel,
    onprimary,
    onsecondary,
    ondismiss,
    class: className = "",
  }: Props = $props();
</script>

<div
  data-mana-component="coachmark"
  data-placement={placement !== "none" ? placement : undefined}
  data-variant={variant !== "default" ? variant : undefined}
  role="status"
  class={cx(className)}
>
  {#if placement !== "none"}
    <span class="mana-coachmark-caret" aria-hidden="true"></span>
  {/if}
  <div class="mana-coachmark-header">
    <h3 class="mana-coachmark-title">{title}</h3>
    {#if ondismiss}
      <button
        type="button"
        class="mana-nav-header-action"
        style="width:28px;height:28px;min-width:28px;padding:0;color:inherit;"
        aria-label="Dismiss"
        onclick={ondismiss}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path fill="currentColor" d="M17.3 18.7a1 1 0 0 0 1.4-1.4L13.42 12l5.3-5.3a1 1 0 0 0-1.42-1.4L12 10.58l-5.3-5.3a1 1 0 0 0-1.4 1.42L10.58 12l-5.3 5.3a1 1 0 1 0 1.42 1.4L12 13.42l5.3 5.3Z" />
        </svg>
      </button>
    {/if}
  </div>
  {#if body}<p class="mana-coachmark-body">{body}</p>{/if}
  {#if primaryLabel || secondaryLabel}
    <div class="mana-coachmark-actions">
      {#if secondaryLabel}
        <Button
          size="sm"
          variant={variant === "brand" ? "overlay-secondary" : "secondary"}
          text={secondaryLabel}
          onclick={onsecondary}
        />
      {/if}
      {#if primaryLabel}
        <Button
          size="sm"
          variant={variant === "brand" ? "overlay-primary" : "primary"}
          text={primaryLabel}
          onclick={onprimary}
        />
      {/if}
    </div>
  {/if}
</div>
