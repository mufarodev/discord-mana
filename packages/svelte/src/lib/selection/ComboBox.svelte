<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { floating, portal } from "../actions.js";
  import ListBox, { type ListOptionItem } from "./ListBox.svelte";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    options: readonly ListOptionItem[];
    value?: string;
    placeholder?: string;
    disabled?: boolean;
    fullWidth?: boolean;
    onchange?: (value: string, item: ListOptionItem) => void;
  }

  let {
    options,
    value = $bindable(""),
    placeholder = "Search…",
    disabled = false,
    fullWidth = false,
    class: className = "",
    onchange,
    ...rest
  }: Props = $props();

  let isOpen = $state(false);
  let query = $state("");
  let fieldEl = $state<HTMLDivElement | null>(null);
  let dropdownEl = $state<HTMLDivElement | null>(null);

  let selectedLabel = $derived(options.find((o) => o.value === value)?.label ?? "");
  let inputValue = $derived(isOpen ? query : selectedLabel);
  let filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  });

  $effect(() => {
    if (!isOpen || typeof document === "undefined") return;
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node | null;
      if (!t || fieldEl?.contains(t) || dropdownEl?.contains(t)) return;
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

<div
  data-mana-component="combobox"
  data-full-width={fullWidth ? "true" : undefined}
  class={cx(className)}
  {...rest}
>
  <div
    bind:this={fieldEl}
    class="mana-input-field-wrapper"
    data-mana-component="text-input"
    data-disabled={disabled ? "true" : undefined}
  >
    <input
      type="text"
      role="combobox"
      aria-expanded={isOpen ? "true" : "false"}
      aria-autocomplete="list"
      class="mana-text-input-native"
      {placeholder}
      {disabled}
      value={inputValue}
      onfocus={() => {
        if (!disabled) {
          query = "";
          isOpen = true;
        }
      }}
      oninput={(e) => {
        query = e.currentTarget.value;
        isOpen = true;
      }}
    />
  </div>
</div>

{#if isOpen}
  <div
    bind:this={dropdownEl}
    use:portal
    use:floating={{ anchor: fieldEl, placement: "bottom-start", spacing: 4, matchWidth: true }}
    class="mana-select-dropdown mana-floating-layer"
  >
    <ListBox
      items={filtered}
      {value}
      emptyText="No matches"
      onchange={(v, item) => {
        value = v;
        query = item.label;
        isOpen = false;
        onchange?.(v, item);
      }}
    />
  </div>
{/if}
