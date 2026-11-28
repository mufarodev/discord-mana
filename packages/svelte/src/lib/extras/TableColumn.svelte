<script lang="ts">
  import type { HTMLThAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { ChevronSmallDownIcon, ChevronSmallUpIcon } from "../icons/generated.js";
  import { getTableSortContext } from "./tableContext.js";

  interface Props extends HTMLThAttributes {
    sortKey?: string | undefined;
  }

  let { sortKey, class: className, children, ...rest }: Props = $props();

  const sort = getTableSortContext();
  const sortable = $derived(sortKey != null && sort.onSortChange != null);
  const sorted = $derived(sortable && sort.sortDescriptor?.column === sortKey);
  const direction = $derived(sorted ? sort.sortDescriptor!.direction : undefined);
</script>

<th
  {...rest}
  scope="col"
  class={cx("mana-table-column", className)}
  aria-sort={sortable ? (direction ?? "none") : undefined}
  data-sortable={sortable ? "" : undefined}
  data-sorted={sorted ? "" : undefined}
>
  {#if sortable}
    <button
      type="button"
      class="mana-table-sort-button"
      onclick={() => sort.onSortChange!({ column: sortKey!, direction: direction === "ascending" ? "descending" : "ascending" })}
    >
      <span class="mana-table-column-label">{@render children?.()}</span>
      {#if direction === "ascending"}<ChevronSmallUpIcon size="xxs" class="mana-table-sort-icon" />{/if}
      {#if direction === "descending"}<ChevronSmallDownIcon size="xxs" class="mana-table-sort-icon" />{/if}
    </button>
  {:else}
    <span class="mana-table-column-label">{@render children?.()}</span>
  {/if}
</th>
