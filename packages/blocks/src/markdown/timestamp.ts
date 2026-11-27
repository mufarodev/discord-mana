const f = (o: Intl.DateTimeFormatOptions) => (d: Date) => new Intl.DateTimeFormat(undefined, o).format(d);
const STYLES: Record<string, (d: Date) => string> = {
  t: f({ timeStyle: "short" }),
  T: f({ timeStyle: "medium" }),
  d: f({ dateStyle: "short" }),
  D: f({ dateStyle: "long" }),
  f: f({ dateStyle: "long", timeStyle: "short" }),
  F: f({ dateStyle: "full", timeStyle: "short" }),
  s: (d) => `${f({ dateStyle: "short" })(d)} ${f({ timeStyle: "short" })(d)}`,
  S: (d) => `${f({ dateStyle: "short" })(d)} ${f({ timeStyle: "medium" })(d)}`,
  R: (d) => {
    const secs = Math.round((d.getTime() - Date.now()) / 1000);
    const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "always" });
    const abs = Math.abs(secs);
    if (abs < 60) return rtf.format(secs, "second");
    if (abs < 3600) return rtf.format(Math.round(secs / 60), "minute");
    if (abs < 86400) return rtf.format(Math.round(secs / 3600), "hour");
    if (abs < 2592000) return rtf.format(Math.round(secs / 86400), "day");
    if (abs < 31536000) return rtf.format(Math.round(secs / 2592000), "month");
    return rtf.format(Math.round(secs / 31536000), "year");
  },
};

export function formatTimestamp(unix: bigint | string, style?: string) {
  const date = new Date(Number(unix) * 1000);
  if (Number.isNaN(date.getTime())) return null;
  return { full: STYLES.F(date), formatted: (STYLES[style ?? "f"] ?? STYLES.f)(date) };
}
