<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { XSmallIcon } from "../icons/generated.js";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    label: string;
    variant?: "default" | "brand" | "positive" | "warning" | "critical" | (string & {}) | undefined;
    size?: "xs" | "sm" | "md" | undefined;
    selected?: boolean | undefined;
    disabled?: boolean | undefined;
    removable?: boolean | undefined;
    onchange?: ((selected: boolean) => void ) | undefined;
    onremove?: (() => void ) | undefined;
  }

  let {
    label,
    variant = "default",
    size = "sm",
    selected = $bindable(false),
    disabled = false,
    removable = false,
    class: className = "",
    onchange,
    onremove,
    ...rest
  }: Props = $props();

  function toggle() {
    if (disabled) return;
    selected = !selected;
    onchange?.(selected);
  }
</script>

<div
  data-mana-component="tag"
  data-variant={variant}
  data-size={size}
  data-selected={selected ? "true" : undefined}
  data-disabled={disabled ? "true" : undefined}
  role="option"
  aria-selected={selected ? "true" : "false"}
  tabindex={disabled ? -1 : 0}
  class={cx(className)}
  onclick={toggle}
  onkeydown={(e) => {
    if (disabled) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    } else if ((e.key === "Backspace" || e.key === "Delete") && removable) {
      e.preventDefault();
      onremove?.();
    }
  }}
  {...rest}
>
  <span class="mana-text-body-sm-medium">{label}</span>
  {#if removable}
    <button
      type="button"
      class="mana-tag-remove"
      aria-label="Remove {label}"
      {disabled}
      onclick={(e) => {
        e.stopPropagation();
        if (!disabled) onremove?.();
      }}
    >
      <XSmallIcon size="xxs" />
    </button>
  {/if}
</div>
