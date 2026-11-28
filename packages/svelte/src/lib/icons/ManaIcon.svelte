<script lang="ts">
  import { resolveColorCss } from "@mana/tokens";
  import type { SVGAttributes } from "svelte/elements";
  import { ICON_SIZES, type IconElement, type ManaIconSize } from "./makeIcon.js";

  interface Props extends Omit<SVGAttributes<SVGSVGElement>, "color"> {
    size?: ManaIconSize | undefined;
    color?: string | undefined;
    els?: readonly IconElement[] | undefined;
  }

  let {
    size = "md",
    width,
    height,
    color = "currentColor",
    els = [],
    ...rest
  }: Props = $props();

  let w = $derived(size === "custom" ? (width ?? 24) : ICON_SIZES[size]);
  let h = $derived(size === "custom" ? (height ?? 24) : ICON_SIZES[size]);
  let fill = $derived(color === "currentColor" ? "currentColor" : resolveColorCss(color));
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  width={w}
  height={h}
  viewBox="0 0 24 24"
  fill="none"
  aria-hidden="true"
  {...rest}
>
  {#each els as [tag, attrs], i (i)}
    {#if tag === "path"}
      <path {fill} {...attrs} />
    {:else if tag === "circle"}
      <circle {fill} {...attrs} />
    {:else if tag === "rect"}
      <rect {fill} {...attrs} />
    {:else if tag === "polygon"}
      <polygon {fill} {...attrs} />
    {:else if tag === "ellipse"}
      <ellipse {fill} {...attrs} />
    {:else if tag === "line"}
      <line stroke={fill} {...attrs} />
    {/if}
  {/each}
</svg>
