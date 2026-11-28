<script lang="ts">
  /** Port of React `TextInput`: Field + InputField > text-input wrapper, validation, clear / reveal / counters. */
  import type { Snippet } from "svelte";
  import type { HTMLInputAttributes } from "svelte/elements";
  import Field from "../primitives/Field.svelte";
  import InputField from "../primitives/InputField.svelte";
  import { getFieldContext, type FieldProps } from "../primitives/fieldContext.js";
  import { getManaContext } from "../context.js";
  import { CircleXIcon, EyeIcon, EyeSlashIcon } from "../icons/generated.js";
  import CharacterCount from "./CharacterCount.svelte";
  import { validateInput } from "./validation.js";

  interface Props extends FieldProps, Omit<HTMLInputAttributes, "size" | "value" | "oninput" | "id" | "required" | "disabled" | "class"> {
    value?: string | undefined;
    size?: "sm" | "md" | "lg" | undefined;
    fullWidth?: boolean | undefined;
    clearable?: boolean | undefined;
    revealable?: boolean | undefined;
    showCharacterCount?: boolean | undefined;
    /** Error text (string) or just the error state (true). */
    error?: string | boolean | undefined;
    /** Class for the inner `text-input` element (React `className`). */
    class?: string | undefined;
    leading?: Snippet | undefined;
    trailing?: Snippet | undefined;
    oninput?: ((value: string, e: Event) => void) | undefined;
    onclear?: (() => void) | undefined;
    el?: HTMLInputElement | null | undefined;
  }

  let {
    // field props
    id, label, hideLabel, badge, required, disabled, description, helperText, errorMessage, successMessage,
    layout, layoutConfig, interactiveLabel, auxiliaryContentPosition,
    // input props
    value = $bindable(""),
    type = "text",
    size = "md",
    fullWidth = true,
    readonly,
    placeholder,
    minlength,
    maxlength,
    leading,
    trailing,
    clearable = false,
    onclear,
    oninput,
    revealable = false,
    showCharacterCount = false,
    error,
    class: className,
    el = $bindable(null),
    ...inputRest
  }: Props = $props();

  const { i18n } = $derived(getManaContext());
  let revealed = $state(false);
  const validation = $derived(
    validateInput(i18n, {
      value,
      minLength: minlength != null ? Number(minlength) : undefined,
      maxLength: maxlength != null ? Number(maxlength) : undefined,
      error: errorMessage ?? (typeof error === "string" ? error : undefined),
    }),
  );
  const hasError = $derived(validation.hasError || error === true);
  const effectiveType = $derived(revealable && type === "password" ? (revealed ? "text" : "password") : type);
  const maxLen = $derived(maxlength != null ? Number(maxlength) : undefined);
  const hasField = $derived(
    Boolean(label || description || validation.errorMessage || helperText || successMessage || (showCharacterCount && maxLen != null)),
  );
  const outerField = getFieldContext();
</script>

{#snippet control(ctx: { controlId?: string | undefined; describedById?: string | undefined } | undefined)}
  <InputField {fullWidth} readOnly={readonly ?? undefined} {disabled} {hasError}>
    <div
      data-mana-component="text-input"
      data-size={size}
      data-has-leading={leading ? "true" : undefined}
      data-has-trailing={trailing || clearable || revealable ? "true" : undefined}
      class={className}
    >
      {#if leading}<span class="mana-text-input-icon">{@render leading()}</span>{/if}
      <input
        bind:this={el}
        id={ctx?.controlId}
        type={effectiveType}
        bind:value
        {readonly}
        {disabled}
        {placeholder}
        {minlength}
        {maxlength}
        aria-invalid={hasError || undefined}
        aria-describedby={ctx?.describedById}
        oninput={(e) => oninput?.(value, e)}
        class="mana-text-input-native"
        {...inputRest}
      />
      {#if clearable && value.length > 0 && !disabled && !readonly}
        <button
          type="button"
          class="mana-text-input-icon mana-text-input-clear"
          aria-label={i18n.TEXT_INPUT_CLEAR}
          onclick={() => {
            value = "";
            onclear?.();
            oninput?.("", new Event("input"));
            el?.focus();
          }}
        >
          <CircleXIcon size="xs" color="currentColor" aria-hidden="true" />
        </button>
      {/if}
      {#if revealable && type === "password"}
        <button
          type="button"
          class="mana-text-input-icon mana-text-input-accessory"
          aria-label={revealed ? i18n.TEXT_INPUT_HIDE_PASSWORD : i18n.TEXT_INPUT_VIEW_PASSWORD}
          onclick={() => (revealed = !revealed)}
        >
          {#if revealed}<EyeSlashIcon size="xs" color="currentColor" />{:else}<EyeIcon size="xs" color="currentColor" />{/if}
        </button>
      {/if}
      {#if trailing}<span class="mana-text-input-icon">{@render trailing()}</span>{/if}
    </div>
  </InputField>
{/snippet}

{#snippet count()}
  <CharacterCount valueLength={value.length} maxLength={maxLen} />
{/snippet}

{#if hasField}
  <Field
    {id} {label} {hideLabel} {badge} {required} {disabled} {description} {helperText} {successMessage}
    {layout} {layoutConfig} {interactiveLabel} {auxiliaryContentPosition}
    errorMessage={validation.errorMessage}
    trailingAuxiliaryContent={showCharacterCount && maxLen != null ? count : undefined}
  >
    {#snippet children(ctx)}{@render control(ctx)}{/snippet}
  </Field>
{:else}
  {@render control(outerField)}
{/if}
