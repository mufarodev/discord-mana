<script lang="ts">
  /** Port of React `Select`: Field > select > InputField(select-input-field) + FloatingLayer dropdown. */
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import { getManaContext } from "../context.js";
  import { ChevronSmallDownIcon, CircleXIcon } from "../icons/generated.js";
  import Field from "../primitives/Field.svelte";
  import FloatingLayer from "../primitives/FloatingLayer.svelte";
  import InputField from "../primitives/InputField.svelte";
  import Text from "../primitives/Text.svelte";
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
    placeholder?: string | undefined;
    emptyText?: string | undefined;
    loading?: boolean | undefined;
    readonly?: boolean | undefined;
    clearable?: boolean | undefined;
    fullWidth?: boolean | undefined;
    closeOnSelect?: boolean | undefined;
    maxOptionsVisible?: number | undefined;
    /** @deprecated Use `maxOptionsVisible`. */
    maxVisibleItems?: number | undefined;
    scrollable?: boolean | undefined;
    class?: string | undefined;
    onchange?: ((value: string, item: ListOptionItem | null) => void) | undefined;
    onSelectionChange?: ((values: string[]) => void) | undefined;
    option?: Snippet<[{ item: ListOptionItem; selected: boolean; active: boolean; index: number }]> | undefined;
    selectedOption?: Snippet<[ListOptionItem]> | undefined;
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
    placeholder,
    emptyText,
    loading = false,
    readonly = false,
    clearable = false,
    fullWidth = true,
    closeOnSelect,
    maxOptionsVisible,
    maxVisibleItems,
    scrollable,
    class: className,
    onchange,
    onSelectionChange,
    option,
    selectedOption,
    empty,
    footer,
  }: Props = $props();

  const { i18n } = $derived(getManaContext());
  let open = $state(false);
  let anchorEl = $state<HTMLDivElement | null>(null);

  const multiple = $derived(selectionMode === "multiple");
  const selectedArr = $derived(multiple ? values : value ? [value] : []);
  const selectedOptions = $derived(options.filter((o) => selectedArr.includes(o.value)));
  const isInert = $derived(disabled || readonly);
  const shouldClose = $derived(closeOnSelect ?? !multiple);

  function commit(next: string[], item: ListOptionItem | null) {
    if (multiple) values = next;
    else value = next[0] ?? "";
    onSelectionChange?.(next);
    onchange?.(multiple ? (item?.value ?? "") : (next[0] ?? ""), item);
    if (shouldClose) open = false;
  }

  function onKeyDown(e: KeyboardEvent) {
    if (isInert) return;
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
      e.preventDefault();
      open = !open;
    }
  }
</script>

{#snippet control()}
  <div data-mana-component="select" data-full-width={fullWidth ? "true" : undefined} class={cx(className)}>
    <div bind:this={anchorEl} style:width={fullWidth ? "100%" : undefined}>
      <InputField {fullWidth} {disabled} readOnly={readonly} hasError={Boolean(errorMessage)}>
        <div
          data-mana-component="select-input-field"
          data-disabled={disabled ? "true" : undefined}
          data-read-only={readonly ? "true" : undefined}
          data-inert={isInert ? "true" : undefined}
          data-open={open ? "true" : undefined}
          role="combobox"
          tabindex={disabled ? -1 : 0}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-disabled={disabled || undefined}
          onclick={() => !isInert && (open = !open)}
          onkeydown={onKeyDown}
        >
          <div class="mana-select-button">
            {#if selectedOptions.length === 0}
              <div class="mana-select-placeholder">
                <Text tag="span" variant="body-md/normal" color="currentColor" lineClamp={1}>{placeholder ?? i18n.SELECT_PLACEHOLDER}</Text>
              </div>
            {:else if !multiple}
              {@const sel = selectedOptions[0]!}
              <div class="mana-select-single-option">
                {#if selectedOption}
                  {@render selectedOption(sel)}
                {:else}
                  {#if sel.leading}{@render sel.leading()}{:else if sel.icon}{@const Icon = sel.icon}<Icon size="sm" />{/if}
                  <Text tag="span" variant="body-md/normal" color="text-strong" lineClamp={1}>{sel.label}</Text>
                {/if}
              </div>
            {:else}
              <TagGroup
                layout="inline"
                size="sm"
                items={selectedOptions.map((o) => ({ id: o.value, label: o.label, removable: true }))}
                onremove={(rid) => commit(selectedArr.filter((v) => v !== rid), null)}
              />
            {/if}
          </div>
          {#if clearable && selectedArr.length > 0 && !isInert}
            <button
              type="button"
              class="mana-select-clear"
              aria-label={i18n.CLEAR_SELECTION}
              onclick={(e) => {
                e.stopPropagation();
                commit([], null);
              }}
            >
              <CircleXIcon size="xs" color="currentColor" />
            </button>
          {/if}
          <span class="mana-select-chevron-btn" aria-hidden="true">
            <ChevronSmallDownIcon size="sm" color="currentColor" class={cx("mana-select-chevron", open && "mana-select-chevron--open")} />
          </span>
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
            items={options}
            {selectionMode}
            value={selectedArr[0] ?? ""}
            values={selectedArr}
            maxVisibleItems={maxOptionsVisible ?? maxVisibleItems ?? 5}
            {scrollable}
            {loading}
            {emptyText}
            {option}
            {empty}
            {footer}
            aria-label={label ?? "Select options"}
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
