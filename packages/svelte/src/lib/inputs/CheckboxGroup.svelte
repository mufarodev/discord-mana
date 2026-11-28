<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import Checkbox from "./Checkbox.svelte";

  export interface CheckboxOptionItem {
    value: string;
    label: string;
    description?: string | undefined;
    disabled?: boolean | undefined;
  }

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    options: readonly CheckboxOptionItem[];
    values?: string[] | undefined;
    disabled?: boolean | undefined;
    onchange?: ((values: string[]) => void ) | undefined;
  }

  let {
    options,
    values = $bindable<string[]>([]),
    disabled = false,
    class: className = "",
    onchange,
    ...rest
  }: Props = $props();

  function toggleValue(val: string, nextChecked: boolean) {
    const set = new Set(values);
    if (nextChecked) set.add(val);
    else set.delete(val);
    values = Array.from(set);
    onchange?.(values);
  }
</script>

<div data-mana-component="checkbox-group" role="group" class={cx(className)} {...rest}>
  {#each options as opt (opt.value)}
    <Checkbox
      checked={values.includes(opt.value)}
      disabled={disabled || Boolean(opt.disabled)}
      label={opt.label}
      description={opt.description}
      onchange={(c) => toggleValue(opt.value, c)}
    />
  {/each}
</div>
