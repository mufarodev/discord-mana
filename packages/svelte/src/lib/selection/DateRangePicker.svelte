<script lang="ts">
  /** Port of React `DateRangePicker`: Field > date-range-picker > InputField + two-month RangeCalendar layer. */
  import { cx } from "@mana/core";
  import { getManaContext } from "../context.js";
  import IconButton from "../buttons/IconButton.svelte";
  import { CalendarIcon } from "../icons/generated.js";
  import Field from "../primitives/Field.svelte";
  import FloatingLayer from "../primitives/FloatingLayer.svelte";
  import InputField from "../primitives/InputField.svelte";
  import Text from "../primitives/Text.svelte";
  import type { FieldProps } from "../primitives/fieldContext.js";
  import RangeCalendar from "./RangeCalendar.svelte";

  interface Props extends FieldProps {
    start?: string | undefined;
    end?: string | undefined;
    min?: string | undefined;
    max?: string | undefined;
    fullWidth?: boolean | undefined;
    class?: string | undefined;
    onchange?: ((range: { start: string; end: string }) => void) | undefined;
  }

  let {
    id, label, hideLabel, badge, required, disabled, description, helperText, errorMessage, successMessage,
    layout, layoutConfig, interactiveLabel, auxiliaryContentPosition,
    start = $bindable(""),
    end = $bindable(""),
    min,
    max,
    fullWidth = false,
    class: className,
    onchange,
  }: Props = $props();

  const { i18n } = $derived(getManaContext());
  let open = $state(false);
  let anchorEl = $state<HTMLDivElement | null>(null);
</script>

{#snippet control()}
  <div data-mana-component="date-range-picker" class={cx(className)}>
    <div bind:this={anchorEl} style="max-width: {fullWidth ? 'none' : '360px'}; width: 100%;">
      <InputField {fullWidth} {disabled} hasError={Boolean(errorMessage)}>
        <div class="mana-datepicker-input-row">
          <Text tag="span" variant="body-sm/normal" color={start && end ? "text-default" : "input-placeholder-text-default"}>
            {start && end ? `${start} – ${end}` : "YYYY-MM-DD – YYYY-MM-DD"}
          </Text>
          <IconButton aria-label={i18n.DATE_INPUT_OPEN_CALENDAR_LABEL} icon={CalendarIcon} {disabled} onclick={() => (open = !open)} />
        </div>
      </InputField>
    </div>

    <FloatingLayer {open} onOpenChange={(v) => { open = v; }} anchor={anchorEl} placement="bottom-start" spacing={4} transition="dropdown">
      {#snippet layer()}
        <div class="mana-datepicker-dialog">
          <RangeCalendar bind:start bind:end {min} {max} {disabled} visibleMonths={2} onchange={(r) => onchange?.(r)} />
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
