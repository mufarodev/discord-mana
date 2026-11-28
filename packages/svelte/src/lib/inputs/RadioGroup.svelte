<script module lang="ts">
  export interface RadioOptionItem<V extends string = string> {
    value: V;
    name: string;
    /** @deprecated Use `desc`. */
    description?: string | undefined;
    desc?: string | undefined;
    disabled?: boolean | undefined;
  }
</script>

<script lang="ts" generics="T extends string = string">
  /** Port of React `BaseRadioGroup`. */
  import Field from "../primitives/Field.svelte";
  import Text from "../primitives/Text.svelte";
  import type { FieldProps } from "../primitives/fieldContext.js";

  interface Props extends FieldProps {
    options: readonly RadioOptionItem<T>[];
    value?: T | undefined;
    "aria-label"?: string | undefined;
    "aria-labelledby"?: string | undefined;
    onchange?: ((value: T) => void) | undefined;
  }

  let {
    id, label, hideLabel, badge, required, disabled, description, helperText, errorMessage, successMessage,
    layout, layoutConfig, interactiveLabel, auxiliaryContentPosition,
    options,
    value = $bindable<T>("" as T),
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    onchange,
  }: Props = $props();

  const groupName = `mana-radio-${Math.random().toString(36).slice(2, 9)}`;
  const current = $derived(value || options[0]?.value);

  function select(next: T) {
    if (disabled) return;
    value = next;
    onchange?.(next);
  }
</script>

<Field
  {id} {label} {hideLabel} {badge} {required} {disabled} {description} {helperText} {errorMessage} {successMessage}
  {layout} {layoutConfig} {interactiveLabel} {auxiliaryContentPosition}
  role="radiogroup"
>
  <div data-mana-component="BaseRadioGroup" role="radiogroup" aria-label={ariaLabel} aria-labelledby={ariaLabelledBy}>
    {#each options as opt (opt.value)}
      {@const isSelected = current === opt.value}
      {@const isDisabled = Boolean(disabled || opt.disabled)}
      <label class="mana-radio-item" data-selected={isSelected ? "true" : undefined} data-disabled={isDisabled ? "true" : undefined}>
        <input
          type="radio"
          name={groupName}
          value={opt.value}
          checked={isSelected}
          disabled={isDisabled}
          onchange={() => !isDisabled && select(opt.value)}
          class="mana-hidden-visually"
        />
        <span
          class="mana-radio-indicator"
          data-checked={isSelected ? "true" : undefined}
          data-disabled={isDisabled ? "true" : undefined}
          aria-hidden="true"
        ></span>
        <span style="display: flex; flex-direction: column; gap: 2px; flex: 1;">
          <span style="display: inline-flex; align-items: center; gap: 6px;">
            <Text tag="span" variant="body-md/medium" color="text-strong">{opt.name}</Text>
          </span>
          {#if opt.desc ?? opt.description}
            <Text tag="span" variant="body-sm/normal" color="text-subtle">{opt.desc ?? opt.description}</Text>
          {/if}
        </span>
      </label>
    {/each}
  </div>
</Field>
