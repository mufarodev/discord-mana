<script module lang="ts">
  export const getBadgeWidthForValue = (value: number) => (value < 10 ? 16 : value < 100 ? 22 : 30);
  export const getBadgeCountString = (count: number) =>
    count < 1000 ? `${count}` : `${Math.min(Math.floor(count / 1000), 9)}k+`;
</script>

<script lang="ts">
  /** Port of React `NumberBadge`. */
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import Text from "../primitives/Text.svelte";

  interface Props extends Omit<HTMLAttributes<HTMLSpanElement>, "color"> {
    count: number;
    color?: string | undefined;
    disableColor?: boolean | undefined;
    shape?: "round" | "round-left" | "round-right" | "square" | undefined;
    renderBadgeCount?: ((count: number) => string) | undefined;
  }

  let {
    count,
    color = "var(--badge-notification-background)",
    disableColor = false,
    shape = "round",
    renderBadgeCount = getBadgeCountString,
    class: className,
    style = "",
    ...rest
  }: Props = $props();

  const inlineStyle = $derived(
    [
      disableColor ? "" : `background-color: ${color}`,
      `width: ${getBadgeWidthForValue(count)}px`,
      typeof style === "string" ? style : "",
    ]
      .filter(Boolean)
      .join("; "),
  );
</script>

<Text variant="body-xs/semibold" tag="span" color="none" class={cx("mana-number-badge", className)} data-shape={shape} style={inlineStyle} {...rest}>
  {renderBadgeCount(count)}
</Text>
