<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx, type ToastVariant } from "@mana/core";
  import { CircleCheckIcon, CircleErrorIcon } from "../icons/generated.js";

  interface Props extends HTMLAttributes<HTMLDivElement> {
    text: string;
    variant?: ToastVariant | undefined;
  }

  let {
    text,
    variant = "default",
    class: className = "",
    ...rest
  }: Props = $props();
</script>

<div
  class={cx("mana-toast", className)}
  data-variant={variant}
  role={variant === "critical" ? "alert" : "status"}
  {...rest}
>
  <div class="mana-toast-baselayer" aria-hidden="true"></div>
  <div class="mana-toast-content">
    {#if variant === "success"}
      <CircleCheckIcon size="sm" />
    {:else if variant === "critical"}
      <CircleErrorIcon size="sm" />
    {/if}
    <span class="mana-text-body-sm-medium">{text}</span>
  </div>
</div>
