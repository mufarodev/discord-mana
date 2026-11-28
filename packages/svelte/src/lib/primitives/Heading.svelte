<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { resolveColorCss, variantToSlug, type TextVariant } from "@mana/tokens";
  import { getHeadingLevel } from "../context.js";

  interface Props extends Omit<HTMLAttributes<HTMLElement>, "color" | "children"> {
    variant?: TextVariant | undefined;
    level?: number | undefined;
    color?: "currentColor" | "none" | string | undefined;
    children?: Snippet | undefined;
  }

  let {
    variant = "heading-md/semibold",
    level,
    color,
    class: className = "",
    style = "",
    children,
    ...rest
  }: Props = $props();

  let resolvedLevel = $derived(level ?? getHeadingLevel());
  let clamped = $derived(Math.min(Math.max(1, resolvedLevel), 6));
  let tag = $derived(`h${clamped}`);
  let resolvedColor = $derived(
    color === undefined || color === "none"
      ? undefined
      : color === "currentColor"
        ? "currentColor"
        : resolveColorCss(color),
  );
  let inlineStyle = $derived(
    [resolvedColor ? `color: ${resolvedColor}` : "", typeof style === "string" ? style : ""]
      .filter(Boolean)
      .join("; "),
  );
</script>

<svelte:element
  this={tag}
  data-text-variant={variant}
  data-excessive-heading-level={resolvedLevel > 6 ? String(resolvedLevel) : undefined}
  class={cx(`mana-text-${variantToSlug(variant)}`, color === undefined && "mana-heading-default-color", className)}
  style={inlineStyle || undefined}
  {...rest}
>
  {@render children?.()}
</svelte:element>
