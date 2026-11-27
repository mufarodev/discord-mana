import { useMemo, type ReactNode } from "react";
import { Markdown, MESSAGE_SYNTAX, SyntaxFlags, type MarkdownContextValue } from "../markdown";
import { fit } from "./media/fit";
import { ImageWithAlt, ImageWrapper, MediaMosaic, type MediaData } from "./media/Media";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface ApiEmbedMedia { url: string; proxy_url?: string; width?: number; height?: number; description?: string; content_type?: string }
export interface ApiEmbed {
  type?: "rich" | "image" | "video" | "gifv" | "article" | "link";
  title?: string;
  description?: string;
  url?: string;
  timestamp?: string;
  color?: number;
  footer?: { text: string; icon_url?: string };
  image?: ApiEmbedMedia;
  images?: ApiEmbedMedia[];
  thumbnail?: ApiEmbedMedia;
  video?: ApiEmbedMedia;
  provider?: { name?: string; url?: string };
  author?: { name: string; url?: string; icon_url?: string };
  fields?: { name: string; value: string; inline?: boolean }[];
}

const TITLE_SYNTAX = MESSAGE_SYNTAX & ~(SyntaxFlags.CODE_BLOCK | SyntaxFlags.MENTIONS & ~SyntaxFlags.COMMAND_MENTION | SyntaxFlags.SUBTEXT | SyntaxFlags.LIST | SyntaxFlags.HEADING | SyntaxFlags.QUOTES);
const FIELD_SYNTAX = MESSAGE_SYNTAX & ~SyntaxFlags.HEADING;

function calendar(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(d);
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 86400000);
  if (days === 0) return time;
  if (days === 1) return `Yesterday at ${time}`;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "short" }).format(d);
}

const isInline = (e: ApiEmbed) =>
  (e.image != null || e.video != null) && (e.type === "gifv" || (e.type !== "rich" && e.author == null && e.title == null));

const toMedia = (m: ApiEmbedMedia): MediaData => ({ url: m.url, proxyUrl: m.proxy_url, width: m.width, height: m.height, description: m.description, contentType: m.content_type });

function useMaxMedia(e: ApiEmbed) {
  const portraitYoutube = e.video && (e.video.height ?? 0) > (e.video.width ?? 0) && /youtube/i.test(e.provider?.name ?? "");
  return e.provider?.name === "TikTok" || portraitYoutube ? { maxMediaWidth: 400, maxMediaHeight: 450 } : { maxMediaWidth: 400, maxMediaHeight: 300 };
}

export interface EmbedProps {
  embed: ApiEmbed;
  className?: string;
  markdown?: MarkdownContextValue;
  onSuppress?: () => void;
  hideMedia?: boolean;
}

export function Embed({ embed, className, markdown, onSuppress, hideMedia = false }: EmbedProps) {
  const { maxMediaWidth, maxMediaHeight } = useMaxMedia(embed);
  const link = (cls: string, href: string | undefined, children: ReactNode, tab = 0) =>
    href ? <a className={cls} href={href} tabIndex={tab} target="_blank" rel="noreferrer noopener">{children}</a> : <span>{children}</span>;
  const md = (text: string, syntax: number) => <Markdown content={text} wrap={false} syntax={syntax} allowJumboEmoji={false} {...markdown} />;

  const media = useMemo(() => {
    if (hideMedia) return null;
    const { image, images, video } = embed;
    if (video && embed.type !== "gifv") {
      const thumb = embed.thumbnail ?? image;
      if (!thumb && !video.url) return null;
      const { width, height } = fit({ width: video.width ?? thumb?.width ?? 400, height: video.height ?? thumb?.height ?? 225, maxWidth: maxMediaWidth, maxHeight: maxMediaHeight });
      const w = Math.max(width, 150), h = Math.max(height, 144);
      return (
        <div className="embedMedia_XyW1ZT embedVideo_XyW1ZT" style={{ width: w, height: h }}>
          <ImageWrapper src={thumb?.proxy_url ?? thumb?.url ?? ""} width={w} height={h} className="embedVideoImageComponent_XyW1ZT" imageClassName="embedVideoImageComponentInner_XyW1ZT" alt={embed.title} />
          <div className="embedVideoActions_XyW1ZT">
            <div className="centerContent_XyW1ZT">
              <a href={embed.url ?? video.url} target="_blank" rel="noreferrer noopener" aria-label="Play video" onClick={(e) => e.stopPropagation()}
                style={{ alignItems: "center", background: "rgb(0 0 0 / .6)", borderRadius: "50%", color: "#fff", display: "flex", height: 48, justifyContent: "center", width: 48 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11.04-6.86a1 1 0 0 0 0-1.72L9.5 4.28A1 1 0 0 0 8 5.14Z" /></svg>
              </a>
            </div>
          </div>
        </div>
      );
    }
    if (embed.type === "gifv" && video) return <div className="embedMedia_XyW1ZT embedVideo_XyW1ZT"><video src={video.url} autoPlay loop muted playsInline style={{ borderRadius: 4, maxWidth: maxMediaWidth, maxHeight: maxMediaHeight }} /></div>;
    if (images && images.length > 0) return <div className="embedMedia_XyW1ZT"><MediaMosaic items={images.map(toMedia)} /></div>;
    if (image)
      return (
        <ImageWithAlt className={undefined} containerClassName={cx("embedMedia_XyW1ZT", "embedImage_XyW1ZT")} src={image.proxy_url ?? image.url} original={image.url} alt={image.description ?? embed.title}
          disableAltTextDisplay={!image.description} mosaicAlt layout="responsive" limitResponsiveWidth width={image.width ?? maxMediaWidth} height={image.height ?? maxMediaHeight} maxWidth={maxMediaWidth} maxHeight={maxMediaHeight} />
      );
    return null;
  }, [embed, hideMedia, maxMediaWidth, maxMediaHeight]);

  const first = embed.image ?? embed.video;
  const maxWidth = (() => {
    if (!first) return undefined;
    const { width } = fit({ width: first.width ?? 0, height: first.height ?? 0, maxWidth: maxMediaWidth, maxHeight: maxMediaHeight });
    if (embed.type === "video" || width >= 300) return width + 32;
    if (embed.type === "rich" && embed.images !== undefined) return 520;
    return undefined;
  })();

  if (isInline(embed) && !hideMedia)
    return (
      <div className={cx("inlineMediaEmbed_XyW1ZT", "embed_XyW1ZT", className, usesJustify(embed) && "justifyAuto_XyW1ZT")} style={{ maxWidth: embed.type === "gifv" ? fit({ width: embed.video?.width ?? 0, height: embed.video?.height ?? 0, maxWidth: maxMediaWidth, maxHeight: maxMediaHeight }).width : first ? fit({ width: first.width ?? 0, height: first.height ?? 0, maxWidth: maxMediaWidth, maxHeight: maxMediaHeight }).width + 32 : undefined }}>
        {media}
      </div>
    );

  const rows: [string, string][][] = [];
  let cur: [string, string][] | null = null;
  for (const f of embed.fields ?? []) {
    if (!f.inline && cur != null) { rows.push(cur); cur = null; }
    if (cur == null) cur = [];
    cur.push([f.name, f.value]);
    if (cur.length === 3 || !f.inline) { rows.push(cur); cur = null; }
  }
  if (cur) rows.push(cur);

  const showThumbnail = !hideMedia && embed.thumbnail != null && (embed.type === "rich" ? embed.video == null : media == null);
  const thumb = embed.thumbnail;
  const color = embed.color == null || embed.color === 0xffffff ? undefined : `#${embed.color.toString(16).padStart(6, "0")}`;

  return (
    <article
      className={cx(className, "embedFull_XyW1ZT", "embed_XyW1ZT", "markup_ku1OHH", usesJustify(embed) && "justifyAuto_XyW1ZT")}
      style={{ borderLeftColor: color, maxWidth }}
    >
      <div className="gridContainer_XyW1ZT">
        <div className={cx("grid_XyW1ZT", showThumbnail && "hasThumbnail_XyW1ZT")}>
          {onSuppress && (
            <button type="button" className="embedSuppressButton_XyW1ZT" aria-label="Remove all embeds" onClick={onSuppress}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M17.3 18.7a1 1 0 0 0 1.4-1.4L13.42 12l5.3-5.3a1 1 0 0 0-1.42-1.4L12 10.58l-5.3-5.3a1 1 0 0 0-1.4 1.42L10.58 12l-5.3 5.3a1 1 0 1 0 1.42 1.4L12 13.42l5.3 5.3Z" /></svg>
            </button>
          )}
          {embed.provider?.name && (
            <div className={cx("embedProvider_XyW1ZT", "body-xs/normal_RAOoio", "embedMargin_XyW1ZT")}>
              {embed.provider.url ? link("embedLink_XyW1ZT", embed.provider.url, embed.provider.name) : <span>{embed.provider.name}</span>}
            </div>
          )}
          {embed.author && (
            <div className={cx("embedAuthor_XyW1ZT", "embedMargin_XyW1ZT")}>
              {embed.author.icon_url && <img alt="" className="embedAuthorIcon_XyW1ZT" src={embed.author.icon_url} />}
              {embed.author.url
                ? link("embedAuthorNameLink_XyW1ZT embedLink_XyW1ZT embedAuthorName_XyW1ZT", embed.author.url, embed.author.name)
                : <span className="embedAuthorName_XyW1ZT">{embed.author.name}</span>}
            </div>
          )}
          {embed.title != null && (
            <div className={cx("embedTitle_XyW1ZT", "embedMargin_XyW1ZT")}>
              {embed.url ? link("embedTitleLink_XyW1ZT embedLink_XyW1ZT embedTitle_XyW1ZT", embed.url, md(embed.title, TITLE_SYNTAX & ~SyntaxFlags.MASKED_LINK)) : md(embed.title, TITLE_SYNTAX)}
            </div>
          )}
          {embed.description != null && embed.type !== "image" && embed.type !== "video" && embed.type !== "gifv" && (
            <div className={cx("embedDescription_XyW1ZT", "body-sm/normal_RAOoio", "embedMargin_XyW1ZT")}>{md(embed.description, MESSAGE_SYNTAX)}</div>
          )}
          {rows.length > 0 && (
            <div className="embedFields_XyW1ZT">
              {rows.map((row) => {
                const span = 12 / row.length;
                return row.map(([name, value], i) => (
                  <div key={`${name}-${i}`} className={cx("embedField_XyW1ZT", "body-sm/normal_RAOoio")} style={{ gridColumn: `${i * span + 1} / ${i * span + span + 1}` }}>
                    <div className="embedFieldName_XyW1ZT body-sm/semibold_RAOoio">{md(name, TITLE_SYNTAX)}</div>
                    <div className="embedFieldValue_XyW1ZT body-sm/normal_RAOoio">{md(value, FIELD_SYNTAX)}</div>
                  </div>
                ));
              })}
            </div>
          )}
          {media}
          {showThumbnail && thumb && (
            <ImageWithAlt containerClassName="embedThumbnail_XyW1ZT" src={thumb.proxy_url ?? thumb.url} original={thumb.url} alt={thumb.description} disableAltTextDisplay={!thumb.description} mosaicAlt width={thumb.width ?? 80} height={thumb.height ?? 80} maxWidth={80} maxHeight={80} />
          )}
          {(embed.footer != null || embed.timestamp != null) && (
            <div className={cx("embedFooter_XyW1ZT", "embedMargin_XyW1ZT")}>
              {embed.footer?.icon_url && <img alt="" className="embedFooterIcon_XyW1ZT" src={embed.footer.icon_url} />}
              <span className="embedFooterText_XyW1ZT body-xs/medium_RAOoio">
                {embed.footer?.text}
                {embed.footer?.text != null && embed.timestamp != null && <span className="embedFooterSeparator_XyW1ZT">•</span>}
                {embed.timestamp != null && calendar(embed.timestamp)}
              </span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
function usesJustify(e: ApiEmbed) {
  return e.type === "image" || e.type === "video" || e.type === "gifv" || ((e.type === "rich" || e.type === "article") && (e.video != null || e.image != null));
}
