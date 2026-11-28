<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    children?: Snippet | undefined;
  }

  let { class: className = "", children, ...rest }: Props = $props();
</script>

<div data-mana-component="toolbar-group" role="group" class={cx(className)} {...rest}>
  {@render children?.()}
</div>
