<script lang="ts">
  /** Port of React `Switch` (Field with horizontal layout when a label / description / error is given). */
  import Field from "../primitives/Field.svelte";
  import type { FieldProps } from "../primitives/fieldContext.js";
  import { getFieldContext } from "../primitives/fieldContext.js";

  const SWITCH_X_1 = "M4.10585 5.3837L5.37864 4.11091L11.884 10.61632L10.6112 11.88912L4.10585 5.3837Z";
  const SWITCH_X_2 = "M10.61632 4.11091L11.88912 5.3837L5.3837 11.88912L4.11091 10.61632L10.61632 4.11091Z";
  const SWITCH_CHECK_1 = "M6.31649 11.88304L5.0437 10.61032L11.44792 4.20604L12.72072 5.47883L6.31649 11.88304Z";
  const SWITCH_CHECK_2 = "M3.26914 8.87224L4.54194 7.59943L7.5588 10.61632L6.28601 11.88912L3.26914 8.87224Z";

  interface Props extends FieldProps {
    checked?: boolean | undefined;
    displayOnly?: boolean | undefined;
    hasIcon?: boolean | undefined;
    describedBy?: string | undefined;
    labelledBy?: string | undefined;
    "aria-label"?: string | undefined;
    class?: string | undefined;
    onchange?: ((checked: boolean) => void) | undefined;
    el?: HTMLButtonElement | null | undefined;
  }

  let {
    id, label, hideLabel, badge, required, disabled, description, helperText, errorMessage, successMessage,
    layout, layoutConfig, interactiveLabel, auxiliaryContentPosition,
    checked = $bindable(false),
    displayOnly = false,
    hasIcon = false,
    describedBy,
    labelledBy,
    "aria-label": ariaLabel,
    el = $bindable(null),
    onchange,
  }: Props = $props();

  let pressed = $state(false);
  const hasField = $derived(Boolean(label || description || errorMessage));
  const outerField = getFieldContext();

  function toggle() {
    if (disabled || displayOnly) return;
    checked = !checked;
    onchange?.(checked);
  }
</script>

{#snippet control(ctx: { controlId?: string | undefined; labelId?: string | undefined; describedById?: string | undefined } | undefined)}
  <button
    bind:this={el}
    id={ctx?.controlId}
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    aria-labelledby={labelledBy ?? ctx?.labelId}
    aria-describedby={describedBy ?? ctx?.describedById}
    {disabled}
    data-size="md"
    data-mana-component="switch"
    data-checked={checked ? "true" : undefined}
    data-disabled={disabled ? "true" : undefined}
    onpointerdown={() => !disabled && (pressed = true)}
    onpointerup={() => (pressed = false)}
    onpointerleave={() => (pressed = false)}
    onclick={toggle}
  >
    <svg class="mana-switch-thumb-svg" viewBox="0 0 24 24" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
      <rect
        class="mana-switch-thumb-rect"
        x={pressed ? 2 : 4}
        y={pressed ? 6 : 4}
        width={pressed ? 20 : 16}
        height={pressed ? 12 : 16}
        rx={pressed ? 6 : 8}
      />
      {#if hasIcon}
        <svg viewBox="0 0 24 24" fill="none">
          <g transform="translate(4 4)">
            <path class="mana-switch-thumb-icon" d={checked ? SWITCH_CHECK_1 : SWITCH_X_1} />
            <path class="mana-switch-thumb-icon" d={checked ? SWITCH_CHECK_2 : SWITCH_X_2} />
          </g>
        </svg>
      {/if}
    </svg>
  </button>
{/snippet}

{#if hasField}
  <Field
    {id} {label} {hideLabel} {badge} {required} {disabled} {description} {helperText} {errorMessage} {successMessage}
    layout={layout ?? "horizontal"} {layoutConfig} {interactiveLabel} {auxiliaryContentPosition}
  >
    {#snippet children(ctx)}{@render control(ctx)}{/snippet}
  </Field>
{:else}
  {@render control(outerField)}
{/if}
