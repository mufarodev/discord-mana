<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    tag?: string | undefined;
    showOnFocus?: boolean | undefined;
    children?: Snippet | undefined;
  }

  let {
    tag = "span",
    showOnFocus = false,
    class: className = "",
    children,
    ...rest
  }: Props = $props();
</script>

<svelte:element
  this={tag}
  class={cx(showOnFocus ? "mana-hidden-visually--show-on-focus" : "mana-hidden-visually", className)}
  {...rest}
>
  {@render children?.()}
</svelte:element>
