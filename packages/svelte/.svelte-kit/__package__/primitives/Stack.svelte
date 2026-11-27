<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { SpaceToken } from "@mana/tokens";

  interface Props extends HTMLAttributes<HTMLDivElement> {
    gap?: SpaceToken | string;
    direction?: "vertical" | "horizontal";
    align?: "start" | "center" | "end" | "stretch" | "baseline";
    justify?: "start" | "center" | "end" | "space-between" | "space-around" | "space-evenly";
    wrap?: boolean;
    padding?: SpaceToken | string;
    fullWidth?: boolean;
    children?: Snippet;
  }

  let {
    gap = 8,
    direction = "vertical",
    align = "stretch",
    justify = "start",
    wrap = false,
    padding = 0,
    fullWidth = true,
    class: className = "",
    style = "",
    children,
    ...rest
  }: Props = $props();

  let inlineStyle = $derived(
    [`gap: var(--space-${gap})`, `padding: var(--space-${padding})`, typeof style === "string" ? style : ""]
      .filter(Boolean)
      .join("; "),
  );
</script>

<div
  class={cx("mana-stack", className)}
  data-direction={direction}
  data-align={align}
  data-justify={justify}
  data-wrap={wrap ? "true" : "false"}
  data-full-width={fullWidth ? "true" : "false"}
  style={inlineStyle}
  {...rest}
>
  {@render children?.()}
</div>
