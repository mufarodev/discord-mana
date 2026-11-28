<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { XSmallIcon } from "../icons/generated.js";

  interface Props extends HTMLButtonAttributes {
    size?: "xs" | "sm" | "md" | undefined;
  }

  let {
    size = "sm",
    type = "button",
    "aria-label": ariaLabel = "Close",
    class: className = "",
    ...rest
  }: Props = $props();
</script>

<button
  {type}
  data-mana-component="button"
  data-variant="icon-only"
  data-size={size}
  aria-label={ariaLabel}
  class={cx(className)}
  {...rest}
>
  <span class="mana-button-children-wrapper">
    <span class="mana-button-children">
      <XSmallIcon size={size === "xs" ? "xs" : size === "md" ? "md" : "sm"} />
    </span>
  </span>
</button>
