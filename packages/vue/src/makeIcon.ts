import { h, type FunctionalComponent, type SVGAttributes } from "vue";
import { resolveColorCss } from "@mana/tokens";

export const ICON_SIZES = { xxs: 12, xs: 16, sm: 18, md: 24, lg: 32 } as const;
export type ManaIconSize = keyof typeof ICON_SIZES | "custom";
export interface ManaIconProps extends SVGAttributes {
  size?: ManaIconSize;
  color?: string;
}

export function makeIcon(elements: [string, Record<string, string>][]): FunctionalComponent<ManaIconProps> {
  const Icon: FunctionalComponent<ManaIconProps> = ({ size = "md", width, height, color = "currentColor", ...attrs }) => {
    const dim = size === "custom" ? undefined : ICON_SIZES[size];
    const fill = color === "currentColor" ? color : resolveColorCss(color);
    return h("svg", {
      xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "none",
      width: dim ?? width ?? 24, height: dim ?? height ?? 24, "aria-hidden": "true", ...attrs,
    }, elements.map(([tag, props]) => h(tag, { fill, ...props })));
  };
  Icon.inheritAttrs = false;
  return Icon;
}
