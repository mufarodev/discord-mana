<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    title?: string | undefined;
    helperText?: string | undefined;
    headerTrailing?: Snippet | undefined;
    children?: Snippet | undefined;
  }

  let { title, helperText, headerTrailing, children, class: className = "", ...rest }: Props = $props();
</script>

<div data-mana-component="table-row-group" class={cx(className)} {...rest}>
  {#if title || headerTrailing}
    <div class="mana-table-row-group-header">
      <span>{title ?? ""}</span>
      {@render headerTrailing?.()}
    </div>
  {/if}
  <div class="mana-table-row-group-card">
    {@render children?.()}
  </div>
  {#if helperText}
    <div class="mana-table-row-group-helper">{helperText}</div>
  {/if}
</div>
