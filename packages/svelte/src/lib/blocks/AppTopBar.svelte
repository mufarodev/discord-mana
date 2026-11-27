<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLElement> {
    centerAlign?: "start" | "center";
    height?: number;
    leading?: Snippet;
    center?: Snippet;
    trailing?: Snippet;
    children?: Snippet;
  }

  let {
    centerAlign = "start",
    height,
    class: className = "",
    style = "",
    leading,
    center,
    trailing,
    children,
    ...rest
  }: Props = $props();

  let inlineStyle = $derived(
    [height != null ? `height: ${height}px` : "", typeof style === "string" ? style : ""]
      .filter(Boolean)
      .join("; "),
  );
</script>

<header
  class={cx("mana-app-topbar", className)}
  data-center-align={centerAlign}
  style={inlineStyle || undefined}
  {...rest}
>
  <div class="mana-app-topbar-leading">
    {@render leading?.()}
    {@render children?.()}
  </div>
  {#if center}
    <div class="mana-app-topbar-center">{@render center()}</div>
  {/if}
  <div class="mana-app-topbar-trailing">{@render trailing?.()}</div>
</header>
