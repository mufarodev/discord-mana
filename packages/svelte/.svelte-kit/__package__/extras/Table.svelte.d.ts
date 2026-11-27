export interface TableColumnDef {
    key: string;
    label: string;
    sortable?: boolean;
}
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
declare function $$render<T extends Record<string, unknown>>(): {
    props: HTMLAttributes<HTMLDivElement> & {
        columns: readonly TableColumnDef[];
        rows: readonly T[];
        stickyHeader?: boolean;
        onrowselect?: (row: T, index: number) => void;
        onsort?: (key: string, direction: "asc" | "desc") => void;
        cell?: Snippet<[T, TableColumnDef]>;
    };
    exports: {};
    bindings: "";
    slots: {};
    events: {};
};
declare class __sveltets_Render<T extends Record<string, unknown>> {
    props(): ReturnType<typeof $$render<T>>['props'];
    events(): ReturnType<typeof $$render<T>>['events'];
    slots(): ReturnType<typeof $$render<T>>['slots'];
    bindings(): "";
    exports(): {};
}
interface $$IsomorphicComponent {
    new <T extends Record<string, unknown>>(options: import('svelte').ComponentConstructorOptions<ReturnType<__sveltets_Render<T>['props']>>): import('svelte').SvelteComponent<ReturnType<__sveltets_Render<T>['props']>, ReturnType<__sveltets_Render<T>['events']>, ReturnType<__sveltets_Render<T>['slots']>> & {
        $$bindings?: ReturnType<__sveltets_Render<T>['bindings']>;
    } & ReturnType<__sveltets_Render<T>['exports']>;
    <T extends Record<string, unknown>>(internal: unknown, props: ReturnType<__sveltets_Render<T>['props']> & {}): ReturnType<__sveltets_Render<T>['exports']>;
    z_$$bindings?: ReturnType<__sveltets_Render<any>['bindings']>;
}
declare const Table: $$IsomorphicComponent;
type Table<T extends Record<string, unknown>> = InstanceType<typeof Table<T>>;
export default Table;
