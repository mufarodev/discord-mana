<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    children?: Snippet | undefined;
  }

  let { children, class: className = "", ...rest }: Props = $props();
</script>

<div data-mana-component="twin-buttons" class={cx(className)} {...rest}>
  {@render children?.()}
</div>
