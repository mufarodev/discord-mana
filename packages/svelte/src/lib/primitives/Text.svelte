<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { resolveColorCss, variantToSlug, type TextVariant } from "@mana/tokens";

  interface Props extends Omit<HTMLAttributes<HTMLElement>, "color" | "children"> {
    variant?: TextVariant | undefined;
    tag?: string | undefined;
    /** For `tag="label"`. */
    for?: string | undefined;
    selectable?: boolean | undefined;
    lineClamp?: number | undefined;
    color?: "currentColor" | "none" | string | undefined;
    tabularNumbers?: boolean | undefined;
    scaleFontToUserSetting?: boolean | undefined;
    children?: Snippet | undefined;
  }

  let {
    variant = "body-md/normal",
    tag = "div",
    selectable = false,
    lineClamp,
    color,
    tabularNumbers = false,
    scaleFontToUserSetting = false,
    class: className = "",
    style = "",
    children,
    ...rest
  }: Props = $props();

  let resolvedColor = $derived(
    color === undefined || color === "none"
      ? undefined
      : color === "currentColor"
        ? "currentColor"
        : resolveColorCss(color),
  );

  let inlineStyle = $derived(
    [
      resolvedColor ? `color: ${resolvedColor}` : "",
      lineClamp != null && lineClamp > 1 ? `-webkit-line-clamp: ${lineClamp}; line-clamp: ${lineClamp}` : "",
      typeof style === "string" ? style : "",
    ]
      .filter(Boolean)
      .join("; "),
  );
</script>

<svelte:element
  this={tag}
  data-text-variant={variant}
  class={cx(
    `mana-text-${variantToSlug(variant)}`,
    color === undefined && "mana-text-default-color",
    selectable && "mana-text-selectable",
    tabularNumbers && "mana-text-tabular",
    scaleFontToUserSetting && "mana-font-scaling",
    lineClamp === 1 && "mana-text-clamp-1",
    lineClamp != null && lineClamp > 1 && "mana-text-clamp-multi",
    className,
  )}
  style={inlineStyle || undefined}
  {...rest}
>
  {@render children?.()}
</svelte:element>
