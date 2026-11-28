<script lang="ts">
  import { cx } from "@mana/core";

  interface Props {
    /** Text in the leading segment (e.g. a country code), split off by a strong border. */
    leadingText?: string | undefined;
    value?: string | undefined;
    placeholder?: string | undefined;
    type?: string | undefined;
    inputMode?: "none" | "text" | "tel" | "url" | "email" | "numeric" | "decimal" | "search" | undefined;
    label?: string | undefined;
    error?: string | undefined;
    disabled?: boolean | undefined;
    onleadingpress?: (() => void ) | undefined;
    onchange?: ((value: string) => void ) | undefined;
    class?: string | undefined;
  }

  let {
    leadingText,
    value = $bindable(""),
    placeholder,
    type = "text",
    inputMode,
    label,
    error,
    disabled = false,
    onleadingpress,
    onchange,
    class: className = "",
  }: Props = $props();
</script>

<div
  data-mana-component="split-text-input"
  data-error={error ? "true" : undefined}
  data-disabled={disabled ? "true" : undefined}
  class={cx(className)}
>
  {#if label}<span class="mana-table-row-group-header">{label}</span>{/if}
  <div class="mana-split-input-row">
    {#if leadingText}
      {#if onleadingpress}
        <button type="button" class="mana-split-input-leading" {disabled} onclick={onleadingpress}>{leadingText}</button>
      {:else}
        <span class="mana-split-input-leading">{leadingText}</span>
      {/if}
    {/if}
    <input
      class="mana-split-input-field"
      {type}
      inputmode={inputMode}
      {placeholder}
      {disabled}
      aria-label={label}
      aria-invalid={error ? true : undefined}
      bind:value
      oninput={(e) => onchange?.((e.currentTarget as HTMLInputElement).value)}
    />
  </div>
  {#if error}<span class="mana-table-row-group-helper">{error}</span>{/if}
</div>
