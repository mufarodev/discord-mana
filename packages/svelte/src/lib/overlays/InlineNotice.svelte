<script lang="ts">
  /** Port of React `InlineNotice`. */
  import type { ComponentProps, Snippet } from "svelte";
  import { cx } from "@mana/core";
  import Button from "../buttons/Button.svelte";
  import CloseButton from "../buttons/CloseButton.svelte";
  import { CircleCheckIcon, CircleErrorIcon, CircleInformationIcon, CircleXIcon } from "../icons/generated.js";
  import Text from "../primitives/Text.svelte";

  interface Props {
    type?: "info" | "success" | "warning" | "critical" | "positive" | undefined;
    title?: string | undefined;
    message?: string | undefined;
    role?: "alert" | "status" | "none" | undefined;
    /** Shows the close button; call `ondismiss` when clicked. */
    dismissible?: boolean | undefined;
    ondismiss?: (() => void) | undefined;
    action?: ComponentProps<typeof Button> | undefined;
    class?: string | undefined;
    children?: Snippet | undefined;
  }

  let {
    type = "info",
    title,
    message = "",
    role,
    dismissible = false,
    ondismiss,
    action,
    class: className,
    children,
  }: Props = $props();

  const resolvedType = $derived(type === "positive" ? "success" : type);
  const resolvedRole = $derived(role ?? (resolvedType === "critical" ? "alert" : "status"));
  const showDismiss = $derived(dismissible || Boolean(ondismiss));
</script>

<div class={cx("mana-inline-notice", className)} data-type={resolvedType} role={resolvedRole === "none" ? undefined : resolvedRole}>
  <div class="mana-inline-notice-main">
    <span class="mana-inline-notice-icon" aria-hidden="true">
      {#if resolvedType === "success"}
        <CircleCheckIcon size="sm" />
      {:else if resolvedType === "warning"}
        <CircleErrorIcon size="sm" />
      {:else if resolvedType === "critical"}
        <CircleXIcon size="sm" />
      {:else}
        <CircleInformationIcon size="sm" />
      {/if}
    </span>
    <div class="mana-inline-notice-copy">
      {#if title}<Text variant="body-sm/semibold" color="text-strong">{title}</Text>{/if}
      <Text variant="body-sm/normal" color="text-default">
        {#if children}{@render children()}{:else}{message}{/if}
      </Text>
    </div>
  </div>
  {#if action || showDismiss}
    <div style="display: inline-flex; align-items: center; gap: 8px; flex-shrink: 0;">
      {#if action}<Button size="xs" variant="secondary" {...action} />{/if}
      {#if showDismiss}<CloseButton onclick={ondismiss} />{/if}
    </div>
  {/if}
</div>
