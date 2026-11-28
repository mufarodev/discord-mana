<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import {
    addMonths,
    cx,
    formatCalendarDate,
    formatMonthYear,
    getMonthGrid,
    isDateOutOfBounds,
    isSameDate,
    todayDate,
    WEEKDAY_LABELS,
    type CalendarDateValue,
  } from "@mana/core";
  import { ChevronSmallLeftIcon, ChevronSmallRightIcon } from "../icons/generated.js";

  function parseIso(raw?: string | null): CalendarDateValue | null {
    if (!raw) return null;
    const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) } : null;
  }

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    value?: string | undefined;
    min?: string | undefined;
    max?: string | undefined;
    disabled?: boolean | undefined;
    onchange?: ((value: string, date: CalendarDateValue) => void ) | undefined;
  }

  let {
    value = $bindable(""),
    min,
    max,
    disabled = false,
    class: className = "",
    onchange,
    ...rest
  }: Props = $props();

  const initial = parseIso(value) ?? todayDate();
  let viewYear = $state(initial.year);
  let viewMonth = $state(initial.month);

  let selected = $derived(parseIso(value));
  let minDate = $derived(parseIso(min) ?? undefined);
  let maxDate = $derived(parseIso(max) ?? undefined);
  let grid = $derived(getMonthGrid(viewYear, viewMonth));

  function shift(delta: number) {
    const next = addMonths(viewYear, viewMonth, delta);
    viewYear = next.year;
    viewMonth = next.month;
  }
</script>

<div data-mana-component="calendar" class={cx(className)} {...rest}>
  <div class="mana-calendar-header">
    <button type="button" class="mana-calendar-cell" aria-label="Previous month" {disabled} onclick={() => shift(-1)}>
      <ChevronSmallLeftIcon size="xs" />
    </button>
    <span class="mana-text-body-md-semibold mana-heading-default-color">
      {formatMonthYear(viewYear, viewMonth)}
    </span>
    <button type="button" class="mana-calendar-cell" aria-label="Next month" {disabled} onclick={() => shift(1)}>
      <ChevronSmallRightIcon size="xs" />
    </button>
  </div>
  <div class="mana-calendar-grid" role="grid">
    {#each WEEKDAY_LABELS as wd (wd)}
      <span class="mana-calendar-weekday mana-text-body-xs-semibold">{wd}</span>
    {/each}
    {#each grid as cell, idx (idx)}
      {#if !cell}
        <span class="mana-calendar-weekday" aria-hidden="true"></span>
      {:else}
        {@const isSelected = isSameDate(cell, selected)}
        {@const isOob = disabled || isDateOutOfBounds(cell, minDate, maxDate)}
        <button
          type="button"
          class="mana-calendar-cell"
          data-selected={isSelected ? "true" : undefined}
          aria-selected={isSelected ? "true" : "false"}
          disabled={isOob}
          onclick={() => {
            if (isOob) return;
            const iso = formatCalendarDate(cell);
            value = iso;
            onchange?.(iso, cell);
          }}
        >
          {cell.day}
        </button>
      {/if}
    {/each}
  </div>
</div>
