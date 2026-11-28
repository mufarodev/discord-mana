<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    orientation?: "vertical" | "horizontal" | undefined;
    variant?: "thin" | "auto" | "none" | undefined;
    fade?: boolean | undefined;
    /** Bindable reference to the scroll container element. */
    el?: HTMLDivElement | null | undefined;
    children?: Snippet | undefined;
  }

  let {
    orientation = "vertical",
    variant = "thin",
    fade = false,
    el = $bindable(null),
    class: className = "",
    children,
    ...rest
  }: Props = $props();
</script>

<div
  bind:this={el}
  class={cx("mana-scroller", className)}
  data-orientation={orientation}
  data-variant={variant}
  data-fade={fade ? "" : undefined}
  {...rest}
>
  {@render children?.()}
</div>
