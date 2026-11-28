<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    leading?: Snippet | undefined;
    trailing?: Snippet | undefined;
    children?: Snippet | undefined;
  }

  let { class: className = "", leading, trailing, children, ...rest }: Props = $props();
</script>

<footer class={cx("mana-app-statusbar", className)} {...rest}>
  <div class="mana-app-statusbar-leading">
    {@render leading?.()}
    {@render children?.()}
  </div>
  {#if trailing}
    <div class="mana-app-statusbar-trailing">{@render trailing()}</div>
  {/if}
</footer>
