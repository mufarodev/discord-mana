<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { SpaceToken } from "@mana/tokens";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    type?: "primary" | "editable" | "warning" | "danger" | "success" | "brand" | (string & {}) | undefined;
    outline?: boolean | undefined;
    padding?: SpaceToken | string | undefined;
    children?: Snippet | undefined;
  }

  let {
    type = "primary",
    outline = false,
    padding,
    class: className = "",
    style = "",
    children,
    ...rest
  }: Props = $props();

  let inlineStyle = $derived(
    [padding != null ? `padding: var(--space-${padding})` : "", typeof style === "string" ? style : ""]
      .filter(Boolean)
      .join("; "),
  );
</script>

<div
  class={cx("mana-card", className)}
  data-type={type}
  data-outline={outline ? "" : undefined}
  style={inlineStyle || undefined}
  {...rest}
>
  {@render children?.()}
</div>
