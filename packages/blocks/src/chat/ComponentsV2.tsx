import { createContext, useContext, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ExternalLinkIcon, Select } from "@mana/react";
import { Markdown, type MarkdownContextValue } from "../markdown";
import { FileAttachment, ImageWithAlt, MediaMosaic, type MediaData } from "./media/Media";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const ComponentType = { ActionRow: 1, Button: 2, StringSelect: 3, TextInput: 4, UserSelect: 5, RoleSelect: 6, MentionableSelect: 7, ChannelSelect: 8, Section: 9, TextDisplay: 10, Thumbnail: 11, MediaGallery: 12, File: 13, Separator: 14, Container: 17 } as const;
export const ButtonStyle = { Primary: 1, Secondary: 2, Success: 3, Danger: 4, Link: 5, Premium: 6 } as const;

export interface ApiMedia { url: string; proxy_url?: string; width?: number | null; height?: number | null; content_type?: string; description?: string }
export type ApiComponent =
  | { type: 1; components: ApiComponent[] }
  | { type: 2; style: number; label?: string; emoji?: { name: string; id?: string }; url?: string; disabled?: boolean; custom_id?: string; sku_id?: string }
  | { type: 3 | 5 | 6 | 7 | 8; placeholder?: string; disabled?: boolean; options?: { label: string; value: string; description?: string; default?: boolean }[]; min_values?: number; max_values?: number; custom_id?: string }
  | { type: 9; components: ApiComponent[]; accessory: ApiComponent }
  | { type: 10; content: string }
  | { type: 11; media: ApiMedia; description?: string | null; spoiler?: boolean }
  | { type: 12; items: { media: ApiMedia; description?: string | null; spoiler?: boolean }[] }
  | { type: 13; file: ApiMedia; name?: string; size?: number; spoiler?: boolean }
  | { type: 14; divider?: boolean; spacing?: 1 | 2 }
  | { type: 17; components: ApiComponent[]; accent_color?: number | null; spoiler?: boolean };

const toMedia = (m: ApiMedia, extra: Partial<MediaData> = {}): MediaData => ({ url: m.url, proxyUrl: m.proxy_url, width: m.width, height: m.height, contentType: m.content_type, description: m.description, ...extra });

const TextCtx = createContext<{ className?: string }>({});
function ReducedText({ children }: { children: ReactNode }) {
  return <TextCtx.Provider value={{ className: "root_KNAhcP sizeReduced_KNAhcP" }}>{children}</TextCtx.Provider>;
}

function Button({ c }: { c: Extract<ApiComponent, { type: 2 }> }) {
  const color = { 1: "colorBrand", 6: "colorBrand", 3: "colorGreen", 4: "colorRed" }[c.style] ?? "colorPrimary";
  const link = c.style === ButtonStyle.Link && !!c.url;
  const body = (
    <div className="content_ZMR-xe">
      {c.emoji && <span className={cx("textEmoji_ZMR-xe")} style={!c.label ? { marginInlineEnd: 0 } : undefined} aria-hidden>{c.emoji.name}</span>}
      {c.label && <div className="label_ZMR-xe">{c.label}</div>}
      {link && <ExternalLinkIcon size="xs" color="currentColor" className="launchIcon_ZMR-xe" />}
    </div>
  );
  return (
    <button type="button" role={link ? "link" : "button"} disabled={c.disabled} onClick={() => link && window.open(c.url, "_blank", "noopener")}
      className={cx("button_9OQtot", "lookFilled_9OQtot", `${color}_9OQtot`, "sizeSmall_9OQtot", "grow_9OQtot")}>
      <div className="contents_9OQtot">{body}</div>
    </button>
  );
}

function SelectMenu({ c }: { c: Extract<ApiComponent, { type: 3 | 5 | 6 | 7 | 8 }> }) {
  const options = (c.options ?? []).map((o) => ({ id: o.value, label: o.label, value: o.value }));
  const multiple = (c.max_values ?? 1) > 1;
  const placeholder = c.placeholder ?? (c.type === 3 ? "Make a selection" : { 5: "Select users", 6: "Select roles", 7: "Select mentionables", 8: "Select channels" }[c.type]);
  return (
    <div style={{ minWidth: 200, width: "100%" }}>
      <Select label={placeholder} hideLabel fullWidth selectionMode={multiple ? "multiple" : "single"} options={options} placeholder={placeholder} disabled={c.disabled} />
    </div>
  );
}

function Section({ c, render }: { c: Extract<ApiComponent, { type: 9 }>; render: (n: ApiComponent[]) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current; if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 370));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const a = c.accessory;
  const centered = a.type === ComponentType.Button;
  return (
    <div className="section_5m-AKz" ref={ref}>
      <div className="children_5m-AKz">
        <div className={cx("textChildren_5m-AKz", centered && "verticallyCenterAlign_5m-AKz")}>{render(c.components)}</div>
        <div className={cx("accessory_5m-AKz", narrow && "restrictWidth_5m-AKz")}>{a.type === ComponentType.Button ? <Button c={a} /> : a.type === ComponentType.Thumbnail ? <Thumbnail c={a} /> : null}</div>
      </div>
    </div>
  );
}

function Thumbnail({ c }: { c: Extract<ApiComponent, { type: 11 }> }) {
  const m = c.media;
  return (
    <ImageWithAlt mosaic reducedSizeAltTextButton containerClassName={cx("imgContainer_TZN6d8", c.spoiler && "hiddenSpoiler_TZN6d8")} imageClassName="img_TZN6d8"
      src={m.proxy_url ?? m.url} original={m.url} alt={c.description ?? undefined} disableAltTextDisplay={!c.description}
      width={m.width ?? 0} height={m.height ?? 0} maxWidth={170} maxHeight={170} minWidth={85} minHeight={85} />
  );
}

function Node({ c, markdown, render }: { c: ApiComponent; markdown?: MarkdownContextValue; render: (n: ApiComponent[]) => ReactNode }) {
  const ctx = useContext(TextCtx);
  switch (c.type) {
    case ComponentType.ActionRow:
      return c.components.length === 0 ? null : <div className="container_J1RNcC"><div className="children_J1RNcC">{render(c.components)}</div></div>;
    case ComponentType.Button: return <Button c={c} />;
    case ComponentType.StringSelect: case ComponentType.UserSelect: case ComponentType.RoleSelect: case ComponentType.MentionableSelect: case ComponentType.ChannelSelect:
      return <SelectMenu c={c} />;
    case ComponentType.Section: return <Section c={c} render={render} />;
    case ComponentType.TextDisplay:
      return <div className={cx("markup_ku1OHH", "markdownContainer_UknCYp", ctx.className)}><Markdown content={c.content} wrap={false} allowJumboEmoji={false} {...markdown} /></div>;
    case ComponentType.Thumbnail: return <Thumbnail c={c} />;
    case ComponentType.MediaGallery:
      return <div><MediaMosaic inComponentsV2 items={c.items.map((i) => toMedia(i.media, { description: i.description, spoiler: i.spoiler }))} /></div>;
    case ComponentType.File:
      return <div><FileAttachment url={c.file.url} name={c.name ?? c.file.url.split("/").pop()?.split("?")[0] ?? "file"} size={c.size} /></div>;
    case ComponentType.Separator:
      return <div className={cx(c.spacing === 2 && "spacingLarge_pdtj88", c.divider !== false && "divider_pdtj88")} />;
    case ComponentType.Container: {
      const accent = c.accent_color != null ? `#${(c.accent_color & 0xffffff).toString(16).padStart(6, "0")}` : undefined;
      return (
        <div className={cx("container_rc97-L", accent && "withAccentColor_rc97-L")} style={accent ? ({ "--__accent-color": accent } as CSSProperties) : undefined}>
          <ReducedText>{render(c.components)}</ReducedText>
        </div>
      );
    }
    default:
      return <div className="container_xAKhZr"><span className="body-sm/medium_RAOoio" style={{ color: "var(--text-subtle)" }}>Please update Discord to view this message</span></div>;
  }
}

const V2_TYPES = new Set<number>([9, 10, 11, 12, 13, 14, 17]);
export const isComponentsV2 = (components: ApiComponent[]) => components.some((c) => V2_TYPES.has(c.type));

export function MessageComponents({ components, markdown }: { components: ApiComponent[]; markdown?: MarkdownContextValue }) {
  if (components.length === 0) return null;
  const render = (list: ApiComponent[]): ReactNode => list.map((c, i) => <Node key={i} c={c} markdown={markdown} render={render} />);
  return <div className={cx("container_uEFz2z", isComponentsV2(components) && "isComponentsV2_uEFz2z")}>{render(components)}</div>;
}
