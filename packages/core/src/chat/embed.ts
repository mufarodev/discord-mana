import { fit } from "./media";
import { MESSAGE_SYNTAX, SyntaxFlags } from "../markdown/syntax";

export interface ApiEmbedMedia {
  url: string;
  proxy_url?: string | undefined;
  width?: number | undefined;
  height?: number | undefined;
  description?: string | undefined;
  content_type?: string | undefined;
}

export interface ApiEmbed {
  type?: "rich" | "image" | "video" | "gifv" | "article" | "link" | undefined;
  title?: string | undefined;
  description?: string | undefined;
  url?: string | undefined;
  timestamp?: string | undefined;
  color?: number | undefined;
  footer?: { text: string; icon_url?: string | undefined } | undefined;
  image?: ApiEmbedMedia | undefined;
  images?: ApiEmbedMedia[] | undefined;
  thumbnail?: ApiEmbedMedia | undefined;
  video?: ApiEmbedMedia | undefined;
  provider?: { name?: string | undefined; url?: string | undefined } | undefined;
  author?: { name: string; url?: string | undefined; icon_url?: string | undefined } | undefined;
  fields?: { name: string; value: string; inline?: boolean | undefined }[] | undefined;
}

export const EMBED_TITLE_SYNTAX =
  MESSAGE_SYNTAX &
  ~(SyntaxFlags.CODE_BLOCK | (SyntaxFlags.MENTIONS & ~SyntaxFlags.COMMAND_MENTION) | SyntaxFlags.SUBTEXT | SyntaxFlags.LIST | SyntaxFlags.HEADING | SyntaxFlags.QUOTES);
export const EMBED_FIELD_SYNTAX = MESSAGE_SYNTAX & ~SyntaxFlags.HEADING;

export function embedCalendar(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(d);
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 86400000);
  if (days === 0) return time;
  if (days === 1) return `Yesterday at ${time}`;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "short" }).format(d);
}

export const isInlineEmbed = (e: ApiEmbed): boolean =>
  (e.image != null || e.video != null) && (e.type === "gifv" || (e.type !== "rich" && e.author == null && e.title == null));

export function embedMaxMedia(e: ApiEmbed): { maxMediaWidth: number; maxMediaHeight: number } {
  const portraitYoutube = e.video && (e.video.height ?? 0) > (e.video.width ?? 0) && /youtube/i.test(e.provider?.name ?? "");
  return e.provider?.name === "TikTok" || portraitYoutube ? { maxMediaWidth: 400, maxMediaHeight: 450 } : { maxMediaWidth: 400, maxMediaHeight: 300 };
}

export function embedUsesJustify(e: ApiEmbed): boolean {
  return e.type === "image" || e.type === "video" || e.type === "gifv" || ((e.type === "rich" || e.type === "article") && (e.video != null || e.image != null));
}

export function embedFieldRows(fields: ApiEmbed["fields"]): [string, string][][] {
  const rows: [string, string][][] = [];
  let cur: [string, string][] | null = null;
  for (const f of fields ?? []) {
    if (!f.inline && cur != null) {
      rows.push(cur);
      cur = null;
    }
    if (cur == null) cur = [];
    cur.push([f.name, f.value]);
    if (cur.length === 3 || !f.inline) {
      rows.push(cur);
      cur = null;
    }
  }
  if (cur) rows.push(cur);
  return rows;
}

export function embedMaxWidth(embed: ApiEmbed, maxMediaWidth: number, maxMediaHeight: number): number | undefined {
  const first = embed.image ?? embed.video;
  if (!first) return undefined;
  const { width } = fit({ width: first.width ?? 0, height: first.height ?? 0, maxWidth: maxMediaWidth, maxHeight: maxMediaHeight });
  if (embed.type === "video" || width >= 300) return width + 32;
  if (embed.type === "rich" && embed.images !== undefined) return 520;
  return undefined;
}

export const embedColor = (c: number | undefined): string | undefined =>
  c == null || c === 0xffffff ? undefined : `#${c.toString(16).padStart(6, "0")}`;
