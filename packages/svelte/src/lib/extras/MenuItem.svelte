<script lang="ts">
  /** Port of React `MenuItem` (composable menu row). */
  import type { Component } from "svelte";
  import { cx } from "@mana/core";
  import type { ManaIconProps } from "../icons/makeIcon.js";
  import { getMenuContext } from "./menuContext.js";
  import MenuRowBody from "./MenuRowBody.svelte";

  interface Props {
    label?: string | undefined;
    icon?: Component<ManaIconProps> | undefined;
    subtext?: string | undefined;
    trailing?: string | undefined;
    danger?: boolean | undefined;
    disabled?: boolean | undefined;
    class?: string | undefined;
    onAction?: (() => void) | undefined;
  }

  let { label, icon, subtext, trailing, danger = false, disabled = false, class: className, onAction }: Props = $props();
  const ctx = getMenuContext();
</script>

<div
  role="menuitem"
  tabindex="-1"
  aria-disabled={disabled || undefined}
  data-variant={danger ? "danger" : undefined}
  class={cx("mana-menu-item", "mana-text-body-sm-medium", className)}
  onclick={disabled ? undefined : () => { ctx?.close(true); onAction?.(); }}
  onmouseenter={disabled ? undefined : (e) => e.currentTarget.focus()}
>
  <MenuRowBody {label} {icon} {subtext} />
  {#if trailing != null}<span class="mana-menu-item-trailing">{trailing}</span>{/if}
</div>
