<script lang="ts">
  import type { HTMLTdAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  let { class: className, children, ...rest }: HTMLTdAttributes = $props();
</script>

<td {...rest} class={cx("mana-table-cell", className)}>{@render children?.()}</td>
