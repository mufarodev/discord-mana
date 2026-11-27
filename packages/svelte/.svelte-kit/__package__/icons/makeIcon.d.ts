import type { Component } from "svelte";
import type { SVGAttributes } from "svelte/elements";
export type ManaIconSize = "xxs" | "xs" | "sm" | "md" | "lg" | "custom";
export declare const ICON_SIZES: Record<Exclude<ManaIconSize, "custom">, number>;
export type IconElement = readonly [tag: string, attrs: Readonly<Record<string, string>>];
export interface ManaIconProps extends Omit<SVGAttributes<SVGSVGElement>, "color"> {
    size?: ManaIconSize;
    color?: string;
}
export declare function makeIcon(els: readonly IconElement[]): Component<ManaIconProps>;
