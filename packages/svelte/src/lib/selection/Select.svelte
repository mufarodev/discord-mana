<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { floating, portal } from "../actions.js";
  import { ChevronSmallDownIcon, XSmallIcon } from "../icons/generated.js";
  import ListBox, { type ListOptionItem } from "./ListBox.svelte";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    options: readonly ListOptionItem[];
    value?: string | undefined;
    placeholder?: string | undefined;
    emptyText?: string | undefined;
    loading?: boolean | undefined;
    disabled?: boolean | undefined;
    readonly?: boolean | undefined;
    clearable?: boolean | undefined;
    fullWidth?: boolean | undefined;
    scrollable?: boolean | undefined;
    maxVisibleItems?: number | undefined;
    onchange?: ((value: string, item: ListOptionItem | null) => void ) | undefined;
    option?: Snippet<[{ item: ListOptionItem; selected: boolean; active: boolean; index: number }]> | undefined;
    selectedOption?: Snippet<[ListOptionItem]> | undefined;
    empty?: Snippet | undefined;
    footer?: Snippet | undefined;
  }

  let {
    options,
    value = $bindable(""),
    placeholder = "Select…",
    emptyText = "No items",
    loading = false,
    disabled = false,
    readonly = false,
    clearable = false,
    fullWidth = false,
    scrollable = false,
    maxVisibleItems,
    class: className = "",
    onchange,
    option,
    selectedOption,
    empty,
    footer,
    ...rest
  }: Props = $props();

  let isOpen = $state(false);
  let fieldEl = $state<HTMLDivElement | null>(null);
  let dropdownEl = $state<HTMLDivElement | null>(null);
  let selected = $derived(options.find((o) => o.value === value) ?? null);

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
  data-mana-component="select"
  data-full-width={fullWidth ? "true" : undefined}
  class={cx(className)}
  {...rest}
>
  <div
    bind:this={fieldEl}
    class="mana-input-field-wrapper"
    data-mana-component="select-input-field"
    data-open={isOpen ? "true" : undefined}
    data-disabled={disabled ? "true" : undefined}
    data-read-only={readonly ? "true" : undefined}
    role="combobox"
    aria-expanded={isOpen ? "true" : "false"}
    aria-haspopup="listbox"
    tabindex={disabled ? -1 : 0}
    onclick={() => {
      if (!disabled && !readonly) isOpen = !isOpen;
    }}
    onkeydown={(e) => {
      if (disabled || readonly) return;
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        isOpen = true;
      }
    }}
  >
    <div class="mana-select-button">
      {#if selected}
        <span class="mana-select-single-option mana-text-body-md-normal">
          {#if selectedOption}
            {@render selectedOption(selected)}
          {:else}
            {#if selected.icon}
              {@const Icon = selected.icon}
              <Icon size="sm" />
            {/if}
            {selected.label}
          {/if}
        </span>
      {:else}
        <span class="mana-select-placeholder mana-text-body-md-normal">{placeholder}</span>
      {/if}
    </div>
    {#if clearable && selected && !disabled && !readonly}
      <button
        type="button"
        class="mana-select-clear"
        aria-label="Clear selection"
        onclick={(e) => {
          e.stopPropagation();
          value = "";
          onchange?.("", null);
        }}
      >
        <XSmallIcon size="xs" />
      </button>
    {/if}
    <span class="mana-select-chevron-btn" aria-hidden="true">
      <ChevronSmallDownIcon
        size="sm"
        class={cx("mana-select-chevron", isOpen && "mana-select-chevron--open")}
      />
    </span>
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
      items={options}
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
        isOpen = false;
        onchange?.(v, item);
      }}
    />
  </div>
{/if}
