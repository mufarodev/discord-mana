<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLDivElement> {
    label?: string | undefined;
    el?: HTMLDivElement | null | undefined;
  }

  let { label = "Drag to resize sheet", el = $bindable(null), class: className = "", ...rest }: Props = $props();
</script>

<div
  bind:this={el}
  data-mana-component="drag-handle"
  role="separator"
  aria-orientation="horizontal"
  aria-label={label}
  class={cx(className)}
  {...rest}
>
  <span class="mana-drag-handle-pill" aria-hidden="true"></span>
</div>
