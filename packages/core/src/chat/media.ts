/** Framework-agnostic chat media helpers shared by the React and Svelte blocks. */

export interface MediaData {
  url: string;
  proxyUrl?: string | undefined;
  width?: number | null | undefined;
  height?: number | null | undefined;
  description?: string | null | undefined;
  contentType?: string | null | undefined;
  spoiler?: boolean | undefined;
  name?: string | undefined;
  size?: number | undefined;
}

export type MediaKind = "IMAGE" | "VIDEO" | "AUDIO" | "OTHER";

export function mediaKind(m: MediaData): MediaKind {
  const t = m.contentType ?? "";
  if (t.startsWith("image/")) return "IMAGE";
  if (t.startsWith("video/")) return "VIDEO";
  if (t.startsWith("audio/")) return "AUDIO";
  if (t === "" && /\.(png|jpe?g|gif|webp|avif|svg)($|\?)/i.test(m.url)) return "IMAGE";
  if (t === "" && /\.(mp4|webm|mov)($|\?)/i.test(m.url)) return "VIDEO";
  return "OTHER";
}

export function fit({
  width,
  height,
  maxWidth,
  maxHeight,
  minWidth = 0,
  minHeight = 0,
}: {
  width: number;
  height: number;
  maxWidth: number;
  maxHeight: number;
  minWidth?: number;
  minHeight?: number;
}): { width: number; height: number } {
  if (width !== maxWidth || height !== maxHeight) {
    const wScale = width > maxWidth ? maxWidth / width : 1;
    width = Math.max(Math.round(width * wScale), minWidth);
    height = Math.max(Math.round(height * wScale), minHeight);
    const hScale = height > maxHeight ? maxHeight / height : 1;
    width = Math.max(Math.round(width * hScale), minWidth);
    height = Math.max(Math.round(height * hScale), minHeight);
  }
  return { width, height };
}

export const fileSize = (n = 0): string =>
  n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(2)} KB` : `${(n / 1048576).toFixed(2)} MB`;

export interface ApiMediaRef {
  url: string;
  proxy_url?: string | undefined;
  width?: number | null | undefined;
  height?: number | null | undefined;
  content_type?: string | undefined;
  description?: string | undefined;
}

export const toMediaData = (m: ApiMediaRef, extra: Partial<MediaData> = {}): MediaData => ({
  url: m.url,
  proxyUrl: m.proxy_url,
  width: m.width,
  height: m.height,
  contentType: m.content_type,
  description: m.description,
  ...extra,
});
