<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    orientation?: "vertical" | "horizontal" | undefined;
    variant?: "thin" | "auto" | "none" | undefined;
    fade?: boolean | undefined;
    children?: Snippet | undefined;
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
