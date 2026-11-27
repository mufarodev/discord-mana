<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { SpaceToken } from "@mana/tokens";

  interface Props extends HTMLAttributes<HTMLDivElement> {
    direction?: "horizontal" | "vertical";
    fullWidth?: boolean;
    gap?: SpaceToken | string;
    align?: "start" | "center" | "end" | "stretch";
    justify?: "start" | "center" | "end" | "space-between";
    wrap?: boolean;
    children?: Snippet;
  }

  let {
    direction = "horizontal",
    fullWidth = false,
    gap = 8,
    align = "center",
    justify = "start",
    wrap,
    class: className = "",
    style = "",
    children,
    ...rest
  }: Props = $props();

  let resolvedWrap = $derived(wrap ?? !fullWidth);
  let inlineStyle = $derived(
    [`gap: var(--space-${gap})`, typeof style === "string" ? style : ""].filter(Boolean).join("; "),
  );
</script>

<div
  data-mana-component="button-group"
  data-direction={direction}
  data-align={align}
  data-justify={justify}
  data-wrap={resolvedWrap ? "true" : "false"}
  data-full-width={fullWidth ? "true" : undefined}
  class={cx("mana-stack mana-button-group", className)}
  style={inlineStyle}
  {...rest}
>
  {@render children?.()}
</div>
