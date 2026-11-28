<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx, kebabCase } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
    text?: string | undefined;
    variant?: string | undefined;
    children?: Snippet | undefined;
  }

  let {
    text,
    variant = "grayLight",
    class: className = "",
    children,
    ...rest
  }: Props = $props();
</script>

<span
  data-variant={variant}
  data-text-variant="body-xs/semibold"
  class={cx("mana-chip", `mana-chip--${kebabCase(variant)}`, "mana-text-body-xs-semibold", "mana-text-default-color", className)}
  {...rest}
>
  {#if children}{@render children()}{:else}{text}{/if}
</span>
