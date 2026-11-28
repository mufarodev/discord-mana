<script lang="ts">
  import type { Component } from "svelte";
  import type { ManaIconProps } from "../icons/makeIcon.js";

  interface Props {
    label?: string | undefined;
    icon?: Component<ManaIconProps> | undefined;
    subtext?: string | undefined;
  }

  let { label, icon: Icon, subtext }: Props = $props();
</script>

{#if Icon}<span class="mana-menu-item-icon"><Icon size="sm" aria-hidden="true" /></span>{/if}
<span class="mana-menu-item-label">
  <span class="mana-menu-item-label-text">{label}</span>
  {#if subtext != null}<span class="mana-text-body-xs-normal mana-menu-item-subtext">{subtext}</span>{/if}
</span>
