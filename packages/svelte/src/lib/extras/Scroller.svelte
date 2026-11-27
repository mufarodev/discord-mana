<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLDivElement> {
    orientation?: "vertical" | "horizontal";
    variant?: "thin" | "auto" | "none";
    fade?: boolean;
    children?: Snippet;
  }

  let {
    orientation = "vertical",
    variant = "thin",
    fade = false,
    class: className = "",
    children,
    ...rest
  }: Props = $props();
</script>

<div
  class={cx("mana-scroller", className)}
  data-orientation={orientation}
  data-variant={variant}
  data-fade={fade ? "" : undefined}
  {...rest}
>
  {@render children?.()}
</div>
