<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";

  interface Props {
    backgroundColor?: string | undefined;
    color?: string | undefined;
    class?: string | undefined;
    children?: Snippet | undefined;
  }

  let { backgroundColor, color, class: className, children }: Props = $props();
</script>

<div
  class={cx("mana-setting-icon-tile", className)}
  style:background-color={backgroundColor}
  style:color
  aria-hidden="true"
>
  {@render children?.()}
</div>
