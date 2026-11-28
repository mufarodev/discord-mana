<script module lang="ts">
  export interface TableColumnDef {
    key: string;
    label: string;
    sortable?: boolean | undefined;
  }
</script>

<script lang="ts" generics="T extends Record<string, unknown>">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLDivElement> {
    columns: readonly TableColumnDef[];
    rows: readonly T[];
    stickyHeader?: boolean | undefined;
    onrowselect?: ((row: T, index: number) => void ) | undefined;
    onsort?: ((key: string, direction: "asc" | "desc") => void ) | undefined;
    cell?: Snippet<[T, TableColumnDef]> | undefined;
  }

  let {
    columns,
    rows,
    stickyHeader = false,
    class: className = "",
    onrowselect,
    onsort,
    cell,
    ...rest
  }: Props = $props();

  let sortKey = $state<string | null>(null);
  let sortDir = $state<"asc" | "desc">("asc");

  function toggleSort(key: string) {
    if (sortKey === key) {
      sortDir = sortDir === "asc" ? "desc" : "asc";
    } else {
      sortKey = key;
      sortDir = "asc";
    }
    onsort?.(sortKey, sortDir);
  }

  let sortedRows = $derived.by(() => {
    const copy = [...rows];
    if (!sortKey) return copy;
    const k = sortKey;
    const mult = sortDir === "asc" ? 1 : -1;
    copy.sort((a, b) =>
      String(a[k] ?? "").localeCompare(String(b[k] ?? ""), undefined, { numeric: true }) * mult,
    );
    return copy;
  });
</script>

<div
  class={cx("mana-table-container", className)}
  data-sticky-header={stickyHeader ? "" : undefined}
  {...rest}
>
  <table class="mana-table">
    <thead class="mana-table-header">
      <tr class="mana-table-row">
        {#each columns as col (col.key)}
          {@const isSorted = sortKey === col.key}
          <th class="mana-table-column" data-sorted={isSorted ? sortDir : undefined}>
            {#if col.sortable}
              <button type="button" class="mana-table-sort-button" onclick={() => toggleSort(col.key)}>
                <span class="mana-table-column-label">{col.label}</span>
                {#if isSorted}
                  <span class="mana-table-sort-icon">{sortDir === "asc" ? "▲" : "▼"}</span>
                {/if}
              </button>
            {:else}
              <span class="mana-table-column-label">{col.label}</span>
            {/if}
          </th>
        {/each}
      </tr>
    </thead>
    <tbody class="mana-table-body">
      {#each sortedRows as row, idx (idx)}
        <tr
          class="mana-table-row"
          data-interactive={onrowselect ? "" : undefined}
          onclick={() => onrowselect?.(row, idx)}
        >
          {#each columns as col (col.key)}
            <td class="mana-table-cell mana-text-body-sm-normal">
              {#if cell}{@render cell(row, col)}{:else}{String(row[col.key] ?? "")}{/if}
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>
