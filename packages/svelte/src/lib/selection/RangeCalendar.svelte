<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import {
    addMonths,
    compareDates,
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
    start?: string | undefined;
    end?: string | undefined;
    min?: string | undefined;
    max?: string | undefined;
    disabled?: boolean | undefined;
    onchange?: (range: { start: string; end: string }) => void | undefined;
  }

  let {
    start = $bindable(""),
    end = $bindable(""),
    min,
    max,
    disabled = false,
    class: className = "",
    onchange,
    ...rest
  }: Props = $props();

  const initial = parseIso(start) ?? todayDate();
  let viewYear = $state(initial.year);
  let viewMonth = $state(initial.month);
  let pendingStart = $state<CalendarDateValue | null>(null);

  let startDate = $derived(pendingStart ?? parseIso(start));
  let endDate = $derived(pendingStart ? null : parseIso(end));
  let minDate = $derived(parseIso(min) ?? undefined);
  let maxDate = $derived(parseIso(max) ?? undefined);
  let grid = $derived(getMonthGrid(viewYear, viewMonth));

  function shift(delta: number) {
    const next = addMonths(viewYear, viewMonth, delta);
    viewYear = next.year;
    viewMonth = next.month;
  }

  function pick(cell: CalendarDateValue) {
    if (!pendingStart) {
      pendingStart = cell;
    } else {
      const [s, e] = compareDates(pendingStart, cell) <= 0 ? [pendingStart, cell] : [cell, pendingStart];
      pendingStart = null;
      start = formatCalendarDate(s);
      end = formatCalendarDate(e);
      onchange?.({ start, end });
    }
  }
</script>

<div data-mana-component="range-calendar" class={cx(className)} {...rest}>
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
        {@const isStart = isSameDate(cell, startDate)}
        {@const isEnd = isSameDate(cell, endDate)}
        {@const inRange = Boolean(startDate && endDate && compareDates(cell, startDate) >= 0 && compareDates(cell, endDate) <= 0)}
        {@const isOob = disabled || isDateOutOfBounds(cell, minDate, maxDate)}
        <button
          type="button"
          class="mana-calendar-cell"
          data-selected={isStart || isEnd ? "true" : undefined}
          data-in-range={inRange && !isStart && !isEnd ? "true" : undefined}
          data-selection-start={isStart ? "true" : undefined}
          data-selection-end={isEnd ? "true" : undefined}
          disabled={isOob}
          onclick={() => !isOob && pick(cell)}
        >
          {cell.day}
        </button>
      {/if}
    {/each}
  </div>
</div>
