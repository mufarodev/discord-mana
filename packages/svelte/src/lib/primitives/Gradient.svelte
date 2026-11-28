<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    variant?: "purple" | "blue" | "pink" | "green" | "orange" | (string & {}) | undefined;
    offsetBottom?: string | undefined;
    children?: Snippet | undefined;
  }

  let {
    variant = "purple",
    offsetBottom,
    class: className = "",
    style = "",
    children,
    ...rest
  }: Props = $props();

  let inlineStyle = $derived(
    [
      offsetBottom ? `--custom-gradient-offset-bottom: ${offsetBottom}` : "",
      typeof style === "string" ? style : "",
    ]
      .filter(Boolean)
      .join("; "),
  );
</script>

<div
  class={cx("mana-gradient", `mana-gradient--${variant}`, className)}
  style={inlineStyle || undefined}
  {...rest}
>
  {@render children?.()}
</div>
