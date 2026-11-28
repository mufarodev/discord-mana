<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    children?: Snippet | undefined;
  }

  let {
    "aria-label": ariaLabel = "Messages",
    class: className = "",
    children,
    ...rest
  }: Props = $props();
</script>

<div class={cx("cv-message-list", className)} role="log" aria-label={ariaLabel} {...rest}>
  <div role="list" class="cv-message-list-inner">
    {@render children?.()}
  </div>
</div>
