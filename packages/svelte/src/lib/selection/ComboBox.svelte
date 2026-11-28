<script lang="ts">
  /** Port of React `ComboBox` (Field > combobox > InputField with an editable input + FloatingLayer listbox). */
  import { tick, type Snippet } from "svelte";
  import { cx } from "@mana/core";
  import { getManaContext } from "../context.js";
  import { ChevronSmallDownIcon, CircleXIcon } from "../icons/generated.js";
  import IconButton from "../buttons/IconButton.svelte";
  import Field from "../primitives/Field.svelte";
  import FloatingLayer from "../primitives/FloatingLayer.svelte";
  import InputField from "../primitives/InputField.svelte";
  import type { FieldProps } from "../primitives/fieldContext.js";
  import ListBox, { type ListOptionItem } from "./ListBox.svelte";
  import TagGroup from "./TagGroup.svelte";

  interface Props extends FieldProps {
    options: readonly ListOptionItem[];
    selectionMode?: "single" | "multiple" | undefined;
    /** Selected value (single mode). */
    value?: string | undefined;
    /** Selected values (multiple mode). */
    values?: string[] | undefined;
    query?: string | undefined;
    placeholder?: string | undefined;
    emptyText?: string | undefined;
    loading?: boolean | undefined;
    readonly?: boolean | undefined;
    clearable?: boolean | undefined;
    fullWidth?: boolean | undefined;
    maxOptionsVisible?: number | undefined;
    /** @deprecated Use `maxOptionsVisible`. */
    maxVisibleItems?: number | undefined;
    scrollable?: boolean | undefined;
    filter?: (((item: ListOptionItem, query: string) => boolean) | false) | undefined;
    class?: string | undefined;
    onchange?: ((value: string, item: ListOptionItem | null) => void) | undefined;
    onSelectionChange?: ((values: string[]) => void) | undefined;
    onquerychange?: ((query: string) => void) | undefined;
    /** Rendered before the input (e.g. an icon). */
    leading?: Snippet<[{ selected: ListOptionItem | null; open: boolean }]> | undefined;
    /** Shown instead of the input while closed and a value is selected. */
    selectedOption?: Snippet<[ListOptionItem]> | undefined;
    option?: Snippet<[{ item: ListOptionItem; selected: boolean; active: boolean; index: number }]> | undefined;
    empty?: Snippet | undefined;
    footer?: Snippet | undefined;
  }

  let {
    id, label, hideLabel, badge, required, disabled, description, helperText, errorMessage, successMessage,
    layout, layoutConfig, interactiveLabel, auxiliaryContentPosition,
    options,
    selectionMode = "single",
    value = $bindable(""),
    values = $bindable<string[]>([]),
    query = $bindable(""),
    placeholder,
    emptyText,
    loading = false,
    readonly = false,
    clearable = false,
    fullWidth = true,
    maxOptionsVisible,
    maxVisibleItems,
    scrollable,
    filter,
    class: className,
    onchange,
    onSelectionChange,
    onquerychange,
    leading,
    selectedOption,
    option,
    empty,
    footer,
  }: Props = $props();

  const { i18n } = $derived(getManaContext());
  let open = $state(false);
  let anchorEl = $state<HTMLDivElement | null>(null);
  let inputEl = $state<HTMLInputElement | null>(null);

  const multiple = $derived(selectionMode === "multiple");
  const selectedArr = $derived(multiple ? values : value ? [value] : []);
  const selected = $derived(options.find((o) => o.value === value) ?? null);
  const showClosedDisplay = $derived(!open && !multiple && Boolean(selected) && Boolean(selectedOption));
  // Closed with a single value selected: the input shows the label, like React after a pick.
  const inputValue = $derived(open || multiple ? query : query || selected?.label || "");

  const filtered = $derived.by(() => {
    if (filter === false) return options;
    const q = query.trim().toLowerCase();
    if (!q || (!open && selected && query === selected.label)) return options;
    if (typeof filter === "function") return options.filter((o) => filter(o, query));
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || (typeof o.description === "string" && o.description.toLowerCase().includes(q)),
    );
  });

  function commit(next: string[], item: ListOptionItem | null) {
    if (multiple) values = next;
    else value = next[0] ?? "";
    onSelectionChange?.(next);
    onchange?.(multiple ? (item?.value ?? "") : (next[0] ?? ""), item);
    if (!multiple) {
      const picked = options.find((o) => o.value === next[0]);
      if (picked) query = picked.label;
      open = false;
    } else {
      query = "";
    }
  }

  async function openAndFocus() {
    if (disabled || readonly) return;
    if (filter !== false) query = "";
    open = true;
    await tick();
    inputEl?.focus();
  }
</script>

{#snippet control()}
  <div data-mana-component="combobox" data-full-width={fullWidth ? "true" : undefined} class={cx(className)}>
    <div bind:this={anchorEl} style:width={fullWidth ? "100%" : undefined}>
      <InputField {fullWidth} {disabled} readOnly={readonly} hasError={Boolean(errorMessage)}>
        <div style="display: flex; align-items: center; gap: 6px; width: 100%; padding: 4px 0; flex-wrap: wrap;">
          {#if multiple && selectedArr.length > 0}
            <span style="padding-inline-start: var(--space-12); display: flex; min-width: 0;">
              <TagGroup
                layout="inline"
                items={options.filter((o) => selectedArr.includes(o.value)).map((o) => ({ id: o.value, label: o.label, removable: true }))}
                onremove={(rid) => commit(selectedArr.filter((v) => v !== rid), null)}
              />
            </span>
          {/if}
          {#if showClosedDisplay && selected && selectedOption}
            <div
              class="mana-combobox-trigger-display"
              role="combobox"
              aria-expanded="false"
              aria-controls="mana-combobox-listbox"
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
              <span class="mana-combobox-leading">{@render leading({ selected, open })}</span>
            {/if}
            <input
              bind:this={inputEl}
              type="text"
              role="combobox"
              aria-expanded={open}
              aria-autocomplete="list"
              value={inputValue}
              {disabled}
              {readonly}
              placeholder={placeholder ?? i18n.SEARCH}
              class="mana-text-input-native"
              onfocus={() => {
                if (!readonly && !disabled) {
                  if (!multiple && filter !== false) query = "";
                  open = true;
                }
              }}
              oninput={(e) => {
                query = e.currentTarget.value;
                onquerychange?.(query);
                open = true;
              }}
              onkeydown={(e) => {
                if (e.key === "ArrowDown" && !open) open = true;
              }}
            />
          {/if}
          {#if clearable && (query || selectedArr.length > 0)}
            <IconButton
              aria-label={i18n.CLEAR_SELECTION}
              icon={CircleXIcon}
              onclick={() => {
                query = "";
                onquerychange?.("");
                commit([], null);
              }}
            />
          {/if}
          {#if !readonly && !disabled}
            <span class="mana-select-chevron-btn" aria-hidden="true" onclick={() => (open = !open)}>
              <ChevronSmallDownIcon size="sm" color="currentColor" class={cx("mana-select-chevron", open && "mana-select-chevron--open")} />
            </span>
          {/if}
        </div>
      </InputField>
    </div>

    <FloatingLayer
      {open}
      onOpenChange={(v) => { open = v; }}
      anchor={anchorEl}
      placement="bottom"
      spacing={4}
      matchReferenceWidth={true}
      transition="dropdown"
    >
      {#snippet layer()}
        <div class="mana-select-dropdown">
          <ListBox
            items={filtered}
            {selectionMode}
            value={selectedArr[0] ?? ""}
            values={selectedArr}
            maxVisibleItems={maxOptionsVisible ?? maxVisibleItems ?? 5}
            {scrollable}
            {loading}
            emptyText={emptyText ?? (query ? i18n.LISTBOX_EMPTY_STATE_WITH_QUERY(query) : i18n.LISTBOX_EMPTY_STATE)}
            {option}
            {empty}
            {footer}
            aria-label={label ?? "ComboBox options"}
            onselectionchange={(vs, item) => commit(vs, item)}
          />
        </div>
      {/snippet}
    </FloatingLayer>
  </div>
{/snippet}

{#if label || description || errorMessage}
  <Field {id} {label} {hideLabel} {badge} {required} {disabled} {description} {helperText} {errorMessage} {successMessage} {layout} {layoutConfig} {interactiveLabel} {auxiliaryContentPosition}>
    {@render control()}
  </Field>
{:else}
  {@render control()}
{/if}
