<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import CloseButton from "../buttons/CloseButton.svelte";
  import {
    CircleCheckIcon,
    CircleErrorIcon,
    CircleInformationIcon,
    WarningIcon,
  } from "../icons/generated.js";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    type?: "info" | "warning" | "critical" | "success" | "positive" | undefined;
    title?: string | undefined;
    message?: string | undefined;
    dismissible?: boolean | undefined;
    ondismiss?: (() => void ) | undefined;
    children?: Snippet | undefined;
  }

  let {
    type = "info",
    title,
    message = "",
    dismissible = false,
    class: className = "",
    ondismiss,
    children,
    ...rest
  }: Props = $props();
</script>

<div
  class={cx("mana-inline-notice", className)}
  data-type={type}
  role={type === "critical" || type === "warning" ? "alert" : "status"}
  {...rest}
>
  <div class="mana-inline-notice-main">
    <span class="mana-inline-notice-icon" aria-hidden="true">
      {#if type === "success" || type === "positive"}
        <CircleCheckIcon size="sm" />
      {:else if type === "warning"}
        <WarningIcon size="sm" />
      {:else if type === "critical"}
        <CircleErrorIcon size="sm" />
      {:else}
        <CircleInformationIcon size="sm" />
      {/if}
    </span>
    <div class="mana-inline-notice-copy">
      {#if title}
        <span class="mana-text-body-sm-semibold mana-heading-default-color">{title}</span>
      {/if}
      {#if children}
        {@render children()}
      {:else if message}
        <span class="mana-text-body-sm-normal">{message}</span>
      {/if}
    </div>
  </div>
  {#if dismissible}
    <CloseButton size="xs" onclick={ondismiss} />
  {/if}
</div>
