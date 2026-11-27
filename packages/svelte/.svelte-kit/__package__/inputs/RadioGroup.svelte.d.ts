export interface RadioOptionItem<V extends string = string> {
    value: V;
    name: string;
    description?: string;
    disabled?: boolean;
}
import type { HTMLAttributes } from "svelte/elements";
declare function $$render<T extends string = string>(): {
    props: Omit<HTMLAttributes<HTMLDivElement>, "onchange"> & {
        options: readonly RadioOptionItem<T>[];
        value?: T;
        disabled?: boolean;
        onchange?: (value: T) => void;
    };
    exports: {};
    bindings: "value";
    slots: {};
    events: {};
};
declare class __sveltets_Render<T extends string = string> {
    props(): ReturnType<typeof $$render<T>>['props'];
    events(): ReturnType<typeof $$render<T>>['events'];
    slots(): ReturnType<typeof $$render<T>>['slots'];
    bindings(): "value";
    exports(): {};
}
interface $$IsomorphicComponent {
    new <T extends string = string>(options: import('svelte').ComponentConstructorOptions<ReturnType<__sveltets_Render<T>['props']>>): import('svelte').SvelteComponent<ReturnType<__sveltets_Render<T>['props']>, ReturnType<__sveltets_Render<T>['events']>, ReturnType<__sveltets_Render<T>['slots']>> & {
        $$bindings?: ReturnType<__sveltets_Render<T>['bindings']>;
    } & ReturnType<__sveltets_Render<T>['exports']>;
    <T extends string = string>(internal: unknown, props: ReturnType<__sveltets_Render<T>['props']> & {}): ReturnType<__sveltets_Render<T>['exports']>;
    z_$$bindings?: ReturnType<__sveltets_Render<any>['bindings']>;
}
declare const RadioGroup: $$IsomorphicComponent;
type RadioGroup<T extends string = string> = InstanceType<typeof RadioGroup<T>>;
export default RadioGroup;
