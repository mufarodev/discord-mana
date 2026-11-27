<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import Slider from "../inputs/Slider.svelte";

  interface Props {
    label: string;
    sublabel?: string;
    value?: number;
    min?: number;
    max?: number;
    step?: number;
    formatValue?: (v: number) => string;
    disabled?: boolean;
    onchange?: (v: number) => void;
    class?: string;
    icon?: Snippet;
  }

  let {
    label,
    sublabel,
    value = $bindable(50),
    min = 0,
    max = 100,
    step = 1,
    formatValue = (v: number) => `${v}%`,
    disabled = false,
    onchange,
    class: className = "",
    icon,
  }: Props = $props();
</script>

<div
  data-mana-component="table-row"
  data-disabled={disabled ? "true" : undefined}
  data-has-icon={icon ? "true" : undefined}
  class={cx(className)}
>
  <div class="mana-table-row-slider-wrap">
    <div class="mana-table-row-slider-top">
      <div style="display:flex;align-items:center;gap:var(--space-12);min-width:0;">
        {#if icon}
          <span class="mana-table-row-icon">
            {@render icon()}
          </span>
        {/if}
        <span class="mana-table-row-content">
          <span class="mana-table-row-label">{label}</span>
          {#if sublabel}
            <span class="mana-table-row-sublabel">{sublabel}</span>
          {/if}
        </span>
      </div>
      <span class="mana-table-row-trailing">{formatValue(value)}</span>
    </div>
    <Slider bind:value {min} {max} {step} {disabled} onchange={onchange} />
  </div>
</div>
