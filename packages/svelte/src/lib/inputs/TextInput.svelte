<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLInputAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { XSmallIcon } from "../icons/generated.js";

  interface Props extends Omit<HTMLInputAttributes, "size" | "value" | "oninput"> {
    value?: string | undefined;
    size?: "sm" | "md" | undefined;
    clearable?: boolean | undefined;
    error?: boolean | undefined;
    showCharacterCount?: boolean | undefined;
    leading?: Snippet | undefined;
    trailing?: Snippet | undefined;
    oninput?: ((value: string) => void ) | undefined;
    onclear?: (() => void ) | undefined;
  }

  let {
    value = $bindable(""),
    size = "md",
    type = "text",
    disabled = false,
    readonly = false,
    maxlength,
    clearable = false,
    error = false,
    showCharacterCount = false,
    class: className = "",
    leading,
    trailing,
    oninput,
    onclear,
    ...rest
  }: Props = $props();

  let inputEl = $state<HTMLInputElement | null>(null);
  let showClear = $derived(clearable && !disabled && !readonly && value.length > 0);
  let overLimit = $derived(maxlength != null && value.length > Number(maxlength));
</script>

<div
  class={cx("mana-input-field-wrapper", className)}
  data-mana-component="text-input"
  data-size={size}
  data-disabled={disabled ? "true" : undefined}
  data-read-only={readonly ? "true" : undefined}
  data-error={error ? "true" : undefined}
  data-has-leading={leading ? "true" : undefined}
  data-has-trailing={showClear || trailing ? "true" : undefined}
>
  {#if leading}
    <span class="mana-text-input-icon">{@render leading()}</span>
  {/if}
  <input
    bind:this={inputEl}
    {type}
    {disabled}
    {readonly}
    {maxlength}
    class="mana-text-input-native"
    bind:value
    oninput={() => oninput?.(value)}
    {...rest}
  />
  {#if showClear}
    <button
      type="button"
      class="mana-text-input-icon mana-text-input-clear"
      aria-label="Clear"
      onclick={() => {
        value = "";
        oninput?.("");
        onclear?.();
        inputEl?.focus();
      }}
    >
      <XSmallIcon size="xs" />
    </button>
  {/if}
  {#if trailing}
    <span class="mana-text-input-icon">{@render trailing()}</span>
  {/if}
</div>
{#if showCharacterCount && maxlength != null}
  <span class="mana-char-count mana-text-body-xs-normal" data-over-limit={overLimit ? "true" : undefined}>
    {value.length} / {maxlength}
  </span>
{/if}
