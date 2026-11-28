<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLHRElement> {
    gap?: number | string | undefined;
  }

  let { class: className = "", gap, style = "", ...rest }: Props = $props();
  const inlineStyle = $derived(
    [gap != null ? `margin-top: ${typeof gap === "number" ? `${gap}px` : gap}; margin-bottom: ${typeof gap === "number" ? `${gap}px` : gap}` : "", typeof style === "string" ? style : ""]
      .filter(Boolean)
      .join("; "),
  );
</script>

<hr class={cx("mana-divider", className)} style={inlineStyle || undefined} {...rest} />
