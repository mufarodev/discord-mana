import { getContext } from "svelte";

export interface SortDescriptor {
  column: string;
  direction: "ascending" | "descending";
}

export interface TableSortContextValue {
  readonly sortDescriptor: SortDescriptor | null;
  readonly onSortChange: ((d: SortDescriptor) => void) | null;
}

export const TABLE_SORT_CONTEXT = Symbol("mana-table-sort");

export function getTableSortContext(): TableSortContextValue {
  return getContext<TableSortContextValue | undefined>(TABLE_SORT_CONTEXT) ?? { sortDescriptor: null, onSortChange: null };
}
