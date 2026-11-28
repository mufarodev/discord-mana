<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { MinusIcon, PlusSmallIcon } from "../icons/generated.js";

  interface Props extends Omit<HTMLInputAttributes, "size" | "value" | "min" | "max" | "step" | "onchange"> {
    value?: number | undefined;
    min?: number | undefined;
    max?: number | undefined;
    step?: number | undefined;
    size?: "sm" | "md" | undefined;
    onchange?: ((value: number) => void ) | undefined;
  }

  let {
    value = $bindable(0),
    min,
    max,
    step = 1,
    size = "md",
    disabled = false,
    class: className = "",
    onchange,
    ...rest
  }: Props = $props();

  function stepBy(delta: number) {
    if (disabled) return;
    const raw = (Number(value) || 0) + delta * step;
    const clamped = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, raw));
    value = Number(clamped.toFixed(6));
    onchange?.(value);
  }
</script>

<div
  class={cx("mana-input-field-wrapper", className)}
  data-mana-component="text-input"
  data-size={size}
  data-disabled={disabled ? "true" : undefined}
  data-has-leading="true"
  data-has-trailing="true"
>
  <button
    type="button"
    class="mana-text-input-icon mana-text-input-accessory"
    aria-label="Decrement"
    {disabled}
    onclick={() => stepBy(-1)}
  >
    <MinusIcon size="xs" />
  </button>
  <input
    type="number"
    {min}
    {max}
    {step}
    {disabled}
    class="mana-text-input-native"
    bind:value
    onchange={() => onchange?.(Number(value))}
    {...rest}
  />
  <button
    type="button"
    class="mana-text-input-icon mana-text-input-accessory"
    aria-label="Increment"
    {disabled}
    onclick={() => stepBy(1)}
  >
    <PlusSmallIcon size="xs" />
  </button>
</div>
