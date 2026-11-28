<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { SpaceToken } from "@mana/tokens";

  type StackPadding = SpaceToken | string | { top?: SpaceToken; right?: SpaceToken; bottom?: SpaceToken; left?: SpaceToken };

  interface Props extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    as?: string | undefined;
    gap?: SpaceToken | string | undefined;
    direction?:
      | "vertical"
      | "horizontal"
      | "vertical-reverse"
      | "horizontal-reverse"
      | "horizontal-reversed"
      | "vertical-reversed"
      | undefined;
    align?: "start" | "center" | "end" | "stretch" | "baseline" | undefined;
    justify?: "start" | "center" | "end" | "space-between" | "space-around" | "space-evenly" | undefined;
    wrap?: boolean | undefined;
    padding?: StackPadding | undefined;
    fullWidth?: boolean | undefined;
    /** Bindable reference to the root element. */
    el?: HTMLElement | null | undefined;
    children?: Snippet | undefined;
  }

  let {
    as: tag = "div",
    gap = 8,
    direction = "vertical",
    align = "stretch",
    justify = "start",
    wrap = false,
    padding = 0,
    fullWidth = true,
    el = $bindable(null),
    class: className = "",
    style = "",
    children,
    ...rest
  }: Props = $props();

  let padStyle = $derived(
    typeof padding === "object" && padding != null
      ? [
          padding.top != null ? `padding-top: var(--space-${padding.top})` : "",
          padding.right != null ? `padding-right: var(--space-${padding.right})` : "",
          padding.bottom != null ? `padding-bottom: var(--space-${padding.bottom})` : "",
          padding.left != null ? `padding-left: var(--space-${padding.left})` : "",
        ]
          .filter(Boolean)
          .join("; ")
      : `padding: var(--space-${padding})`,
  );
  let inlineStyle = $derived(
    [`gap: var(--space-${gap})`, padStyle, typeof style === "string" ? style : ""].filter(Boolean).join("; "),
  );
</script>

<svelte:element
  this={tag}
  bind:this={el}
  class={cx("mana-stack", className)}
  data-align={align}
  data-justify={justify}
  data-direction={direction}
  data-wrap={wrap ? "true" : "false"}
  data-full-width={fullWidth ? "true" : "false"}
  style={inlineStyle}
  {...rest}
>
  {@render children?.()}
</svelte:element>
