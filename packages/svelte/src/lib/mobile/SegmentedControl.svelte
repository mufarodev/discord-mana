<script module lang="ts">
  export interface SegmentedControlItem {
    id: string;
    label: string;
    disabled?: boolean | undefined;
  }
</script>

<script lang="ts">
  import { cx } from "@mana/core";

  interface Props {
    items: readonly SegmentedControlItem[];
    value?: string | undefined;
    variant?: "default" | "pill" | undefined;
    onchange?: ((id: string) => void ) | undefined;
    class?: string | undefined;
    "aria-label"?: string | undefined;
  }

  let {
    items,
    value = $bindable(""),
    variant = "default",
    onchange,
    class: className = "",
    "aria-label": ariaLabel = "Segmented control",
  }: Props = $props();

  let selectedId = $derived(value || items[0]?.id || "");
  let activeIndex = $derived(Math.max(0, items.findIndex((i) => i.id === selectedId)));

  function select(id: string) {
    value = id;
    onchange?.(id);
  }
</script>

<div
  data-mana-component="segmented-control"
  data-variant={variant !== "default" ? variant : undefined}
  role="tablist"
  aria-label={ariaLabel}
  class={cx(className)}
>
  <span
    class="mana-segmented-indicator"
    aria-hidden="true"
    style="width: calc((100% - 8px) / {Math.max(1, items.length)}); transform: translateX({activeIndex * 100}%);"
  ></span>
  {#each items as item (item.id)}
    {@const selected = item.id === selectedId}
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      tabindex={selected ? 0 : -1}
      disabled={item.disabled}
      class="mana-segmented-item"
      onclick={() => select(item.id)}
    >
      <span>{item.label}</span>
    </button>
  {/each}
</div>
