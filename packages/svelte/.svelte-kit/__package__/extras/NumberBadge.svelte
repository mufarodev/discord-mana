<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLSpanElement> {
    count: number;
    max?: number;
    shape?: "round" | "round-left" | "round-right" | "square" | (string & {});
    color?: string;
  }

  let {
    count,
    max,
    shape = "round",
    color = "var(--background-feedback-notification)",
    class: className = "",
    style = "",
    ...rest
  }: Props = $props();

  let label = $derived(max != null && count > max ? `${max}+` : String(count));
  let inlineStyle = $derived(
    [
      `background-color: ${color}`,
      `padding-inline: ${label.length > 1 ? "4px" : "0"}`,
      typeof style === "string" ? style : "",
    ]
      .filter(Boolean)
      .join("; "),
  );
</script>

<span
  class={cx("mana-number-badge mana-text-body-xs-bold", className)}
  data-shape={shape}
  style={inlineStyle}
  {...rest}
>
  {label}
</span>
