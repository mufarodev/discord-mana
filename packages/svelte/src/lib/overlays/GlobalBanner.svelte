<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import Button from "../buttons/Button.svelte";
  import CloseButton from "../buttons/CloseButton.svelte";

  interface Props extends HTMLAttributes<HTMLDivElement> {
    message: string;
    type?: "info" | "warning" | "critical" | "positive" | "brand" | (string & {}) | undefined;
    dismissible?: boolean | undefined;
    actionText?: string | undefined;
    onaction?: (() => void ) | undefined;
    ondismiss?: (() => void ) | undefined;
  }

  let {
    message,
    type = "info",
    dismissible = false,
    actionText,
    class: className = "",
    onaction,
    ondismiss,
    ...rest
  }: Props = $props();
</script>

<div
  data-mana-component="global-banner"
  data-type={type}
  role="status"
  class={cx(className)}
  {...rest}
>
  <div class="mana-global-banner-content">
    <div class="mana-global-banner-copy">
      <span class="mana-text-body-sm-medium">{message}</span>
    </div>
    {#if actionText}
      <div class="mana-global-banner-actions">
        <Button variant="overlay-secondary" size="xs" text={actionText} onclick={onaction} />
      </div>
    {/if}
  </div>
  {#if dismissible}
    <div class="mana-global-banner-dismiss">
      <CloseButton size="xs" onclick={ondismiss} />
    </div>
  {/if}
</div>
