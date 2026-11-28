<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { floating, portal } from "../actions.js";
  import { CalendarIcon } from "../icons/generated.js";
  import Calendar from "./Calendar.svelte";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    value?: string | undefined;
    min?: string | undefined;
    max?: string | undefined;
    placeholder?: string | undefined;
    disabled?: boolean | undefined;
    onchange?: ((value: string) => void ) | undefined;
  }

  let {
    value = $bindable(""),
    min,
    max,
    placeholder = "YYYY-MM-DD",
    disabled = false,
    class: className = "",
    onchange,
    ...rest
  }: Props = $props();

  let isOpen = $state(false);
  let rowEl = $state<HTMLDivElement | null>(null);
  let popupEl = $state<HTMLDivElement | null>(null);

  $effect(() => {
    if (!isOpen || typeof document === "undefined") return;
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node | null;
      if (!t || rowEl?.contains(t) || popupEl?.contains(t)) return;
      isOpen = false;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") isOpen = false;
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  });
</script>

<div data-mana-component="date-picker" class={cx(className)} {...rest}>
  <div
    bind:this={rowEl}
    class="mana-input-field-wrapper mana-datepicker-input-row"
    data-disabled={disabled ? "true" : undefined}
  >
    <input
      type="text"
      class="mana-text-input-native"
      {placeholder}
      {disabled}
      aria-label={placeholder}
      bind:value
      onchange={() => onchange?.(value)}
    />
    <button
      type="button"
      class="mana-text-input-icon mana-text-input-accessory"
      aria-label="Open calendar"
      {disabled}
      onclick={() => { if (!disabled) isOpen = !isOpen; }}
    >
      <CalendarIcon size="xs" />
    </button>
  </div>
</div>

{#if isOpen}
  <div
    bind:this={popupEl}
    use:portal
    use:floating={{ anchor: rowEl, placement: "bottom-start", spacing: 6 }}
    class="mana-datepicker-dialog mana-floating-layer"
    role="dialog"
  >
    <Calendar
      {value}
      {min}
      {max}
      {disabled}
      onchange={(iso) => {
        value = iso;
        isOpen = false;
        onchange?.(iso);
      }}
    />
  </div>
{/if}
