<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLTableRowElement> {
    selected?: boolean | undefined;
  }

  let { selected = false, class: className, onclick, children, ...rest }: Props = $props();
</script>

<tr
  {...rest}
  {onclick}
  class={cx("mana-table-row", className)}
  aria-selected={selected || undefined}
  data-selected={selected ? "" : undefined}
  data-interactive={onclick != null ? "" : undefined}
>{@render children?.()}</tr>
