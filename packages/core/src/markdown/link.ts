const ALLOWED = ["http:", "https:", "discord:", "tel:", "sms:", "mailto:"];

export function normalizeLink(raw: string): { target: string; displayTarget: string } | null {
  try {
    if (/\s/.test(raw)) return null;
    const url = new URL(raw);
    if (!ALLOWED.includes(url.protocol.toLowerCase())) return null;
    if ((url.protocol === "http:" || url.protocol === "https:") && !url.hostname) return null;
    const target = url.toString();
    url.username = "";
    url.password = "";
    return { target, displayTarget: url.toString() };
  } catch {
    return null;
  }
}
