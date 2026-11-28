<script lang="ts">
  /** Port of React `DatePicker`: Field > date-picker > InputField(datepicker-input-row) + calendar FloatingLayer. */
  import { cx } from "@mana/core";
  import { getManaContext } from "../context.js";
  import IconButton from "../buttons/IconButton.svelte";
  import { CalendarIcon } from "../icons/generated.js";
  import Field from "../primitives/Field.svelte";
  import FloatingLayer from "../primitives/FloatingLayer.svelte";
  import InputField from "../primitives/InputField.svelte";
  import type { FieldProps } from "../primitives/fieldContext.js";
  import Calendar from "./Calendar.svelte";

  interface Props extends FieldProps {
    value?: string | undefined;
    min?: string | undefined;
    max?: string | undefined;
    placeholder?: string | undefined;
    /** Wider field for date+time pickers. */
    granularity?: "day" | "minute" | undefined;
    class?: string | undefined;
    onchange?: ((value: string) => void) | undefined;
  }

  let {
    id, label, hideLabel, badge, required, disabled, description, helperText, errorMessage, successMessage,
    layout, layoutConfig, interactiveLabel, auxiliaryContentPosition,
    value = $bindable(""),
    min,
    max,
    placeholder = "YYYY-MM-DD",
    granularity = "day",
    class: className,
    onchange,
  }: Props = $props();

  const { i18n } = $derived(getManaContext());
  let open = $state(false);
  let anchorEl = $state<HTMLDivElement | null>(null);
</script>

{#snippet control()}
  <div data-mana-component="date-picker" class={cx(className)}>
    <div bind:this={anchorEl} style="max-width: {granularity === 'minute' ? '320px' : '180px'}; width: 100%;">
      <InputField {disabled} hasError={Boolean(errorMessage)}>
        <div class="mana-datepicker-input-row">
          <input
            type="text"
            class="mana-text-input-native"
            {placeholder}
            {disabled}
            aria-label={label ?? placeholder}
            bind:value
            onchange={() => onchange?.(value)}
          />
          <IconButton
            aria-label={i18n.DATE_INPUT_OPEN_CALENDAR_LABEL}
            icon={CalendarIcon}
            {disabled}
            onclick={() => (open = !open)}
          />
        </div>
      </InputField>
    </div>

    <FloatingLayer
      {open}
      onOpenChange={(v) => { open = v; }}
      anchor={anchorEl}
      placement="bottom-start"
      spacing={4}
      transition="dropdown"
    >
      {#snippet layer()}
        <div class="mana-datepicker-dialog">
          <Calendar
            {value}
            {min}
            {max}
            {disabled}
            onchange={(iso) => {
              value = iso;
              open = false;
              onchange?.(iso);
            }}
          />
        </div>
      {/snippet}
    </FloatingLayer>
  </div>
{/snippet}

{#if label || description || errorMessage}
  <Field {id} {label} {hideLabel} {badge} {required} {disabled} {description} {helperText} {errorMessage} {successMessage} {layout} {layoutConfig} {interactiveLabel} {auxiliaryContentPosition}>
    {@render control()}
  </Field>
{:else}
  {@render control()}
{/if}
