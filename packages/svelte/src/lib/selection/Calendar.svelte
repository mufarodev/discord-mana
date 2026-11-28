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
    value?: string | undefined;
    min?: string | undefined;
    max?: string | undefined;
    disabled?: boolean | undefined;
    readonly?: boolean | undefined;
    onchange?: ((value: string, date: CalendarDateValue) => void ) | undefined;
  }

  let {
    value = $bindable(""),
    min,
    max,
    disabled = false,
    readonly = false,
    "aria-label": ariaLabel = "Calendar",
    class: className = "",
    onchange,
    ...rest
  }: Props = $props();

  const { i18n, locale } = $derived(getManaContext());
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

<div data-mana-component="calendar" role="application" aria-label={ariaLabel} class={cx(className)} {...rest}>
  <div class="mana-calendar-header">
    <IconButton aria-label={i18n.CALENDAR_PREVIOUS_MONTH_LABEL} icon={ChevronSmallLeftIcon} {disabled} onclick={() => shift(-1)} />
    <Text tag="span" variant="body-sm/semibold" color="text-strong">{formatMonthYear(viewYear, viewMonth, locale)}</Text>
    <IconButton aria-label={i18n.CALENDAR_NEXT_MONTH_LABEL} icon={ChevronSmallRightIcon} {disabled} onclick={() => shift(1)} />
  </div>
  <div class="mana-calendar-grid" role="grid">
    {#each WEEKDAY_LABELS as wd (wd)}
      <Text tag="span" variant="footnote/semibold" color="text-muted" class="mana-calendar-weekday">{wd}</Text>
    {/each}
    {#each grid as cell, idx (idx)}
      {#if !cell}
        <span></span>
      {:else}
        {@const isSelected = isSameDate(cell, selected)}
        {@const unavailable = disabled || readonly || isDateOutOfBounds(cell, minDate, maxDate)}
        <button
          type="button"
          disabled={disabled || isDateOutOfBounds(cell, minDate, maxDate)}
          data-selected={isSelected ? "true" : undefined}
          aria-selected={isSelected}
          class="mana-calendar-cell"
          onclick={() => {
            if (unavailable) return;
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
