<script lang="ts">
  /** Port of React `TextArea`. */
  import type { HTMLTextareaAttributes } from "svelte/elements";
  import Field from "../primitives/Field.svelte";
  import InputField from "../primitives/InputField.svelte";
  import { getFieldContext, type FieldProps } from "../primitives/fieldContext.js";
  import { getManaContext } from "../context.js";
  import CharacterCount from "./CharacterCount.svelte";
  import { validateInput } from "./validation.js";

  interface Props extends FieldProps, Omit<HTMLTextareaAttributes, "value" | "oninput" | "id" | "required" | "disabled" | "class"> {
    value?: string | undefined;
    maxRows?: number | undefined;
    autosize?: boolean | undefined;
    showCharacterCount?: boolean | undefined;
    showRemainingCharacterCount?: boolean | undefined;
    error?: string | boolean | undefined;
    class?: string | undefined;
    oninput?: ((value: string, e: Event) => void) | undefined;
    el?: HTMLTextAreaElement | null | undefined;
  }

  let {
    id, label, hideLabel, badge, required, disabled, description, helperText, errorMessage, successMessage,
    layout, layoutConfig, interactiveLabel, auxiliaryContentPosition,
    value = $bindable(""),
    rows = 3,
    minlength,
    maxlength,
    showCharacterCount = false,
    showRemainingCharacterCount = false,
    error,
    readonly,
    oninput,
    class: className,
    el = $bindable(null),
    maxRows: _maxRows,
    autosize: _autosize,
    ...rest
  }: Props = $props();

  const { i18n } = $derived(getManaContext());
  const maxLen = $derived(maxlength != null ? Number(maxlength) : undefined);
  const validation = $derived(
    validateInput(i18n, {
      value,
      minLength: minlength != null ? Number(minlength) : undefined,
      maxLength: maxLen,
      error: errorMessage ?? (typeof error === "string" ? error : undefined),
    }),
  );
  const hasError = $derived(validation.hasError || error === true);
  const showCount = $derived(showCharacterCount || showRemainingCharacterCount);
  const hasField = $derived(Boolean(label || description || validation.errorMessage || helperText || successMessage || (showCount && maxLen != null)));
  const outerField = getFieldContext();
</script>

{#snippet control(ctx: { controlId?: string | undefined; describedById?: string | undefined } | undefined)}
  <InputField fullWidth={true} readOnly={readonly ?? undefined} {disabled} {hasError}>
    <div data-mana-component="text-area" class={className}>
      <textarea
        bind:this={el}
        id={ctx?.controlId}
        {rows}
        bind:value
        {readonly}
        {disabled}
        {minlength}
        {maxlength}
        aria-invalid={hasError || undefined}
        aria-describedby={ctx?.describedById}
        oninput={(e) => oninput?.(value, e)}
        class="mana-text-area-native"
        {...rest}
      ></textarea>
    </div>
  </InputField>
{/snippet}

{#snippet count()}
  <CharacterCount valueLength={value.length} maxLength={maxLen} showRemaining={showRemainingCharacterCount} />
{/snippet}

{#if hasField}
  <Field
    {id} {label} {hideLabel} {badge} {required} {disabled} {description} {helperText} {successMessage}
    {layout} {layoutConfig} {interactiveLabel} {auxiliaryContentPosition}
    errorMessage={validation.errorMessage}
    trailingAuxiliaryContent={showCount && maxLen != null ? count : undefined}
  >
    {#snippet children(ctx)}{@render control(ctx)}{/snippet}
  </Field>
{:else}
  {@render control(outerField)}
{/if}
