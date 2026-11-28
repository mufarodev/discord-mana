<script module lang="ts">
  export interface RadioOptionItem<V extends string = string> {
    value: V;
    name: string;
    description?: string | undefined;
    disabled?: boolean | undefined;
  }
</script>

<script lang="ts" generics="T extends string = string">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    options: readonly RadioOptionItem<T>[];
    value?: T | undefined;
    disabled?: boolean | undefined;
    onchange?: ((value: T) => void ) | undefined;
  }

  let {
    options,
    value = $bindable<T>("" as T),
    disabled = false,
    class: className = "",
    onchange,
    ...rest
  }: Props = $props();

  function select(val: T) {
    value = val;
    onchange?.(val);
  }
</script>

<div data-mana-component="BaseRadioGroup" role="radiogroup" class={cx(className)} {...rest}>
  {#each options as opt, idx (opt.value)}
    {@const isSelected = opt.value === value}
    {@const isDisabled = disabled || Boolean(opt.disabled)}
    <div
      class="mana-radio-item"
      role="radio"
      aria-checked={isSelected ? "true" : "false"}
      aria-disabled={isDisabled ? "true" : undefined}
      data-selected={isSelected ? "true" : undefined}
      data-disabled={isDisabled ? "true" : undefined}
      tabindex={isDisabled ? -1 : isSelected || (!value && idx === 0) ? 0 : -1}
      onclick={() => !isDisabled && select(opt.value)}
      onkeydown={(e) => {
        if (isDisabled) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          select(opt.value);
        } else if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault();
          const enabled = options.filter((o) => !(disabled || o.disabled));
          if (!enabled.length) return;
          const curIdx = enabled.findIndex((o) => o.value === opt.value);
          const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
          const target = enabled[(curIdx + dir + enabled.length) % enabled.length];
          select(target.value);
        }
      }}
    >
      <span class="mana-radio-indicator" data-checked={isSelected ? "true" : undefined} aria-hidden="true"></span>
      <span class="mana-stack" data-direction="vertical" style="gap: var(--space-4);">
        <span class="mana-text-body-md-medium mana-text-default-color">{opt.name}</span>
        {#if opt.description}
          <span class="mana-text-body-sm-normal" style="color: var(--text-subtle);">{opt.description}</span>
        {/if}
      </span>
    </div>
  {/each}
</div>
