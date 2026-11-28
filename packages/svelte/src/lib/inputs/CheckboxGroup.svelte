<script module lang="ts">
  export interface CheckboxOptionItem {
    value: string;
    label: string;
    description?: string | undefined;
    disabled?: boolean | undefined;
  }
</script>

<script lang="ts">
  /** Port of React `CheckboxGroup`. */
  import Field from "../primitives/Field.svelte";
  import type { FieldProps } from "../primitives/fieldContext.js";
  import Checkbox from "./Checkbox.svelte";

  interface Props extends FieldProps {
    options: readonly CheckboxOptionItem[];
    values?: string[] | undefined;
    "aria-label"?: string | undefined;
    "aria-labelledby"?: string | undefined;
    onchange?: ((values: string[]) => void) | undefined;
  }

  let {
    id, label, hideLabel, badge, required, disabled, description, helperText, errorMessage, successMessage,
    layout, layoutConfig, interactiveLabel, auxiliaryContentPosition,
    options,
    values = $bindable([]),
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    onchange,
  }: Props = $props();

  function toggle(v: string, checked: boolean) {
    values = checked ? [...values, v] : values.filter((x) => x !== v);
    onchange?.(values);
  }
</script>

<Field
  {id} {label} {hideLabel} {badge} {required} {disabled} {description} {helperText} {errorMessage} {successMessage}
  {layout} {layoutConfig} {interactiveLabel} {auxiliaryContentPosition}
  role="group"
>
  <div data-mana-component="checkbox-group" role="group" aria-label={ariaLabel} aria-labelledby={ariaLabelledBy}>
    {#each options as opt (opt.value)}
      <Checkbox
        value={opt.value}
        label={opt.label}
        description={opt.description}
        disabled={disabled || opt.disabled}
        checked={values.includes(opt.value)}
        onchange={(c) => toggle(opt.value, c)}
      />
    {/each}
  </div>
</Field>
