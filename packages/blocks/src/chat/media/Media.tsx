import { useState, type CSSProperties, type ReactNode } from "react";
import { fit } from "./fit";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface MediaData {
  url: string;
  proxyUrl?: string;
  width?: number | null;
  height?: number | null;
  description?: string | null;
  contentType?: string | null;
  spoiler?: boolean;
  name?: string;
  size?: number;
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

type Layout = "mosaic" | "responsive" | "plain";

export function ImageWrapper({
  src, alt, width, height, maxWidth = width, maxHeight = height, minWidth = 0, minHeight = 0, layout = "plain",
  limitResponsiveWidth = true, useFullWidth = false, className, imageClassName, original, onClick, accessory, ready = true,
}: {
  src: string; alt?: string; width: number; height: number; maxWidth?: number; maxHeight?: number; minWidth?: number; minHeight?: number;
  layout?: Layout; limitResponsiveWidth?: boolean; useFullWidth?: boolean; className?: string; imageClassName?: string; original?: string;
  onClick?: () => void; accessory?: ReactNode; ready?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (width === 1 && height === 1) return null;
  const size = fit({ width, height, maxWidth, maxHeight, minWidth, minHeight });
  const respSize = (s: { width: number; height: number }): CSSProperties => ({ maxWidth: s.width, maxHeight: s.height, width: "100%", display: "block", aspectRatio: `${s.width} / ${s.height}` });
  const wrapperStyle: CSSProperties =
    layout === "mosaic"
      ? { display: "block", maxHeight: "inherit", margin: "auto", width: useFullWidth ? "100%" : size.width, height: "100%" }
      : layout === "responsive"
        ? { maxWidth: limitResponsiveWidth ? size.width : undefined, width: "100%", aspectRatio: `${size.width} / ${size.height}` }
        : size;
  const imgStyle: CSSProperties =
    layout === "mosaic"
      ? { display: "block", objectFit: "cover", minWidth: "100%", minHeight: "100%", maxWidth: "100%" }
      : layout === "responsive" ? respSize(size) : size;
  const img = failed ? (
    <div className="imageErrorWrapper_W6wEGA" style={{ aspectRatio: `${size.width} / ${size.height}`, display: "flex", height: layout === "mosaic" ? "100%" : undefined, width: layout === "mosaic" ? "100%" : undefined }}>
      <span className="imageErrorText_W6wEGA body-sm/medium_RAOoio" style={{ color: "var(--text-subtle)" }}>Image failed to load.</span>
    </div>
  ) : (
    <img className={imageClassName} alt={alt || "Image"} src={src} style={imgStyle} onError={() => setFailed(true)} />
  );
  const body = <div className="loadingOverlay_W6wEGA" style={{ aspectRatio: size.width / size.height }}>{img}</div>;
  return (
    <div className={cx("imageWrapper", "imageWrapper_W6wEGA", "imageZoom_W6wEGA", !ready && "imageWrapperBackground_W6wEGA", onClick && "clickable_W6wEGA", className)} style={wrapperStyle}>
      {original && <a tabIndex={-1} aria-hidden className="originalLink_W6wEGA" href={original} data-role="img" data-safe-src={src} onClick={(e) => e.preventDefault()} />}
      {onClick ? <button type="button" className="clickableWrapper_W6wEGA" onClick={onClick} aria-label={alt || "Image"} style={{ background: "none", border: 0, padding: 0 }}>{body}</button> : body}
      {accessory != null && <div className="imageAccessory_W6wEGA">{accessory}</div>}
    </div>
  );
}

export function ImageWithAlt({
  alt, mosaic, mosaicAlt, reducedSizeAltTextButton, disableAltTextDisplay, containerClassName, imageContainerClassName, ...image
}: { alt?: string | null; mosaic?: boolean; mosaicAlt?: boolean; reducedSizeAltTextButton?: boolean; disableAltTextDisplay?: boolean; containerClassName?: string; imageContainerClassName?: string } & React.ComponentProps<typeof ImageWrapper>) {
  const [open, setOpen] = useState(false);
  const showAlt = !disableAltTextDisplay && alt != null && alt !== "";
  const badge = mosaic || mosaicAlt;
  return (
    <div className={cx("imageContent_j9Vvzj", containerClassName)}>
      <div className={cx("imageContainer_j9Vvzj", imageContainerClassName)}>
        <ImageWrapper {...image} alt={alt ?? undefined} layout={mosaic ? "mosaic" : image.layout} />
      </div>
      {badge && showAlt && (
        <div className="mediaMosaicAltTextContainer_j9Vvzj">
          <button type="button" aria-label="Image Description (Alt Text)" aria-expanded={open} className={cx("mediaMosaicAltText_j9Vvzj", reducedSizeAltTextButton && "reducedSize_j9Vvzj")} onClick={() => setOpen(!open)}>ALT</button>
          {open && (
            <div role="dialog" className="mediaMosaicAltTextPopout_j9Vvzj" style={{ left: 0, position: "absolute", top: "100%", zIndex: 5, width: "max-content" }}>
              <div className="mediaMosaicAltTextPopoutTitle_j9Vvzj">Image Description</div>
              <div className="mediaMosaicAltTextPopoutDescription_j9Vvzj">{alt}</div>
            </div>
          )}
        </div>
      )}
      {!badge && showAlt && <span className="altText_j9Vvzj body-xs/medium_RAOoio" style={{ color: "var(--text-muted)" }}>{alt}</span>}
    </div>
  );
}

const fileSize = (n = 0) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(2)} KB` : `${(n / 1048576).toFixed(2)} MB`);
function FileIcon({ name }: { name: string }) {
  const ext = name.split(".").pop()?.slice(0, 4).toUpperCase() ?? "";
  return (
    <svg className="icon_-9z-XO" width="30" height="40" viewBox="0 0 30 40" role="img" aria-label={`Attachment file type: ${ext}`}>
      <path d="M2 2h18l8 8v28H2z" fill="var(--background-mod-strong)" stroke="var(--border-normal)" />
      <path d="M20 2v8h8" fill="none" stroke="var(--border-normal)" />
      <text x="15" y="28" textAnchor="middle" fontSize="7" fontWeight="700" fill="var(--text-default)">{ext}</text>
    </svg>
  );
}
export function FileAttachment({ url, name, size, className, children }: { url: string; name: string; size?: number; className?: string; children?: ReactNode }) {
  return (
    <div className={cx("fileWrapper_-9z-XO", className)}>
      <div className="file_-9z-XO">
        <FileIcon name={name} />
        <div className="fileInner_-9z-XO">
          <div className="filenameLinkWrapper_-9z-XO"><a className="fileNameLink_-9z-XO" href={url} onClick={(e) => e.preventDefault()}>{name}</a></div>
          <div className="body-xs/normal_RAOoio" style={{ color: "var(--text-muted)" }}>{fileSize(size)}</div>
        </div>
      </div>
      {children}
    </div>
  );
}

function MosaicItem({ item, maxWidth, maxHeight = 350, useFullWidth = true, isSingleItem, displayGridItem }: { item: MediaData; maxWidth: number; maxHeight?: number; useFullWidth?: boolean; isSingleItem?: boolean; displayGridItem?: boolean }) {
  const kind = mediaKind(item);
  const visual = kind === "IMAGE" || kind === "VIDEO";
  const content = (() => {
    if (kind === "IMAGE")
      return (
        <ImageWithAlt mosaic src={item.proxyUrl ?? item.url} original={item.url} alt={item.description ?? undefined} width={item.width ?? 350} height={item.height ?? 350}
          maxWidth={maxWidth} maxHeight={maxHeight} useFullWidth={useFullWidth} containerClassName="mosaicItemContent_BwHv05 itemContentContainer_idVBIj" imageContainerClassName="lazyImgContainer_idVBIj" imageClassName="lazyImg_idVBIj" />
      );
    if (kind === "VIDEO") return <div className="mosaicItemContent_BwHv05 lazyImg_idVBIj"><video src={item.url} controls preload="metadata" style={{ borderRadius: 4, height: "100%", objectFit: "cover", width: "100%" }} /></div>;
    if (kind === "AUDIO") return <div className="mosaicItemContent_BwHv05"><audio src={item.url} controls style={{ maxWidth: "100%" }} /></div>;
    return <FileAttachment url={item.url} name={item.name ?? item.url.split("/").pop()?.split("?")[0] ?? "file"} size={item.size} className="mosaicItemContent_BwHv05" />;
  })();
  return (
    <div style={displayGridItem ? { minWidth: 0, width: `${maxWidth}px` } : undefined} className={cx("mosaicItem_BwHv05", visual && "mosaicItemNoJustify_BwHv05", useFullWidth && "mosaicItemFullWidth_BwHv05", "mosaicItemMediaMosaic_BwHv05", visual && "hideOverflow_BwHv05")}>
      {content}
    </div>
  );
}

function Layouts({ items, maxWidth }: { items: MediaData[]; maxWidth: number }) {
  const one = (m: MediaData, mw: number, mh?: number, extra: object = {}) => <MosaicItem key={m.url} item={m} maxWidth={mw} maxHeight={mh} {...extra} />;
  const n = items.length;
  if (n === 1) return <div className="oneByOneGrid_idVBIj oneByOneGridSingle_idVBIj">{one(items[0], maxWidth, undefined, { useFullWidth: false, isSingleItem: true })}</div>;
  const oneByTwo = (list: MediaData[]) => {
    const w = Math.round((maxWidth - 4) / 2);
    return <div className="oneByTwoGrid_idVBIj">{list.map((m) => <div key={m.url} className="oneByTwoGridItem_idVBIj">{one(m, w, w)}</div>)}</div>;
  };
  if (n === 2) return oneByTwo(items);
  if (n === 3) {
    const w = Math.round((2 * (maxWidth - 4)) / 3);
    return (
      <div className="oneByTwoGrid_idVBIj oneByTwoLayoutThreeGrid_idVBIj">
        <div className="oneByTwoSoloItem_idVBIj">{one(items[0], w)}</div>
        <div className="oneByTwoDuoItem_idVBIj"><div className="twoByOneGrid_idVBIj">{items.slice(1).map((m) => <div key={m.url} className="twoByOneGridItem_idVBIj">{one(m, w / 2, 173)}</div>)}</div></div>
      </div>
    );
  }
  if (n === 4) { const w = Math.round((maxWidth - 4) / 2); return <div className="twoByTwoGrid_idVBIj">{items.map((m) => one(m, w, 173, { displayGridItem: true }))}</div>; }
  const rest = n % 3;
  const grid = (list: MediaData[]) => { const w = Math.round((maxWidth - 8) / 3); return <div className="threeByThreeGrid_idVBIj">{list.map((m) => one(m, w, w, { displayGridItem: true }))}</div>; };
  return (
    <>
      {rest === 1 && <div className="oneByOneGrid_idVBIj oneByOneGridMosaic_idVBIj">{one(items[0], maxWidth, undefined, { useFullWidth: true })}</div>}
      {rest === 2 && oneByTwo(items.slice(0, 2))}
      {grid(rest === 0 ? items : items.slice(rest))}
    </>
  );
}

export function MediaMosaic({ items, inComponentsV2 = false }: { items: MediaData[]; inComponentsV2?: boolean }) {
  const visual = items.filter((m) => ["IMAGE", "VIDEO"].includes(mediaKind(m)));
  const other = items.filter((m) => !["IMAGE", "VIDEO"].includes(mediaKind(m)));
  return (
    <>
      {visual.length > 0 && (
        <div className={cx("visualMediaItemContainer_idVBIj", inComponentsV2 && "isInAppComponentsV2_idVBIj")}>
          <Layouts items={visual} maxWidth={inComponentsV2 ? 600 : 550} />
        </div>
      )}
      {other.length > 0 && <div className="nonVisualMediaItemContainer_idVBIj">{other.map((m) => <div key={m.url} className="nonVisualMediaItem_idVBIj"><MosaicItem item={m} maxWidth={550} /></div>)}</div>}
    </>
  );
}
