<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { floating, portal } from "../actions.js";
  import { XSmallIcon } from "../icons/generated.js";
  import ListBox, { type ListOptionItem } from "./ListBox.svelte";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    options: readonly ListOptionItem[];
    value?: string;
    query?: string;
    placeholder?: string;
    emptyText?: string;
    loading?: boolean;
    disabled?: boolean;
    clearable?: boolean;
    fullWidth?: boolean;
    scrollable?: boolean;
    maxVisibleItems?: number;
    filter?: ((item: ListOptionItem, query: string) => boolean) | false;
    onchange?: (value: string, item: ListOptionItem | null) => void;
    onquerychange?: (query: string) => void;
    option?: Snippet<[{ item: ListOptionItem; selected: boolean; active: boolean; index: number }]>;
    empty?: Snippet;
    footer?: Snippet;
  }

  let {
    options,
    value = $bindable(""),
    query = $bindable(""),
    placeholder = "Search…",
    emptyText = "No matches",
    loading = false,
    disabled = false,
    clearable = false,
    fullWidth = false,
    scrollable = false,
    maxVisibleItems,
    filter,
    class: className = "",
    onchange,
    onquerychange,
    option,
    empty,
    footer,
    ...rest
  }: Props = $props();

  let isOpen = $state(false);
  let fieldEl = $state<HTMLDivElement | null>(null);
  let dropdownEl = $state<HTMLDivElement | null>(null);

  let selectedLabel = $derived(options.find((o) => o.value === value)?.label ?? "");
  let inputValue = $derived(isOpen ? query : selectedLabel);
  let filtered = $derived.by(() => {
    if (filter === false) return options;
    const q = query.trim().toLowerCase();
    if (!q) return options;
    if (typeof filter === "function") return options.filter((o) => filter(o, query));
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (typeof o.description === "string" && o.description.toLowerCase().includes(q)),
    );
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
          if (filter !== false) query = "";
          isOpen = true;
        }
      }}
      oninput={(e) => {
        query = e.currentTarget.value;
        isOpen = true;
        onquerychange?.(query);
      }}
      onkeydown={(e) => {
        if (e.key === "Escape") {
          isOpen = false;
        } else if (e.key === "ArrowDown" && !isOpen) {
          isOpen = true;
        }
      }}
    />
    {#if clearable && (value || query) && !disabled}
      <button
        type="button"
        class="mana-select-clear"
        aria-label="Clear selection"
        onclick={(e) => {
          e.stopPropagation();
          value = "";
          query = "";
          onquerychange?.("");
          onchange?.("", null);
        }}
      >
        <XSmallIcon size="xs" />
      </button>
    {/if}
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
      {emptyText}
      {loading}
      {scrollable}
      {maxVisibleItems}
      {option}
      {empty}
      {footer}
      onchange={(v, item) => {
        value = v;
        query = item.label;
        isOpen = false;
        onchange?.(v, item);
      }}
    />
  </div>
{/if}
