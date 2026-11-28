import type { Component } from "svelte";
import type { SVGAttributes } from "svelte/elements";
import ManaIcon from "./ManaIcon.svelte";

export type ManaIconSize = "xxs" | "xs" | "sm" | "md" | "lg" | "custom";

export const ICON_SIZES: Record<Exclude<ManaIconSize, "custom">, number> = {
  xxs: 12,
  xs: 16,
  sm: 18,
  md: 24,
  lg: 32,
};

export type IconElement = readonly [tag: string, attrs: Readonly<Record<string, string>>];

export interface ManaIconProps extends Omit<SVGAttributes<SVGSVGElement>, "color"> {
  size?: ManaIconSize | undefined;
  color?: string | undefined;
}

export function makeIcon(els: readonly IconElement[]): Component<ManaIconProps> {
  const fn = (anchorOrPayload: unknown, props: ManaIconProps = {}) => {
    const wrapped = new Proxy(props as Record<string | symbol, unknown>, {
      get(target, key, receiver) {
        if (key === "els") return els;
        return Reflect.get(target, key, receiver);
      },
      has(target, key) {
        if (key === "els") return true;
        return Reflect.has(target, key);
      },
      ownKeys(target) {
        const keys = Reflect.ownKeys(target);
        return keys.includes("els") ? keys : [...keys, "els"];
      },
      getOwnPropertyDescriptor(target, key) {
        if (key === "els") {
          return { configurable: true, enumerable: true, value: els };
        }
        return Reflect.getOwnPropertyDescriptor(target, key);
      },
    });
    return (ManaIcon as unknown as (a: unknown, p: unknown) => unknown)(anchorOrPayload, wrapped);
  };
  return fn as unknown as Component<ManaIconProps>;
}
