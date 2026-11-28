<script module lang="ts">
  export interface TableColumnDef {
    key: string;
    label: string;
    sortable?: boolean | undefined;
  }
</script>

<script lang="ts" generics="T extends Record<string, unknown>">
  /**
   * Port of React `Table`. Use it composably (`TableHeader` / `TableBody` / `TableRow` / `TableColumn` / `TableCell`
   * as children) or pass `columns` + `rows` for the data-driven form.
   */
  import type { Snippet } from "svelte";
  import { setContext } from "svelte";
  import type { HTMLTableAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import TableBody from "./TableBody.svelte";
  import TableCell from "./TableCell.svelte";
  import TableColumn from "./TableColumn.svelte";
  import TableHeader from "./TableHeader.svelte";
  import TableRow from "./TableRow.svelte";
  import { TABLE_SORT_CONTEXT, type SortDescriptor } from "./tableContext.js";

  interface Props extends Omit<HTMLTableAttributes, "children"> {
    sortDescriptor?: SortDescriptor | null | undefined;
    onSortChange?: ((d: SortDescriptor) => void) | undefined;
    stickyHeader?: boolean | undefined;
    containerClass?: string | undefined;
    /** Data-driven form. */
    columns?: readonly TableColumnDef[] | undefined;
    rows?: readonly T[] | undefined;
    onrowselect?: ((row: T, index: number) => void) | undefined;
    onsort?: ((key: string, direction: "asc" | "desc") => void) | undefined;
    cell?: Snippet<[T, TableColumnDef]> | undefined;
    children?: Snippet | undefined;
  }

  let {
    sortDescriptor,
    onSortChange,
    stickyHeader = false,
    containerClass,
    columns,
    rows,
    onrowselect,
    onsort,
    cell,
    class: className,
    children,
    ...rest
  }: Props = $props();

  // Data-driven form keeps its own sort state unless the caller controls it.
  let internalSort = $state<SortDescriptor | null>(null);
  const dataMode = $derived(columns != null && rows != null);
  const activeSort = $derived(sortDescriptor ?? (dataMode ? internalSort : null));

  function changeSort(d: SortDescriptor) {
    if (sortDescriptor === undefined) internalSort = d;
    onSortChange?.(d);
    onsort?.(d.column, d.direction === "ascending" ? "asc" : "desc");
  }

  setContext(TABLE_SORT_CONTEXT, {
    get sortDescriptor() {
      return activeSort;
    },
    get onSortChange() {
      return onSortChange || dataMode ? changeSort : null;
    },
  });

  const sortedRows = $derived.by(() => {
    const copy = [...(rows ?? [])];
    const s = activeSort;
    if (!s) return copy;
    const mult = s.direction === "ascending" ? 1 : -1;
    copy.sort((a, b) => String(a[s.column] ?? "").localeCompare(String(b[s.column] ?? ""), undefined, { numeric: true }) * mult);
    return copy;
  });
</script>

<div class={cx("mana-table-container", containerClass)} data-sticky-header={stickyHeader ? "" : undefined}>
  <table {...rest} class={cx("mana-table", className)}>
    {#if dataMode && columns}
      <TableHeader>
        <TableRow>
          {#each columns as col (col.key)}
            <TableColumn sortKey={col.sortable ? col.key : undefined}>{col.label}</TableColumn>
          {/each}
        </TableRow>
      </TableHeader>
      <TableBody>
        {#each sortedRows as row, idx (idx)}
          <TableRow onclick={onrowselect ? () => onrowselect(row, idx) : undefined}>
            {#each columns as col (col.key)}
              <TableCell>{#if cell}{@render cell(row, col)}{:else}{String(row[col.key] ?? "")}{/if}</TableCell>
            {/each}
          </TableRow>
        {/each}
      </TableBody>
    {:else}
      {@render children?.()}
    {/if}
  </table>
</div>
