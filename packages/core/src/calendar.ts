export interface CalendarDateValue {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour?: number; // 0-23
  minute?: number; // 0-59
}

export interface CalendarDateRange {
  start: CalendarDateValue;
  end: CalendarDateValue;
}

export function todayDate(): CalendarDateValue {
  const d = new Date();
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function firstWeekdayOfMonth(year: number, month: number): number {
  return new Date(year, month - 1, 1).getDay(); // 0=Sun..6=Sat
}

export function compareDates(a: CalendarDateValue, b: CalendarDateValue): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

export function isSameDate(a: CalendarDateValue | null | undefined, b: CalendarDateValue | null | undefined): boolean {
  if (!a || !b) return false;
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

export function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta;
  const newYear = Math.floor(total / 12);
  const newMonth = ((total % 12) + 12) % 12 + 1;
  return { year: newYear, month: newMonth };
}

export function formatMonthYear(year: number, month: number, locale = "en-US"): string {
  return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(
    new Date(year, month - 1, 1),
  );
}

export function formatCalendarDate(d: CalendarDateValue, granularity: "day" | "minute" = "day"): string {
  const mm = String(d.month).padStart(2, "0");
  const dd = String(d.day).padStart(2, "0");
  const base = `${d.year}-${mm}-${dd}`;
  if (granularity === "minute") {
    const hh = String(d.hour ?? 0).padStart(2, "0");
    const mi = String(d.minute ?? 0).padStart(2, "0");
    return `${base} ${hh}:${mi}`;
  }
  return base;
}

export function isDateOutOfBounds(
  d: CalendarDateValue,
  minValue?: CalendarDateValue,
  maxValue?: CalendarDateValue,
): boolean {
  if (minValue && compareDates(d, minValue) < 0) return true;
  if (maxValue && compareDates(d, maxValue) > 0) return true;
  return false;
}

export function getMonthGrid(year: number, month: number): Array<CalendarDateValue | null> {
  const firstDay = firstWeekdayOfMonth(year, month);
  const totalDays = daysInMonth(year, month);
  const cells: Array<CalendarDateValue | null> = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let day = 1; day <= totalDays; day++) {
    cells.push({ year, month, day });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;
