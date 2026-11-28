<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { getManaContext } from "../context.js";
  import { XSmallIcon } from "../icons/generated.js";

  interface Props extends HTMLButtonAttributes {
    size?: "xs" | "sm" | "md" | undefined;
  }

  const { i18n } = $derived(getManaContext());

  let {
    size = "sm",
    type = "button",
    "aria-label": ariaLabel,
    class: className = "",
    ...rest
  }: Props = $props();
</script>

<button
  {type}
  data-mana-component="button"
  data-variant="icon-only"
  data-size={size}
  aria-label={ariaLabel ?? i18n.CLOSE_BUTTON_LABEL}
  class={cx(className)}
  {...rest}
>
  <span class="mana-button-children-wrapper">
    <span class="mana-button-children">
      <span aria-hidden="true"><XSmallIcon size="sm" /></span>
    </span>
  </span>
</button>
