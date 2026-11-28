<script lang="ts">
  import { tick, type Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { floating, portal } from "../actions.js";
  import { XSmallIcon } from "../icons/generated.js";
  import ListBox, { type ListOptionItem } from "./ListBox.svelte";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    options: readonly ListOptionItem[];
    value?: string | undefined;
    query?: string | undefined;
    placeholder?: string | undefined;
    emptyText?: string | undefined;
    loading?: boolean | undefined;
    disabled?: boolean | undefined;
    clearable?: boolean | undefined;
    fullWidth?: boolean | undefined;
    scrollable?: boolean | undefined;
    maxVisibleItems?: number | undefined;
    filter?: (((item: ListOptionItem, query: string) => boolean) | false) | undefined;
    onchange?: (((value: string, item: ListOptionItem | null) => void) ) | undefined;
    onquerychange?: (((query: string) => void) ) | undefined;
    leading?: Snippet<[{ selected: ListOptionItem | null; open: boolean }]> | undefined;
    selectedOption?: Snippet<[ListOptionItem]> | undefined;
    option?: Snippet<[{ item: ListOptionItem; selected: boolean; active: boolean; index: number }]> | undefined;
    empty?: Snippet | undefined;
    footer?: Snippet | undefined;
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
    leading,
    selectedOption,
    option,
    empty,
    footer,
    ...rest
  }: Props = $props();

  let isOpen = $state(false);
  let fieldEl = $state<HTMLDivElement | null>(null);
  let inputEl = $state<HTMLInputElement | null>(null);
  let dropdownEl = $state<HTMLDivElement | null>(null);

  let selected = $derived(options.find((o) => o.value === value) ?? null);
  let selectedLabel = $derived(selected?.label ?? "");
  let inputValue = $derived(isOpen ? query : selectedLabel);
  let showClosedDisplay = $derived(!isOpen && Boolean(selected) && Boolean(selectedOption));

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

  async function openAndFocus() {
    if (disabled) return;
    if (filter !== false) query = "";
    isOpen = true;
    await tick();
    inputEl?.focus();
  }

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
    {#if showClosedDisplay && selected && selectedOption}
      <div
        class="mana-combobox-trigger-display"
        role="combobox"
        aria-expanded="false"
        aria-controls={undefined}
        aria-haspopup="listbox"
        tabindex={disabled ? -1 : 0}
        onclick={openAndFocus}
        onkeydown={(e) => {
          if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
            e.preventDefault();
            void openAndFocus();
          }
        }}
      >
        {@render selectedOption(selected)}
      </div>
    {:else}
      {#if leading}
        <span class="mana-combobox-leading">
          {@render leading({ selected, open: isOpen })}
        </span>
      {/if}
      <input
        bind:this={inputEl}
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
    {/if}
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
