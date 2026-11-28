<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";

  interface Props {
    label: string;
    sublabel?: string | undefined;
    iconTinted?: boolean | undefined;
    trailingText?: string | undefined;
    arrow?: boolean | undefined;
    variant?: "default" | "danger" | undefined;
    disabled?: boolean | undefined;
    onpress?: (() => void ) | undefined;
    class?: string | undefined;
    icon?: Snippet | undefined;
    trailing?: Snippet | undefined;
  }

  let {
    label,
    sublabel,
    iconTinted = false,
    trailingText,
    arrow = false,
    variant = "default",
    disabled = false,
    onpress,
    class: className = "",
    icon,
    trailing,
  }: Props = $props();

  let interactive = $derived(Boolean(onpress));
</script>

{#if interactive}
  <button
    type="button"
    {disabled}
    data-mana-component="table-row"
    data-interactive="true"
    data-disabled={disabled ? "true" : undefined}
    data-variant={variant !== "default" ? variant : undefined}
    data-has-icon={icon ? "true" : undefined}
    class={cx(className)}
    onclick={() => { if (!disabled) onpress?.(); }}
  >
    {#if icon}
      <span class="mana-table-row-icon" data-tinted={iconTinted ? "true" : undefined}>
        {@render icon()}
      </span>
    {/if}
    <span class="mana-table-row-content">
      <span class="mana-table-row-label">{label}</span>
      {#if sublabel}
        <span class="mana-table-row-sublabel">{sublabel}</span>
      {/if}
    </span>
    {#if trailing || trailingText || arrow}
      <span class="mana-table-row-trailing">
        {#if trailingText}<span>{trailingText}</span>{/if}
        {@render trailing?.()}
        {#if arrow}
          <span class="mana-table-row-arrow" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path fill="currentColor" d="M9.3 5.3a1 1 0 0 0 0 1.4l5.29 5.3-5.3 5.3a1 1 0 1 0 1.42 1.4l6-6a1 1 0 0 0 0-1.4l-6-6a1 1 0 0 0-1.42 0Z" />
            </svg>
          </span>
        {/if}
      </span>
    {/if}
  </button>
{:else}
  <div
    data-mana-component="table-row"
    data-disabled={disabled ? "true" : undefined}
    data-variant={variant !== "default" ? variant : undefined}
    data-has-icon={icon ? "true" : undefined}
    class={cx(className)}
  >
    {#if icon}
      <span class="mana-table-row-icon" data-tinted={iconTinted ? "true" : undefined}>
        {@render icon()}
      </span>
    {/if}
    <span class="mana-table-row-content">
      <span class="mana-table-row-label">{label}</span>
      {#if sublabel}
        <span class="mana-table-row-sublabel">{sublabel}</span>
      {/if}
    </span>
    {#if trailing || trailingText || arrow}
      <span class="mana-table-row-trailing">
        {#if trailingText}<span>{trailingText}</span>{/if}
        {@render trailing?.()}
        {#if arrow}
          <span class="mana-table-row-arrow" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path fill="currentColor" d="M9.3 5.3a1 1 0 0 0 0 1.4l5.29 5.3-5.3 5.3a1 1 0 1 0 1.42 1.4l6-6a1 1 0 0 0 0-1.4l-6-6a1 1 0 0 0-1.42 0Z" />
            </svg>
          </span>
        {/if}
      </span>
    {/if}
  </div>
{/if}
