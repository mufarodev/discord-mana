<script lang="ts">
  /** Port of React `GlobalBanner`. */
  import type { ComponentProps, Snippet } from "svelte";
  import { cx } from "@mana/core";
  import Button from "../buttons/Button.svelte";
  import CloseButton from "../buttons/CloseButton.svelte";
  import Text from "../primitives/Text.svelte";

  type Action = ComponentProps<typeof Button>;

  interface Props {
    variant?: "status" | "promotion" | undefined;
    type?: "info" | "warning" | "critical" | "connected" | "expressive" | "nitro" | "positive" | "brand" | undefined;
    role?: "alert" | "status" | "none" | undefined;
    title?: string | undefined;
    message?: string | undefined;
    countdown?: Snippet | undefined;
    primaryAction?: Action | undefined;
    secondaryAction?: Action | undefined;
    /** Shows the close button; call `ondismiss` when clicked. */
    dismissible?: boolean | undefined;
    ondismiss?: (() => void) | undefined;
    /** Shorthand for `primaryAction={{ text: actionText, onclick: onaction }}`. */
    actionText?: string | undefined;
    onaction?: (() => void) | undefined;
    class?: string | undefined;
    children?: Snippet | undefined;
  }

  let {
    variant = "status",
    type = "info",
    role = "status",
    title,
    message,
    countdown,
    primaryAction,
    secondaryAction,
    dismissible = false,
    ondismiss,
    actionText,
    onaction,
    class: className,
    children,
  }: Props = $props();

  const primary = $derived(primaryAction ?? (actionText ? ({ text: actionText, onclick: onaction } as Action) : undefined));
  const showDismiss = $derived(dismissible || Boolean(ondismiss));
</script>

<div
  data-mana-component="global-banner"
  data-variant={variant}
  data-type={type}
  role={role === "none" ? undefined : role}
  class={cx(className)}
>
  <div class="mana-global-banner-content">
    <div class="mana-global-banner-copy">
      {#if countdown}{@render countdown()}{/if}
      {#if title}
        <Text tag="span" variant="body-sm/semibold" color="currentColor">{title}</Text>
      {/if}
      <Text tag="span" variant="body-sm/normal" color="currentColor">
        {#if children}{@render children()}{:else}{message}{/if}
      </Text>
    </div>
    {#if secondaryAction || primary}
      <div class="mana-global-banner-actions">
        {#if secondaryAction}<Button size="xs" variant="overlay-secondary" {...secondaryAction} />{/if}
        {#if primary}<Button size="xs" variant="overlay-primary" {...primary} />{/if}
      </div>
    {/if}
  </div>
  {#if showDismiss}
    <div class="mana-global-banner-dismiss">
      <CloseButton onclick={ondismiss} />
    </div>
  {/if}
</div>
