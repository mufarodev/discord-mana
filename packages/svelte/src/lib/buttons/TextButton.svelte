<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { variantToSlug, type TextVariant } from "@mana/tokens";

  interface Props extends Omit<HTMLButtonAttributes, "children"> {
    variant?: "primary" | "secondary" | "critical" | "always-white" | (string & {}) | undefined;
    textVariant?: TextVariant | undefined;
    text?: string | undefined;
    children?: Snippet | undefined;
  }

  let {
    variant = "primary",
    textVariant = "body-md/medium",
    text,
    type = "button",
    class: className = "",
    children,
    ...rest
  }: Props = $props();
</script>

<button
  {type}
  data-mana-component="text-button"
  data-variant={variant}
  data-text-variant={textVariant}
  class={cx(`mana-text-${variantToSlug(textVariant)}`, className)}
  {...rest}
>
  {#if children}{@render children()}{:else}{text}{/if}
</button>
