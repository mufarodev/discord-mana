<script lang="ts">
  /** Port of React `NumberInput`: TextInput type=number with decrement / increment buttons. */
  import type { HTMLInputAttributes } from "svelte/elements";
  import IconButton from "../buttons/IconButton.svelte";
  import { MinusIcon, PlusSmallIcon } from "../icons/generated.js";
  import type { FieldProps } from "../primitives/fieldContext.js";
  import TextInput from "./TextInput.svelte";

  interface Props extends FieldProps, Omit<HTMLInputAttributes, "size" | "value" | "min" | "max" | "step" | "onchange" | "id" | "required" | "disabled" | "class"> {
    value?: number | undefined;
    min?: number | undefined;
    max?: number | undefined;
    step?: number | undefined;
    size?: "sm" | "md" | "lg" | undefined;
    onchange?: ((value: number) => void) | undefined;
  }

  let { value = $bindable(0), min, max, step = 1, onchange, ...rest }: Props = $props();

  function update(next: number) {
    let clamped = next;
    if (min != null) clamped = Math.max(min, clamped);
    if (max != null) clamped = Math.min(max, clamped);
    value = clamped;
    onchange?.(clamped);
  }
</script>

<TextInput
  {...rest}
  type="number"
  value={String(value)}
  oninput={(v) => {
    const parsed = Number(v);
    if (!Number.isNaN(parsed)) update(parsed);
  }}
>
  {#snippet trailing()}
    <span style="display: inline-flex; gap: 4px;">
      <IconButton aria-label="Decrement" icon={MinusIcon} onclick={() => update(value - step)} />
      <IconButton aria-label="Increment" icon={PlusSmallIcon} onclick={() => update(value + step)} />
    </span>
  {/snippet}
</TextInput>
