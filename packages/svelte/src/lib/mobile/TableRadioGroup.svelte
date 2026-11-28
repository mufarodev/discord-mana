<script module lang="ts">
  export interface TableRadioOption {
    value: string;
    label: string;
    sublabel?: string | undefined;
    disabled?: boolean | undefined;
  }
</script>

<script lang="ts">
  import TableRowGroup from "./TableRowGroup.svelte";

  interface Props {
    title?: string | undefined;
    helperText?: string | undefined;
    options: readonly TableRadioOption[];
    value?: string | undefined;
    disabled?: boolean | undefined;
    onchange?: ((value: string) => void ) | undefined;
    class?: string | undefined;
  }

  let {
    title,
    helperText,
    options,
    value = $bindable(""),
    disabled = false,
    onchange,
    class: className = "",
  }: Props = $props();

  function select(next: string) {
    if (disabled) return;
    value = next;
    onchange?.(next);
  }
</script>

<TableRowGroup {title} {helperText} class={className} role="radiogroup">
  {#each options as opt (opt.value)}
    {@const selected = value === opt.value}
    {@const rowDisabled = disabled || Boolean(opt.disabled)}
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={rowDisabled}
      data-mana-component="table-row"
      data-interactive="true"
      data-disabled={rowDisabled ? "true" : undefined}
      onclick={() => select(opt.value)}
    >
      <span class="mana-table-row-content">
        <span class="mana-table-row-label">{opt.label}</span>
        {#if opt.sublabel}
          <span class="mana-table-row-sublabel">{opt.sublabel}</span>
        {/if}
      </span>
      <span class="mana-table-row-trailing">
        <span class="mana-mobile-radio-circle" data-checked={selected ? "true" : undefined} aria-hidden="true">
          <span class="mana-mobile-radio-inner"></span>
        </span>
      </span>
    </button>
  {/each}
</TableRowGroup>
