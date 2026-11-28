<script lang="ts">
  /** Port of React `MenuCheckboxItem`. */
  import type { Component } from "svelte";
  import { cx } from "@mana/core";
  import Checkbox from "../inputs/Checkbox.svelte";
  import type { ManaIconProps } from "../icons/makeIcon.js";
  import MenuRowBody from "./MenuRowBody.svelte";

  interface Props {
    label?: string | undefined;
    icon?: Component<ManaIconProps> | undefined;
    subtext?: string | undefined;
    checked?: boolean | undefined;
    disabled?: boolean | undefined;
    class?: string | undefined;
    onCheckedChange?: ((checked: boolean) => void) | undefined;
  }

  let { label, icon, subtext, checked = $bindable(false), disabled = false, class: className, onCheckedChange }: Props = $props();
</script>

<div
  role="menuitemcheckbox"
  tabindex="-1"
  aria-checked={checked}
  aria-disabled={disabled || undefined}
  class={cx("mana-menu-item", "mana-text-body-sm-medium", className)}
  onclick={disabled ? undefined : () => { checked = !checked; onCheckedChange?.(checked); }}
  onmouseenter={disabled ? undefined : (e) => e.currentTarget.focus()}
>
  <MenuRowBody {label} {icon} {subtext} />
  <span class="mana-menu-checkbox" data-checked={checked || undefined} aria-hidden="true">
    <Checkbox displayOnly usageVariant="indicator" {checked} />
  </span>
</div>
