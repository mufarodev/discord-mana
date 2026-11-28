<script lang="ts">
  /** Port of React `Field`: label / description / control / helper-error row with ids wired through context. */
  import type { Component, Snippet } from "svelte";
  import { setContext } from "svelte";
  import { cx } from "@mana/core";
  import type { ManaIconProps } from "../icons/makeIcon.js";
  import HiddenVisually from "../HiddenVisually.svelte";
  import Badge from "./Badge.svelte";
  import Text from "./Text.svelte";
  import { FIELD_CONTEXT, type FieldContextValue } from "./fieldContext.js";

  interface Props {
    id?: string | undefined;
    label?: string | undefined;
    hideLabel?: boolean | undefined;
    required?: boolean | undefined;
    disabled?: boolean | undefined;
    description?: string | undefined;
    helperText?: string | undefined;
    errorMessage?: string | undefined;
    successMessage?: string | undefined;
    role?: "group" | "radiogroup" | (string & {}) | undefined;
    layout?: "vertical" | "horizontal" | "horizontal-responsive" | undefined;
    layoutConfig?: { horizontalControlColumnWidth?: string } | undefined;
    badge?: string | undefined;
    icon?: Component<ManaIconProps> | null | undefined;
    interactiveLabel?: boolean | undefined;
    auxiliaryContentPosition?: "under-control" | "under-label" | undefined;
    /** Rendered next to the status message (e.g. a character count). */
    trailingAuxiliaryContent?: Snippet | undefined;
    class?: string | undefined;
    children?: Snippet<[FieldContextValue]> | undefined;
  }

  let {
    id,
    label,
    hideLabel = false,
    required,
    disabled,
    description,
    helperText,
    errorMessage,
    successMessage,
    role,
    layout = "vertical",
    layoutConfig,
    badge,
    icon: Icon,
    interactiveLabel = false,
    auxiliaryContentPosition = "under-control",
    trailingAuxiliaryContent,
    class: className,
    children,
  }: Props = $props();

  const autoId = `mana-field-${Math.random().toString(36).slice(2, 9)}`;
  const controlId = $derived(id ?? autoId);
  const labelId = $derived(label ? `${controlId}-label` : undefined);
  const descriptionId = $derived(description ? `${controlId}-desc` : undefined);
  const errorMessageId = $derived(errorMessage ? `${controlId}-err` : undefined);
  const helperTextId = $derived(!errorMessage && !successMessage && helperText ? `${controlId}-help` : undefined);
  const describedByIds = $derived(
    [descriptionId, errorMessageId, helperTextId].filter(Boolean).join(" ") || undefined,
  );
  const isFieldset = $derived(role === "group" || role === "radiogroup");

  const ctx: FieldContextValue = {
    get labelId() { return labelId; },
    get controlId() { return controlId; },
    get describedById() { return describedByIds; },
    get errorMessageId() { return errorMessageId; },
    get helperTextId() { return helperTextId; },
    get descriptionId() { return descriptionId; },
    get disabled() { return disabled; },
    get required() { return required; },
    get hasError() { return Boolean(errorMessage); },
  };
  setContext(FIELD_CONTEXT, ctx);
</script>

{#snippet labelEl()}
  {#if label}
    <Text
      aria-hidden={isFieldset ? true : undefined}
      data-interactive={interactiveLabel ? "true" : undefined}
      id={isFieldset ? undefined : labelId}
      tag={isFieldset ? "span" : "label"}
      variant="body-md/medium"
      color="text-strong"
      for={isFieldset ? undefined : controlId}
      class="mana-field-label"
    >
      {#if Icon}<Icon size="xs" aria-hidden="true" />{/if}
      {label}
      {#if required}
        <Text tag="span" aria-hidden="true" variant="body-md/normal" color="text-feedback-critical">*</Text>
      {/if}
      {#if badge}<Badge type={badge} variant="primary" />{/if}
    </Text>
  {/if}
{/snippet}

{#snippet auxiliaryEl()}
  {#if errorMessage || successMessage || helperText || trailingAuxiliaryContent}
    <div class="mana-field-auxiliary">
      {#if errorMessage}
        <Text id={errorMessageId} role="alert" variant="body-xs/normal" color="text-feedback-critical" class="mana-field-status mana-field-status--error">{errorMessage}</Text>
      {:else if successMessage}
        <Text variant="body-xs/normal" color="text-feedback-positive" class="mana-field-status mana-field-status--success">{successMessage}</Text>
      {:else if helperText}
        <Text id={helperTextId} variant="body-xs/normal" color="text-subtle" class="mana-field-status mana-field-status--helper">{helperText}</Text>
      {:else}
        <span></span>
      {/if}
      {#if trailingAuxiliaryContent}{@render trailingAuxiliaryContent()}{/if}
    </div>
  {/if}
{/snippet}

{#snippet body()}
  {#if isFieldset && label}
    <legend id={labelId}><HiddenVisually>{label}</HiddenVisually></legend>
  {/if}
  {#if label && hideLabel}
    <HiddenVisually>{@render labelEl()}</HiddenVisually>
  {/if}
  {#if (label && !hideLabel) || description}
    <div class="mana-field-label-container">
      {#if !hideLabel}{@render labelEl()}{/if}
      {#if description}
        <Text variant="body-sm/normal" color="text-subtle" id={descriptionId}>{description}</Text>
      {/if}
      {#if auxiliaryContentPosition === "under-label"}{@render auxiliaryEl()}{/if}
    </div>
  {/if}
  <div class="mana-field-control">
    {@render children?.(ctx)}
    {#if auxiliaryContentPosition === "under-control"}{@render auxiliaryEl()}{/if}
  </div>
{/snippet}

{#if isFieldset}
  <fieldset
    {role}
    class={cx("mana-field-container", className)}
    data-layout={layout}
    data-has-description={description ? "true" : undefined}
    data-disabled={disabled ? "true" : undefined}
    aria-describedby={describedByIds}
    aria-required={required ? true : undefined}
    {disabled}
    style={layoutConfig?.horizontalControlColumnWidth
      ? `--custom-field-horizontal-control-width: ${layoutConfig.horizontalControlColumnWidth}`
      : undefined}
  >
    {@render body()}
  </fieldset>
{:else}
  <div
    {role}
    class={cx("mana-field-container", className)}
    data-layout={layout}
    data-has-description={description ? "true" : undefined}
    data-disabled={disabled ? "true" : undefined}
    style={layoutConfig?.horizontalControlColumnWidth
      ? `--custom-field-horizontal-control-width: ${layoutConfig.horizontalControlColumnWidth}`
      : undefined}
  >
    {@render body()}
  </div>
{/if}
