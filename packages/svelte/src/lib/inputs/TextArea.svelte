<script lang="ts">
  import type { HTMLTextareaAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLTextareaAttributes, "value" | "oninput"> {
    value?: string | undefined;
    error?: boolean | undefined;
    showCharacterCount?: boolean | undefined;
    oninput?: ((value: string) => void ) | undefined;
  }

  let {
    value = $bindable(""),
    rows = 3,
    disabled = false,
    readonly = false,
    maxlength,
    error = false,
    showCharacterCount = false,
    class: className = "",
    oninput,
    ...rest
  }: Props = $props();

  let overLimit = $derived(maxlength != null && value.length > Number(maxlength));
</script>

<div
  class={cx("mana-input-field-wrapper", className)}
  data-mana-component="text-area"
  data-disabled={disabled ? "true" : undefined}
  data-read-only={readonly ? "true" : undefined}
  data-error={error ? "true" : undefined}
>
  <textarea
    {rows}
    {disabled}
    {readonly}
    {maxlength}
    class="mana-text-area-native"
    bind:value
    oninput={() => oninput?.(value)}
    {...rest}
  ></textarea>
</div>
{#if showCharacterCount && maxlength != null}
  <span class="mana-char-count mana-text-body-xs-normal" data-over-limit={overLimit ? "true" : undefined}>
    {value.length} / {maxlength}
  </span>
{/if}
