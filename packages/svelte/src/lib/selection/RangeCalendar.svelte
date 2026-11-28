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
  import { getManaContext } from "../context.js";
  import IconButton from "../buttons/IconButton.svelte";
  import { ChevronSmallLeftIcon, ChevronSmallRightIcon } from "../icons/generated.js";
  import Text from "../primitives/Text.svelte";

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
    /** Show two months side by side. */
    visibleMonths?: 1 | 2 | undefined;
    onchange?: (range: { start: string; end: string }) => void | undefined;
  }

  let {
    start = $bindable(""),
    end = $bindable(""),
    min,
    max,
    disabled = false,
    visibleMonths = 1,
    "aria-label": ariaLabel = "Range Calendar",
    class: className = "",
    onchange,
    ...rest
  }: Props = $props();

  const { i18n, locale } = $derived(getManaContext());
  const initial = parseIso(start) ?? todayDate();
  let viewYear = $state(initial.year);
  let viewMonth = $state(initial.month);
  let pendingStart = $state<CalendarDateValue | null>(null);

  const months = $derived([{ year: viewYear, month: viewMonth }, ...(visibleMonths === 2 ? [addMonths(viewYear, viewMonth, 1)] : [])]);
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

<div data-mana-component="range-calendar" role="application" aria-label={ariaLabel} class={cx(className)} {...rest}>
  <div class="mana-calendar-header">
    <IconButton aria-label={i18n.CALENDAR_PREVIOUS_MONTH_LABEL} icon={ChevronSmallLeftIcon} {disabled} onclick={() => shift(-1)} />
    <Text tag="span" variant="body-sm/semibold" color="text-strong">{months.map((m) => formatMonthYear(m.year, m.month, locale)).join(" – ")}</Text>
    <IconButton aria-label={i18n.CALENDAR_NEXT_MONTH_LABEL} icon={ChevronSmallRightIcon} {disabled} onclick={() => shift(1)} />
  </div>
  <div class="mana-calendar-months">
    {#each months as m (`${m.year}-${m.month}`)}
      <div class="mana-calendar-grid" role="grid">
        {#each WEEKDAY_LABELS as wd (wd)}
          <Text tag="span" variant="footnote/semibold" color="text-muted" class="mana-calendar-weekday">{wd}</Text>
        {/each}
        {#each getMonthGrid(m.year, m.month) as cell, idx (idx)}
          {#if !cell}
            <span></span>
          {:else}
            {@const isStart = isSameDate(cell, startDate)}
            {@const isEnd = isSameDate(cell, endDate)}
            {@const inRange = Boolean(startDate && endDate && compareDates(cell, startDate) > 0 && compareDates(cell, endDate) < 0)}
            {@const isOob = disabled || isDateOutOfBounds(cell, minDate, maxDate)}
            <button
              type="button"
              disabled={isOob}
              data-selected={isStart || isEnd ? "true" : undefined}
              data-selection-start={isStart ? "true" : undefined}
              data-selection-end={isEnd ? "true" : undefined}
              data-in-range={inRange ? "true" : undefined}
              class="mana-calendar-cell"
              onclick={() => !isOob && pick(cell)}
            >
              {cell.day}
            </button>
          {/if}
        {/each}
      </div>
    {/each}
  </div>
</div>
