<script lang="ts">
  /** Port of React `ClickableContainer`: a container whose whole area is one focusable click target. */
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import Clickable from "./Clickable.svelte";

  interface Props extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    tag?: string | undefined;
    children?: Snippet | undefined;
  }

  let { tag = "div", class: className, onclick, children, ...rest }: Props = $props();
</script>

<svelte:element this={tag} class={cx("mana-clickable-container", className)} {...rest}>
  <Clickable
    class="mana-clickable-focus-target"
    onclick={(e) => {
      e.stopPropagation();
      onclick?.(e);
    }}
  />
  {@render children?.()}
</svelte:element>
