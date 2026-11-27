<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  let { class: className = "", ...rest }: HTMLAttributes<HTMLDivElement> = $props();
</script>

<div
  data-mana-component="toolbar-separator"
  role="separator"
  aria-orientation="vertical"
  class={cx(className)}
  {...rest}
></div>
