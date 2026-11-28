<script lang="ts">
  /** Port of React `Checkbox` (label wrapping a visually-hidden input + animated box). */
  import type { Snippet } from "svelte";
  import { untrack } from "svelte";
  import Text from "../primitives/Text.svelte";
  import { CheckmarkSmallBoldIcon } from "../icons/generated.js";

  interface Props {
    checked?: boolean | undefined;
    /** Shown as a partial state (the box renders the dot instead of the checkmark). */
    indeterminate?: boolean | undefined;
    disabled?: boolean | undefined;
    displayOnly?: boolean | undefined;
    label?: string | undefined;
    description?: string | undefined;
    labeledBy?: string | undefined;
    leadingIcon?: Snippet | undefined;
    value?: string | undefined;
    labelType?: "primary" | "secondary" | undefined;
    usageVariant?: "single" | "indicator" | undefined;
    class?: string | undefined;
    onchange?: ((checked: boolean, value?: string) => void) | undefined;
  }

  let {
    checked = $bindable(false),
    disabled = false,
    displayOnly = false,
    label,
    description,
    labeledBy,
    leadingIcon,
    value,
    labelType = "primary",
    usageVariant = "single",
    class: className,
    onchange,
  }: Props = $props();

  const id = `mana-checkbox-${Math.random().toString(36).slice(2, 9)}`;
  let anim = $state<"in" | "out" | undefined>(undefined);
  let first = true;

  $effect(() => {
    const isChecked = checked;
    if (first) {
      first = false;
      return;
    }
    untrack(() => (anim = isChecked ? "in" : "out"));
  });

  function toggle() {
    if (disabled || displayOnly) return;
    checked = !checked;
    onchange?.(checked, value);
  }
</script>

<label
  data-mana-component="checkbox"
  data-selected={checked ? "true" : undefined}
  data-disabled={disabled ? "true" : undefined}
  data-usage-variant={usageVariant}
  data-anim={anim}
  class={className}
  for={displayOnly ? undefined : id}
>
  {#if !displayOnly}
    <input {id} type="checkbox" {checked} {disabled} {value} aria-labelledby={labeledBy} onchange={toggle} class="mana-hidden-visually" />
  {/if}
  <span class="mana-checkbox-box" aria-hidden="true">
    <svg class="mana-checkbox-dot-svg" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle class="mana-checkbox-dot" cx="10" cy="10" r="1.1" fill="currentColor" />
    </svg>
    <CheckmarkSmallBoldIcon class="mana-checkbox-stroke" size="sm" color="currentColor" />
  </span>
  {#if label || description || leadingIcon}
    <span style="display: flex; flex-direction: column; gap: 2px;">
      <span style="display: inline-flex; align-items: center; gap: 6px;">
        {#if leadingIcon}{@render leadingIcon()}{/if}
        {#if label}
          <Text tag="span" variant="body-sm/medium" color={labelType === "secondary" ? "text-subtle" : "text-default"}>{label}</Text>
        {/if}
      </span>
      {#if description}
        <Text tag="span" variant="body-xs/normal" color="text-subtle">{description}</Text>
      {/if}
    </span>
  {/if}
</label>
