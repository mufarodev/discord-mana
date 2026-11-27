import React, {
  Component,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ArrowLargeLeftIcon,
  ArrowLargeRightIcon,
  Button,
  Checkbox,
  Clickable,
  Heading,
  IconButton,
  Select,
  showToast,
  Stack,
  Text,
  TextButton,
  TextInput,
  Tooltip,
  useManaContext,
  type ButtonVariant,
} from "@mana/react";
import type { SpaceToken, TextVariant } from "@mana/tokens";
import type { ControlDef } from "../stories";
import { ProductCard, ProductDetailsModal } from "./Collectibles";
import { ProductArt, byId, type Product } from "./shopData";
import "./css/layout-system.css";
import "./css/collectibles.css";

const LAYOUT_STRINGS: Record<string, string> = {
  COLLECTIBLES_SHOP_THE_VAULT_COLLECTION: "Shop the Vault Collection",
  COLLECTIBLES_SHOP_THE_COLLECTION: "Shop the Collection",
  COLLECTIBLES_SHOP_FEED_END_OF_SCROLL_TEXT: "There's so much more",
  COLLECTIBLES_SHOP_FEED_END_OF_SCROLL_BUTTON: "Shop All",
  COLLECTIBLES_SHOP_FEED_END_OF_SCROLL_BUTTON_BROWSE: "Browse the Shop",
  COLLECTIBLES_FIND_YOUR_STYLE_SECTION_HEADER: "Find your style",
  COLLECTIBLES_FIND_YOUR_STYLE_SECTION_DISCLAIMER_SHORT: "Inspired by your shopping interests.",
  TAKE_ME_THERE: "Take me there",
  GLOBAL_DISCOVERY_QUESTS_HOME_ORBS_INTRO_TITLE: "Introducing Discord Orbs",
  GLOBAL_DISCOVERY_QUESTS_HOME_ORBS_INTRO_DESCRIPTION: "Reward Your Play. Earn through Quests. Spend in the Shop.",
  GO_TO_QUEST_HOME_CTA: "Go to Quest Home",
};

export function resolveLayoutString(key: string): string {
  if (key in LAYOUT_STRINGS) {
    const val = LAYOUT_STRINGS[key];
    if (val !== "") return val;
  }
  return key;
}

const SLUMBER_BANNER = "https://cdn.discordapp.com/assets/content/cd657aa88cb5c636a97dd3a5d68debfb009515cdc1c541296c1ac4e3ad5fc63e";
const SLUMBER_LOGO = "https://cdn.discordapp.com/assets/content/272efe50874c7fc6e788078e6f8b5fdfc40a7de7358fe3672f1b5e3659047bda";
const SLUMBER_SUPPLEMENTAL = "https://cdn.discordapp.com/assets/content/c73a78420e788a01f10ae7106a1b858e78fffd11e0e2eee6ece0acf192bc3bf3.png";
const ORB_LIGHT_ASSET = "https://cdn.discordapp.com/assets/content/8f774ab3b8482a9fd205e8b7285cc372448c4893d8fe9b50d37ddb70c922240d";
const ORB_DARK_ASSET = "https://cdn.discordapp.com/assets/content/1a68031e600ecb954fd6ea9d28ab0c0544457623f7a2c0f2b9137569c32800e8";
const ANIMATED_VIDEO_ASSET = "https://cdn.discordapp.com/assets/content/5029a9a78bdc28cef510f1bfdac9addb8b88664ecd81902baccba38d3e1104b0";

type ThemedUrl = string | { light: string; dark: string };
type AssetInput = ThemedUrl | { src: ThemedUrl; alt?: string } | Array<ThemedUrl | { src: ThemedUrl; alt?: string }> | null | undefined;
interface ResolvedAsset {
  src: string;
  alt?: string;
  mimeType?: string;
}

const EXT_MIME: Record<string, string> = {
  gif: "image/gif",
  webp: "image/webp",
  apng: "image/apng",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  svg: "image/svg+xml",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};
const VIDEO_MIMES = new Set(["video/mp4", "video/webm", "video/quicktime"]);

function isVideoMime(mime?: string): boolean {
  return mime != null && VIDEO_MIMES.has(mime);
}

const MIME_CACHE = new Map<string, string | undefined>([
  [ANIMATED_VIDEO_ASSET, "video/webm"],
]);

function pickThemed(src: ThemedUrl | undefined, theme: string): string | undefined {
  if (src == null) return undefined;
  if (typeof src === "string") return src;
  return theme === "light" ? src.light : src.dark;
}

function guessMimeFromUrl(url: string): string | undefined {
  try {
    const pathname = new URL(url).pathname;
    return EXT_MIME[pathname.split(".").pop()?.toLowerCase() ?? ""];
  } catch {
    return EXT_MIME[url.split("?")[0].split(".").pop()?.toLowerCase() ?? ""];
  }
}

function useResolvedAsset(input: AssetInput): ResolvedAsset | null {
  const { theme } = useManaContext();
  const candidates = useMemo<ResolvedAsset[]>(() => {
    if (input == null) return [];
    const list = Array.isArray(input) ? input : [input];
    return list.flatMap((item): ResolvedAsset[] => {
      if (item == null) return [];
      if (typeof item === "object" && "src" in item) {
        const src = pickThemed(item.src, theme);
        return src ? [{ src, alt: item.alt, mimeType: guessMimeFromUrl(src) ?? MIME_CACHE.get(src) }] : [];
      }
      const src = pickThemed(item, theme);
      return src ? [{ src, mimeType: guessMimeFromUrl(src) ?? MIME_CACHE.get(src) }] : [];
    });
  }, [input, theme]);

  const [detected, setDetected] = useState<Record<string, string | undefined>>({});

  useEffect(() => {
    if (candidates.length === 0) return;
    const toProbe = candidates.filter((c) => c.mimeType == null && !MIME_CACHE.has(c.src));
    if (toProbe.length === 0) return;
    let cancelled = false;
    void Promise.all(
      toProbe.map(async (c) => {
        try {
          const res = await fetch(c.src, { method: "HEAD" });
          if (!res.ok) return [c.src, undefined] as const;
          const ct = (res.headers.get("Content-Type") ?? "").split(";")[0].trim() || undefined;
          MIME_CACHE.set(c.src, ct);
          return [c.src, ct] as const;
        } catch {
          return [c.src, undefined] as const;
        }
      }),
    ).then((pairs) => {
      if (cancelled) return;
      const updates: Record<string, string | undefined> = {};
      for (const [src, mime] of pairs) {
        if (mime) updates[src] = mime;
      }
      if (Object.keys(updates).length > 0) {
        setDetected((prev) => ({ ...prev, ...updates }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [candidates]);

  return useMemo(() => {
    if (candidates.length === 0) return null;
    const first = candidates[0];
    return { ...first, mimeType: first.mimeType ?? detected[first.src] };
  }, [candidates, detected]);
}

function spaceVar(token: string | number): string {
  return `var(--space-${token})`;
}

function navigateLayoutHref(href?: string) {
  if (!href) return;
  showToast({ message: `Navigate -> ${href}` });
}

interface ShopCardContextValue {
  prioritizedCurrency?: "orbs" | "usd";
  onOpenProduct?: (product: Product) => void;
}
const ShopCardContext = createContext<ShopCardContextValue>({});

interface PaginationOptions {
  paginationStrategy?: "paginate" | "truncate";
  perPage?: number;
  paginationPosition?: "top" | "bottom";
  scrollToTop?: boolean;
}
const GridPaginationContext = createContext<PaginationOptions | undefined>(undefined);

function LayoutButton({
  href,
  ctaText,
  variant = "secondary",
}: {
  href?: string;
  ctaText: string;
  variant?: ButtonVariant;
}) {
  const label = resolveLayoutString(ctaText);
  return <Button variant={variant} text={label} onClick={() => navigateLayoutHref(href)} />;
}

function LayoutHeading({
  content,
  variant = "heading-sm/semibold",
  ...rest
}: {
  content: string | number;
  variant?: TextVariant;
  [k: string]: any;
}) {
  return (
    <Heading variant={variant} {...rest}>
      {resolveLayoutString(String(content))}
    </Heading>
  );
}

function LayoutStack({
  gap = 24,
  ...rest
}: {
  gap?: SpaceToken;
  direction?: "vertical" | "horizontal" | "horizontal-reversed" | "vertical-reversed";
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  justify?: "start" | "center" | "end" | "space-between" | "space-around";
  children?: ReactNode;
  [k: string]: any;
}) {
  return <Stack {...rest} gap={gap} />;
}

function LayoutText({
  content,
  variant = "body-md/normal",
  ...rest
}: {
  content: string | number;
  variant?: TextVariant;
  [k: string]: any;
}) {
  return (
    <Text variant={variant} {...rest}>
      {resolveLayoutString(String(content))}
    </Text>
  );
}

function LayoutTooltip({
  text,
  position = "top",
  children,
}: {
  text: string;
  position?: "top" | "bottom" | "left" | "right";
  children?: ReactNode;
}) {
  return (
    <Tooltip text={resolveLayoutString(String(text))} position={position}>
      {children}
    </Tooltip>
  );
}

const GRID_COLS: Record<number, string> = {
  1: "columns1_cUz8fW",
  2: "columns2_cUz8fW",
  3: "columns3_cUz8fW",
  4: "columns4_cUz8fW",
  5: "columns5_cUz8fW",
  6: "columns6_cUz8fW",
};
const ITEM_COLS: Record<number, string> = {
  1: "gridItemColumns1_cUz8fW",
  2: "gridItemColumns2_cUz8fW",
  3: "gridItemColumns3_cUz8fW",
  4: "gridItemColumns4_cUz8fW",
  5: "gridItemColumns5_cUz8fW",
  6: "gridItemColumns6_cUz8fW",
};
const ITEM_ROWS: Record<number, string> = {
  1: "gridItemRows1_cUz8fW",
  2: "gridItemRows2_cUz8fW",
  3: "gridItemRows3_cUz8fW",
  4: "gridItemRows4_cUz8fW",
  5: "gridItemRows5_cUz8fW",
  6: "gridItemRows6_cUz8fW",
};

function PageNumberButton({ index, active, setPage }: { index: number; active: boolean; setPage: (p: number) => void }) {
  return (
    <div className={["page_cUz8fW", active ? "active_cUz8fW" : ""].join(" ")}>
      <TextButton
        role="button"
        variant={active ? "always-white" : "secondary"}
        text={(index + 1).toString()}
        onClick={() => setPage(index)}
      />
    </div>
  );
}

function GridPaginationBar({ page, pages, setPage }: { page: number; pages: number; setPage: (p: number) => void }) {
  const [width, setWidth] = useState(640);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = barRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const items = useMemo(() => {
    if (pages < 1) return null;
    const maxSlots = Math.min(8, Math.max(3, Math.floor((width - 160) / 32)));
    let tokens: Array<number | "ellipsis">;
    if (pages <= maxSlots) {
      tokens = Array.from({ length: pages }, (_, i) => i);
    } else {
      const inner = maxSlots - 2;
      let start = Math.max(1, page - Math.floor(inner / 2));
      const end = Math.min(pages - 2, start + inner - 1);
      start = Math.max(1, end - inner + 1);
      const mid: Array<number | "ellipsis"> = Array.from({ length: inner }, (_, i) => start + i);
      if (start > 1) mid[0] = "ellipsis";
      if (end < pages - 2) mid[mid.length - 1] = "ellipsis";
      tokens = [0, ...mid, pages - 1];
    }
    return tokens.map((tok, i) =>
      typeof tok === "number" ? (
        <PageNumberButton key={tok} index={tok} active={page === tok} setPage={setPage} />
      ) : (
        <div key={`ellipsis-${i}`} className="page_cUz8fW">
          <LayoutText variant="body-md/semibold" content="..." />
        </div>
      ),
    );
  }, [page, pages, setPage, width]);

  return (
    <div ref={barRef} className="pagination_cUz8fW">
      <LayoutStack direction="horizontal" justify="center" align="center">
        <TextButton variant="secondary" disabled={page === 0} text="Back" onClick={() => setPage(page - 1)} />
        <div className="pageNumbers_cUz8fW">
          <LayoutStack direction="horizontal" justify="center" align="center" gap={8}>
            {items}
          </LayoutStack>
        </div>
        <TextButton variant="secondary" disabled={page === pages - 1} text="Next" onClick={() => setPage(page + 1)} />
      </LayoutStack>
    </div>
  );
}

function slicePage<T>(items: T[], page: number | undefined, perPage: number | undefined, truncate: boolean): T[] {
  if (page == null || perPage == null) return items;
  return truncate ? items.slice(0, perPage) : items.slice(perPage * page, perPage * (page + 1));
}

function usePagination(count: number, opts: PaginationOptions | undefined, anchorRef: React.RefObject<HTMLDivElement | null>) {
  const { paginationStrategy = "paginate", perPage, paginationPosition = "bottom", scrollToTop = true } = opts ?? {};
  const truncate = paginationStrategy === "truncate";
  const [page, setPageRaw] = useState(0);
  const [prevPerPage, setPrevPerPage] = useState(perPage);
  const [prevCount, setPrevCount] = useState(count);
  const pages = perPage == null || perPage < 1 ? 0 : Math.ceil(count / perPage);
  const paginate = perPage != null && perPage > 0;

  if (prevPerPage !== perPage || prevCount !== count) {
    setPrevPerPage(perPage);
    setPrevCount(count);
    setPageRaw(0);
  }

  const setPage = useCallback(
    (next: number) => {
      setPageRaw(next);
      if (scrollToTop && anchorRef.current && typeof anchorRef.current.scrollIntoView === "function") {
        anchorRef.current.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
      }
    },
    [scrollToTop, anchorRef],
  );

  return {
    page,
    pages,
    paginate,
    showPagination: !truncate && paginate && pages > 1,
    paginationPosition,
    truncate,
    perPage,
    setPage,
  };
}

function LayoutGrid({
  columns = 3,
  paginationOptions,
  children,
}: {
  columns?: number;
  paginationOptions?: PaginationOptions;
  children?: ReactNode;
}) {
  const cols = Math.max(1, Math.min(6, Math.floor(columns || 3)));
  const count = React.Children.count(children);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const { page, pages, paginate, showPagination, paginationPosition, truncate, perPage, setPage } = usePagination(
    count,
    paginationOptions,
    gridRef,
  );
  const visible = useMemo(
    () => slicePage(React.Children.toArray(children), paginate ? page : undefined, perPage, truncate),
    [children, paginate, page, perPage, truncate],
  );

  return (
    <>
      {showPagination && paginationPosition === "top" && <GridPaginationBar page={page} pages={pages} setPage={setPage} />}
      <GridPaginationContext.Provider value={paginationOptions}>
        <div ref={gridRef} className="gridContainer_cUz8fW">
          <div className={`grid_cUz8fW ${GRID_COLS[cols]}`}>{visible}</div>
        </div>
      </GridPaginationContext.Provider>
      {showPagination && paginationPosition === "bottom" && <GridPaginationBar page={page} pages={pages} setPage={setPage} />}
    </>
  );
}

function LayoutGridItem({
  columns = 1,
  rows = 1,
  children,
}: {
  columns?: number;
  rows?: number;
  children?: ReactNode;
}) {
  const c = Math.max(1, Math.min(6, Math.floor(columns || 1)));
  const r = Math.max(1, Math.min(6, Math.floor(rows || 1)));
  return <div className={`gridItem_cUz8fW ${ITEM_COLS[c]} ${ITEM_ROWS[r]}`}>{children}</div>;
}

function LayoutSection({
  verticalMargin = 16,
  padding = 0,
  children,
}: {
  verticalMargin?: number;
  padding?: number;
  children?: ReactNode;
}) {
  return (
    <section
      style={{
        alignSelf: "start",
        width: "100%",
        marginTop: verticalMargin,
        marginBottom: verticalMargin,
        padding,
      }}
    >
      {children}
    </section>
  );
}

function LayoutCard({ children, overflowable = false }: { children?: ReactNode; overflowable?: boolean }) {
  return <div className={["card_GWwbVP", overflowable ? "overflowable_GWwbVP" : ""].join(" ")}>{children}</div>;
}

function LayoutImage({ src }: { src: AssetInput }) {
  const asset = useResolvedAsset(src);
  const [forceVideo, setForceVideo] = useState(false);

  useEffect(() => {
    setForceVideo(false);
  }, [asset?.src]);

  if (!asset) return null;
  if (isVideoMime(asset.mimeType) || forceVideo) {
    return <video className="image_idUpiM" src={asset.src} autoPlay loop muted playsInline />;
  }
  return (
    <img
      className="image_idUpiM"
      src={asset.src}
      alt={asset.alt ?? ""}
      onError={() => {
        if (!asset.mimeType) {
          MIME_CACHE.set(asset.src, "video/webm");
          setForceVideo(true);
        }
      }}
    />
  );
}

function LayoutBackgroundImage({
  backgroundImage,
  backgroundSize = "cover",
  backgroundPosition = "center",
  backgroundRepeat = "no-repeat",
  backgroundColor,
  padding = 16,
  children,
}: {
  backgroundImage?: AssetInput;
  backgroundSize?: string;
  backgroundPosition?: string;
  backgroundRepeat?: string;
  backgroundColor?: string;
  padding?: number | string;
  children?: ReactNode;
}) {
  const asset = useResolvedAsset(backgroundImage);
  const isVideo = isVideoMime(asset?.mimeType);
  return (
    <div
      className="container_94s6cv"
      style={{
        ...(!isVideo && asset ? { backgroundImage: `url(${asset.src})` } : {}),
        backgroundSize,
        backgroundPosition,
        backgroundRepeat,
        backgroundColor,
        padding,
      }}
    >
      {isVideo && asset && <video className="videoBanner_94s6cv" src={asset.src} autoPlay loop muted playsInline />}
      {children}
    </div>
  );
}

function LayoutGradientBackground({
  colors = [],
  angle = 180,
  padding = 16,
  children,
}: {
  colors?: string[];
  angle?: number;
  padding?: number | string;
  children?: ReactNode;
}) {
  const bg = useMemo(() => {
    if (colors.length > 1) return `linear-gradient(${angle}deg, ${colors.join(", ")})`;
    if (colors.length === 1) return `linear-gradient(${angle}deg, ${colors[0]}, ${colors[0]})`;
    return undefined;
  }, [colors, angle]);
  return (
    <div className="container_DjOBhJ" style={{ backgroundImage: bg, padding }}>
      {children}
    </div>
  );
}

const CAROUSEL_POS = {
  left: "left_7AR6oU",
  center: "center_7AR6oU",
  right: "right_7AR6oU",
} as const;

function LayoutCarousel({
  children,
  paused = false,
  slideDuration = 5000,
}: {
  children?: ReactNode;
  paused?: boolean;
  slideDuration?: number;
}) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);
  const items = useMemo(() => React.Children.toArray(children), [children]);
  const len = items.length;

  useEffect(() => {
    if (len > 0 && active >= len) setActive(Math.max(len - 1, 0));
  }, [len, active]);

  const isPaused = paused || hovered || len <= 1;
  const dur = Math.max(250, Number(slideDuration) || 5000);

  useEffect(() => {
    if (isPaused) {
      if (timerRef.current != null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = undefined;
      }
      return;
    }
    const tick = () => {
      setActive((prev) => (prev + 1 >= len ? 0 : prev + 1));
      timerRef.current = window.setTimeout(tick, dur);
    };
    timerRef.current = window.setTimeout(tick, dur);
    return () => {
      if (timerRef.current != null) window.clearTimeout(timerRef.current);
    };
  }, [isPaused, dur, len]);

  if (len === 0) return null;

  return (
    <div
      className="carousel_7AR6oU"
      style={{ overflow: "hidden" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="children_7AR6oU">
        {items.map((child, idx) => {
          let pos: keyof typeof CAROUSEL_POS;
          if (idx === active) pos = "center";
          else if (idx < active) pos = active === len - 1 && idx === 0 ? "right" : "left";
          else pos = active === 0 && idx === len - 1 ? "left" : "right";
          return (
            <div key={idx} className={`child_7AR6oU ${CAROUSEL_POS[pos]}`}>
              {child}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function InteractiveHScroll({
  children,
  gap = 24,
  edgeFade = "xl",
  hideActionsWhenDisabled = true,
  className,
  iconButtonSize,
  scrollBehavior = "page",
  "aria-label": ariaLabel,
}: {
  children?: ReactNode;
  gap?: SpaceToken | string | number;
  edgeFade?: SpaceToken | string | number;
  hideActionsWhenDisabled?: boolean;
  className?: string;
  iconButtonSize?: "xs" | "sm" | "md";
  scrollBehavior?: "page" | "item";
  "aria-label"?: string;
}) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const measure = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const overflow = el.scrollWidth > el.clientWidth + 1;
    setHasOverflow(overflow);
    setCanScrollLeft(el.scrollLeft > 1);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  useLayoutEffect(() => {
    measure();
  }, [measure, children, gap]);

  useEffect(() => {
    const el = scrollerRef.current;
    const root = rootRef.current;
    if (!el || !root) return;
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (ro) {
      ro.observe(root);
      ro.observe(el);
      Array.from(el.children).forEach((c) => ro.observe(c));
    }
    const mo =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            if (ro) {
              ro.disconnect();
              ro.observe(root);
              ro.observe(el);
              Array.from(el.children).forEach((c) => ro.observe(c));
            }
            measure();
          })
        : null;
    mo?.observe(el, { childList: true });
    return () => {
      ro?.disconnect();
      mo?.disconnect();
    };
  }, [measure]);

  const scrollDir = useCallback(
    (dir: "left" | "right") => {
      const el = scrollerRef.current;
      if (!el) return;
      const step = scrollBehavior === "item" && el.firstElementChild ? (el.firstElementChild as HTMLElement).offsetWidth : el.clientWidth;
      const delta = dir === "right" ? step : -step;
      const maxLeft = Math.max(0, el.scrollWidth - el.clientWidth);
      const next = Math.max(0, Math.min(maxLeft, el.scrollLeft + delta));
      if (typeof el.scrollTo === "function") {
        el.scrollTo({ left: next, behavior: "smooth" });
      } else {
        el.scrollLeft = next;
      }
      setCanScrollLeft(next > 1);
      setCanScrollRight(next + el.clientWidth < el.scrollWidth - 1);
    },
    [scrollBehavior],
  );

  return (
    <div
      ref={rootRef}
      role={ariaLabel ? "region" : undefined}
      aria-label={ariaLabel}
      style={{ "--custom-edge-fade-width": spaceVar(edgeFade) } as CSSProperties}
      className={["container_KXPGIh", className ?? ""].join(" ").trim()}
    >
      {hasOverflow && (
        <div className="actions_KXPGIh" role="group">
          <div className={["button_KXPGIh", !canScrollLeft && hideActionsWhenDisabled ? "disabled_KXPGIh" : ""].join(" ")}>
            <IconButton
              icon={<ArrowLargeLeftIcon />}
              size={iconButtonSize}
              variant="overlay-secondary"
              onClick={() => scrollDir("left")}
              disabled={!canScrollLeft}
              aria-label="Scroll left"
              aria-hidden={!canScrollLeft && hideActionsWhenDisabled}
              aria-controls={id}
            />
          </div>
          <div className={["button_KXPGIh", !canScrollRight && hideActionsWhenDisabled ? "disabled_KXPGIh" : ""].join(" ")}>
            <IconButton
              icon={<ArrowLargeRightIcon />}
              size={iconButtonSize}
              variant="overlay-secondary"
              onClick={() => scrollDir("right")}
              disabled={!canScrollRight}
              aria-label="Scroll right"
              aria-hidden={!canScrollRight && hideActionsWhenDisabled}
              aria-controls={id}
            />
          </div>
        </div>
      )}
      <Stack
        direction="horizontal"
        gap={gap as SpaceToken}
        id={id}
        aria-label={ariaLabel}
        ref={scrollerRef as React.Ref<HTMLElement>}
        className={[
          "children_KXPGIh",
          canScrollLeft && canScrollRight
            ? "scrollBoth_KXPGIh"
            : canScrollLeft
              ? "scrollLeft_KXPGIh"
              : canScrollRight
                ? "scrollRight_KXPGIh"
                : "noScroll_KXPGIh",
        ].join(" ")}
        tabIndex={0}
        onScroll={measure}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            scrollDir("left");
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            scrollDir("right");
          }
        }}
      >
        {children}
      </Stack>
    </div>
  );
}

function LayoutSkeleton({ children }: { children?: ReactNode }) {
  return (
    <div className="skeleton_zyBOuq">
      <div className="children_zyBOuq">
        {React.Children.map(children, (child, i) => (
          <React.Fragment key={i}>
            <div className="child_zyBOuq">{child}</div>
            <div className="shimmer_zyBOuq" />
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

function FullBleedContent({ padding = 0, children }: { padding?: number; children?: ReactNode }) {
  return (
    <div className="fullBleedContent_6w63Pw" style={{ paddingInline: Math.max(0, padding) }}>
      {children}
    </div>
  );
}

function NarrowContent({ padding = 32, children }: { padding?: number; children?: ReactNode }) {
  return (
    <div className="narrowContent_ALb4pa" style={{ paddingInline: Math.max(0, padding) }}>
      {children}
    </div>
  );
}

function FeaturedChip({
  backgroundImage,
  href,
  ctaText,
}: {
  backgroundImage?: AssetInput;
  href?: string;
  ctaText: string;
}) {
  const label = resolveLayoutString(ctaText);
  return (
    <LayoutCard>
      <Clickable className="clickable_2WbJjx" onClick={() => navigateLayoutHref(href)}>
        <LayoutBackgroundImage backgroundImage={backgroundImage} backgroundPosition="left">
          <div className="chip_2WbJjx">
            <Text variant="body-lg/semibold" color="text-overlay-light">
              {label}
            </Text>
          </div>
        </LayoutBackgroundImage>
      </Clickable>
    </LayoutCard>
  );
}

export function FeaturedCollection({
  backgroundImage,
  logoSrc,
  supplementalImage,
  href,
  ctaText,
}: {
  backgroundImage?: AssetInput;
  logoSrc?: AssetInput;
  supplementalImage?: AssetInput;
  href?: string;
  ctaText?: string;
}) {
  return (
    <Clickable
      className="collection_pz5eUz"
      onClick={
        href != null
          ? (e) => {
              e.preventDefault();
              navigateLayoutHref(href);
            }
          : undefined
      }
    >
      <LayoutCard overflowable>
        <LayoutBackgroundImage backgroundImage={backgroundImage} backgroundPosition="left" padding={24}>
          <div className="body_pz5eUz">
            <div className="left_pz5eUz">
              <div />
              {logoSrc != null && (
                <div className="logo_pz5eUz">
                  <LayoutImage src={logoSrc} />
                </div>
              )}
              {ctaText != null && <LayoutButton ctaText={ctaText} variant="overlay-primary" href={href} />}
            </div>
          </div>
        </LayoutBackgroundImage>
      </LayoutCard>
      {supplementalImage != null && (
        <div className="supplemental_pz5eUz">
          <LayoutImage src={supplementalImage} />
        </div>
      )}
    </Clickable>
  );
}

function FeaturedProduct({
  backgroundImage,
  ctaText,
}: {
  backgroundImage?: AssetInput;
  href?: string;
  ctaText?: string;
  skuId?: string;
}) {
  const label = resolveLayoutString(ctaText ?? "");
  return (
    <div className="product_GC8LF3">
      <LayoutBackgroundImage backgroundImage={backgroundImage} backgroundPosition="left">
        <div className="productContent_GC8LF3">
          <Text variant="body-lg/semibold" color="text-overlay-light">
            {label}
          </Text>
        </div>
      </LayoutBackgroundImage>
    </div>
  );
}

function ContainedHero({
  bannerSrc,
  logoSrc,
  backgroundColor,
  href,
  children,
}: {
  bannerSrc?: AssetInput;
  logoSrc?: AssetInput;
  backgroundColor?: string;
  href?: string;
  children?: ReactNode;
}) {
  return (
    <div className="hero_pM2RE8">
      <LayoutBackgroundImage
        backgroundImage={bannerSrc}
        backgroundColor={backgroundColor}
        backgroundSize="cover"
        backgroundRepeat="no-repeat"
        backgroundPosition="left center"
        padding="var(--space-8)"
      >
        <div className="content_pM2RE8">
          <div className="headerContent_pM2RE8">
            {logoSrc != null && (
              <div className="logo_pM2RE8">
                <LayoutImage src={logoSrc} />
              </div>
            )}
            {href != null && href !== "" && (
              <LayoutButton variant="overlay-primary" href={href} ctaText="COLLECTIBLES_SHOP_THE_COLLECTION" />
            )}
          </div>
          {children != null && <div className="children_pM2RE8">{children}</div>}
        </div>
      </LayoutBackgroundImage>
    </div>
  );
}

function FullHero({
  bannerSrc,
  logoSrc,
  backgroundColor,
  href,
  children,
}: {
  bannerSrc?: AssetInput;
  logoSrc?: AssetInput;
  backgroundColor?: string;
  href?: string;
  children?: ReactNode;
}) {
  return (
    <div className="hero_pDnMjx">
      <div className="banner_pDnMjx" style={backgroundColor ? { background: backgroundColor } : undefined}>
        <LayoutImage src={bannerSrc} />
      </div>
      <div className="content_pDnMjx">
        <div className="header_pDnMjx">
          {logoSrc != null && (
            <div className="logo_pDnMjx">
              <LayoutImage src={logoSrc} />
            </div>
          )}
          {href != null && href !== "" && (
            <LayoutButton variant="overlay-primary" href={href} ctaText="COLLECTIBLES_SHOP_THE_COLLECTION" />
          )}
        </div>
        {children != null && <div className="children_pDnMjx">{children}</div>}
      </div>
    </div>
  );
}

function LayoutShopProductCard({ skuId, aspectRatio }: { skuId: string; aspectRatio?: string }) {
  const { prioritizedCurrency, onOpenProduct } = useContext(ShopCardContext);
  const p = byId(skuId);
  if (!p) return null;
  return (
    <ProductCard
      skuId={skuId}
      aspectRatio={aspectRatio}
      prioritizedCurrency={prioritizedCurrency}
      immediate
      onOpen={onOpenProduct}
    />
  );
}

function LayoutGridItemShopProductCard({
  skuId,
  auto,
  columns = 1,
  rows = 1,
}: {
  skuId: string;
  auto?: boolean;
  columns?: number;
  rows?: number;
}) {
  const p = byId(skuId);
  if (!p) return null;
  if (p.type === "Bundle") {
    const c = auto ? 2 : columns;
    const r = auto ? 1 : rows;
    return (
      <LayoutGridItem columns={c} rows={r}>
        <LayoutShopProductCard skuId={skuId} aspectRatio={`${c}/${r}`} />
      </LayoutGridItem>
    );
  }
  if (p.type === "Profile Effect") {
    const c = auto ? 1 : columns;
    const r = auto ? 2 : rows;
    return (
      <LayoutGridItem columns={c} rows={r}>
        <LayoutShopProductCard skuId={skuId} aspectRatio={`${c}/${r}`} />
      </LayoutGridItem>
    );
  }
  if (auto) {
    return <LayoutShopProductCard skuId={skuId} aspectRatio="1/1" />;
  }
  return (
    <LayoutGridItem columns={columns} rows={rows}>
      <LayoutShopProductCard skuId={skuId} aspectRatio={`${columns}/${rows}`} />
    </LayoutGridItem>
  );
}

function LayoutSkuPreview({ skuId, size = 128 }: { skuId: string; size?: number; animated?: boolean }) {
  const p = byId(skuId);
  if (!p) return null;
  if (p.type === "Nameplate") {
    return (
      <div
        style={{
          alignItems: "center",
          background: `linear-gradient(90deg, hsl(${p.hue} 70% 45% / .35), hsl(${(p.hue + 50) % 360} 75% 38% / .8))`,
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)",
          display: "inline-flex",
          gap: 10,
          height: 44,
          padding: "0 14px",
          minWidth: 224,
        }}
      >
        <div style={{ background: "var(--background-mod-strong)", borderRadius: "50%", height: 32, width: 32 }} />
        <Text variant="body-md/semibold" color="text-strong">
          {p.name}
        </Text>
      </div>
    );
  }
  if (p.type === "Profile Effect") {
    return (
      <div
        style={{
          borderRadius: "var(--radius-md)",
          height: Math.round(size * 1.45),
          overflow: "hidden",
          width: size,
          border: "1px solid var(--border-subtle)",
        }}
      >
        <ProductArt p={p} size={Math.round(size * 0.72)} />
      </div>
    );
  }
  return (
    <div style={{ height: size, width: size }}>
      <ProductArt p={p} size={size} bare />
    </div>
  );
}

function LayoutSkuList({
  skuIds = [],
  skuBlock = "ShopProductCard",
  skuBlockProps,
  sortPurchased = false,
  eagerLoad = false,
  showSkeleton = false,
  componentMap,
  paginationOptions,
}: {
  skuIds?: string[];
  skuBlock?: string;
  skuBlockProps?: Record<string, any>;
  sortPurchased?: boolean;
  eagerLoad?: boolean;
  showSkeleton?: boolean;
  componentMap: Record<string, ComponentType<any>>;
  paginationOptions?: PaginationOptions;
}) {
  const inheritedPagination = useContext(GridPaginationContext);
  const opts = paginationOptions ?? inheritedPagination;
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const cleanedIds = useMemo(() => skuIds.map((s) => s.trim()).filter(Boolean), [skuIds]);
  const [simLoading, setSimLoading] = useState(false);

  useEffect(() => {
    if (!(eagerLoad || sortPurchased) || !showSkeleton) {
      setSimLoading(false);
      return;
    }
    setSimLoading(true);
    const t = window.setTimeout(() => setSimLoading(false), 600);
    return () => window.clearTimeout(t);
  }, [eagerLoad, sortPurchased, showSkeleton, cleanedIds]);

  const orderedIds = useMemo(() => {
    if (!sortPurchased) return cleanedIds;
    return [...cleanedIds].sort((a, b) => Number(Boolean(byId(a)?.purchased)) - Number(Boolean(byId(b)?.purchased)));
  }, [cleanedIds, sortPurchased]);

  const { page, pages, paginate, showPagination, paginationPosition, truncate, perPage, setPage } = usePagination(
    orderedIds.length,
    opts,
    anchorRef,
  );
  const pagedIds = useMemo(
    () => slicePage(orderedIds, paginate ? page : undefined, perPage, truncate),
    [orderedIds, paginate, page, perPage, truncate],
  );

  const Block = componentMap[skuBlock];
  const Skel = componentMap.Skeleton;
  if (!Block) return null;

  return (
    <>
      {opts != null && <div ref={anchorRef} aria-hidden="true" style={{ position: "absolute", top: 0, height: 0 }} />}
      {showPagination && paginationPosition === "top" && <GridPaginationBar page={page} pages={pages} setPage={setPage} />}
      {simLoading && showSkeleton && Skel
        ? pagedIds.map((id, i) => (
            <Skel key={`${id}-${i}`}>
              <Block {...skuBlockProps} skuId={id} productId={id} />
            </Skel>
          ))
        : pagedIds.map((id, i) => <Block key={`${id}-${i}`} {...skuBlockProps} skuId={id} productId={id} />)}
      {showPagination && paginationPosition === "bottom" && <GridPaginationBar page={page} pages={pages} setPage={setPage} />}
    </>
  );
}

export interface LayoutNode {
  block: string;
  tag?: string;
  children?: Array<LayoutNode | string> | LayoutNode | string;
  [prop: string]: any;
}

export interface LayoutDocument {
  id: string;
  children: Array<LayoutNode | string>;
}

const DUMMY_TENANT = "dummy-tenant";

const DUMMY_SHOP_HOME: LayoutDocument = {
  id: "dummy-shop-home",
  children: [
    {
      block: "ContainedHero",
      bannerSrc: { src: SLUMBER_BANNER },
      logoSrc: { src: SLUMBER_LOGO },
      backgroundColor: "red",
      children: [
        {
          block: "InteractiveHScroll",
          children: [
            {
              block: "SubLayout",
              tenantId: DUMMY_TENANT,
              layoutId: "dummy-sku-list",
            },
          ],
        },
      ],
    },
    {
      block: "Section",
      verticalMargin: 48,
      padding: 0,
      children: [
        {
          block: "Grid",
          columns: 2,
          children: [
            {
              block: "FeaturedCollection",
              backgroundImage: { src: SLUMBER_BANNER },
              logoSrc: { src: SLUMBER_LOGO },
              supplementalImage: { src: SLUMBER_SUPPLEMENTAL },
              href: "",
              ctaText: "Take Me There",
            },
            {
              block: "FeaturedCollection",
              backgroundImage: { src: SLUMBER_BANNER },
              logoSrc: { src: SLUMBER_LOGO },
              supplementalImage: { src: SLUMBER_SUPPLEMENTAL },
              href: "",
              ctaText: "Take Me There",
            },
          ],
        },
      ],
    },
    {
      block: "SubLayout",
      tenantId: DUMMY_TENANT,
      layoutId: "dummy-orb-shelf",
    },
    {
      block: "SubTemplate",
      tenantId: DUMMY_TENANT,
      templateId: "dummy-popular-picks",
    },
  ],
};

const DUMMY_POPULAR_PICKS: LayoutDocument = {
  id: "dummy-popular-picks",
  children: [
    {
      block: "Section",
      verticalMargin: 32,
      padding: 0,
      children: [{ block: "Text", variant: "body-lg/semibold", content: "Popular Picks" }],
    },
    {
      block: "Section",
      verticalMargin: 32,
      padding: 0,
      children: [
        {
          block: "Grid",
          columns: 4,
          children: [
            {
              block: "SkuList",
              skuBlock: "GridItemShopProductCard",
              skuBlockProps: { auto: true },
              skuIds: [
                "1458472704167379109",
                "1447654091047178423",
                "1458472704251396148",
                "1436367668788592782",
                "1447654090439004170",
                "1458472704435945653",
                "1428438925021548544",
                "1428438924564631663",
                "1144308439720394944",
                "1432550258478682222",
                "1458483484598337682",
                "1432550258126229565",
                "1428438924539334718",
                "1458472704721158372",
                "1447654090539667609",
                "1333866045236314327",
                "1458472704524156959",
                "1447654090556571799",
                "1428438924648382626",
                "1417311919643299840",
                "1458472704192811088",
                "1432550258247995533",
                "1212569433839636530",
                "1447654090661302343",
                "1432550258465837086",
                "1447654090573217912",
                "1280621222496964630",
                "1447654090623549471",
                "1436367668897775757",
                "1458472704222171347",
              ],
            },
          ],
        },
      ],
    },
  ],
};

const DUMMY_ORB_SHELF: LayoutDocument = {
  id: "dummy-orb-shelf",
  children: [
    {
      block: "Section",
      verticalMargin: 8,
      padding: 0,
      children: [
        {
          block: "Stack",
          direction: "horizontal",
          justify: "space-between",
          align: "center",
          children: [
            { block: "Heading", content: "Discord Orb Exclusives", variant: "heading-lg/semibold" },
            { block: "Button", ctaText: "Shop All Discord Orb Exclusives", href: "", variant: "secondary" },
          ],
        },
      ],
    },
    {
      block: "Section",
      verticalMargin: 8,
      padding: 0,
      children: [
        {
          block: "InteractiveHScroll",
          children: [
            { block: "ShopProductCard", skuId: "1458472704079434020" },
            { block: "ShopProductCard", skuId: "1458472704167379109" },
            { block: "ShopProductCard", skuId: "1458472704192811088" },
            { block: "ShopProductCard", skuId: "1458472704222171347" },
          ],
        },
      ],
    },
  ],
};

const DUMMY_LAYOUTS: Record<string, Record<string, LayoutDocument>> = {
  [DUMMY_TENANT]: {
    "dummy-shop-home": DUMMY_SHOP_HOME,
    "dummy-orb-shelf": DUMMY_ORB_SHELF,
    "dummy-sku-list": {
      id: "dummy-sku-list",
      children: [
        {
          block: "SkuList",
          skuBlock: "ShopProductCard",
          skuIds: [
            "1458472704079434020",
            "1458472704167379109",
            "1458472704251396148",
            "1458472704192811088",
            "1458472704222171347",
            "1458472704272498709",
            "1458472704306053202",
            "1458472704087818312",
            "1458472704096075816",
            "1458472704104599666",
            "1458472704112984085",
            "1458472704142217441",
          ],
        },
      ],
    },
  },
};

const DUMMY_TEMPLATES: Record<string, Record<string, LayoutDocument>> = {
  [DUMMY_TENANT]: {
    "dummy-popular-picks": DUMMY_POPULAR_PICKS,
  },
};

const LOADING_LAYOUT_IDS = new Set(["dummy-skeleton"]);
const LOADING_TEMPLATE_IDS = new Set(["dummy-skeleton-template"]);

const DUMMY_SKELETON_SHOWCASE: LayoutDocument = {
  id: "dummy-show-of-skeletons",
  children: [
    {
      block: "ContainedHero",
      bannerSrc: { src: SLUMBER_BANNER },
      logoSrc: { src: SLUMBER_LOGO },
      backgroundColor: "rgb(25, 32, 86)",
      children: [
        {
          block: "SubLayout",
          tenantId: DUMMY_TENANT,
          layoutId: "dummy-skeleton",
          skeleton: [
            {
              block: "InteractiveHScroll",
              children: [
                { block: "Skeleton", children: [{ block: "ShopProductCard", skuId: "1458472704079434020" }] },
                { block: "Skeleton", children: [{ block: "ShopProductCard", skuId: "1458472704167379109" }] },
                { block: "Skeleton", children: [{ block: "ShopProductCard", skuId: "1458472704192811088" }] },
                { block: "Skeleton", children: [{ block: "ShopProductCard", skuId: "1458472704222171347" }] },
                { block: "Skeleton", children: [{ block: "ShopProductCard", skuId: "1458472704272498709" }] },
                { block: "Skeleton", children: [{ block: "ShopProductCard", skuId: "1458472704306053202" }] },
                { block: "Skeleton", children: [{ block: "ShopProductCard", skuId: "1458472704087818312" }] },
                { block: "Skeleton", children: [{ block: "ShopProductCard", skuId: "1458472704096075816" }] },
              ],
            },
          ],
        },
      ],
    },
  ],
};

const RECURSIVE_BLOCKS = new Set(["SkuList", "SubLayout", "SubTemplate"]);

function AnyBlock() {
  return null;
}

function SubLayout({
  layoutId,
  tenantId,
  skeleton,
  componentMap,
  renderLayout,
}: {
  layoutId: string;
  tenantId: string;
  skeleton?: LayoutNode[];
  componentMap: Record<string, ComponentType<any>>;
  renderLayout: (props: { layout: LayoutDocument; overrides?: Record<string, ComponentType<any>> }) => ReactNode;
}) {
  const loading = LOADING_LAYOUT_IDS.has(layoutId);
  const layout = DUMMY_LAYOUTS[tenantId]?.[layoutId] ?? null;
  if (loading && skeleton != null) {
    return renderLayout({ overrides: componentMap, layout: { id: "skeleton", children: skeleton } });
  }
  if (!layout) return null;
  return renderLayout({ layout, overrides: componentMap });
}

function SubTemplate({
  templateId,
  tenantId,
  skeleton,
  componentMap,
  renderLayout,
}: {
  templateId: string;
  tenantId: string;
  skeleton?: LayoutNode[];
  componentMap: Record<string, ComponentType<any>>;
  renderLayout: (props: { layout: LayoutDocument; overrides?: Record<string, ComponentType<any>> }) => ReactNode;
}) {
  const loading = LOADING_TEMPLATE_IDS.has(templateId);
  const layout = DUMMY_TEMPLATES[tenantId]?.[templateId] ?? null;
  if (loading && skeleton != null) {
    return renderLayout({ overrides: componentMap, layout: { id: "skeleton", children: skeleton } });
  }
  if (!layout) return null;
  return renderLayout({ layout, overrides: componentMap });
}

const COMPONENT_REGISTRY: Record<string, ComponentType<any>> = {
  ContainedHero,
  FullHero,
  NarrowContent,
  FullBleedContent,
  InteractiveHScroll,
  Carousel: LayoutCarousel,
  Grid: LayoutGrid,
  GridItem: LayoutGridItem,
  Section: LayoutSection,
  Card: LayoutCard,
  BackgroundImage: LayoutBackgroundImage,
  GradientBackground: LayoutGradientBackground,
  Skeleton: LayoutSkeleton,
  FeaturedChip,
  FeaturedCollection,
  FeaturedProduct,
  ShopProductCard: LayoutShopProductCard,
  GridItemShopProductCard: LayoutGridItemShopProductCard,
  SkuList: LayoutSkuList,
  SubLayout,
  SubTemplate,
  Button: LayoutButton,
  Heading: LayoutHeading,
  Stack: LayoutStack,
  Text: LayoutText,
  Tooltip: LayoutTooltip,
  Image: LayoutImage,
  Any: AnyBlock,
};

function useComponentRegistry(overrides?: Record<string, ComponentType<any>>) {
  return useMemo(() => {
    if (!overrides) return COMPONENT_REGISTRY;
    return { ...COMPONENT_REGISTRY, ...overrides };
  }, [overrides]);
}

function renderNode(node: LayoutNode | string, registry: Record<string, ComponentType<any>>, key?: number): ReactNode {
  if (typeof node === "string") return node;
  if (!node || typeof node !== "object" || typeof node.block !== "string") return null;
  const tagKey = node.block === "Any" && typeof node.tag === "string" ? `Any:${node.tag}` : node.block;
  const { block, children: rawChildren, ...rest } = node;
  const Comp = registry[tagKey] ?? registry[block];
  if (!Comp) return null;
  let kids: ReactNode = null;
  if (rawChildren != null) {
    kids = Array.isArray(rawChildren)
      ? rawChildren.map((c, idx) => renderNode(c, registry, idx))
      : renderNode(rawChildren, registry);
  }
  const extraProps = RECURSIVE_BLOCKS.has(block)
    ? { ...rest, componentMap: registry, renderLayout: renderLayoutFn }
    : rest;
  return (
    <Comp key={key} {...extraProps}>
      {kids}
    </Comp>
  );
}

function buildLayoutTree(doc: LayoutDocument, registry: Record<string, ComponentType<any>>): ReactNode {
  if (!doc || !Array.isArray(doc.children)) return null;
  return doc.children.map((node, i) => renderNode(node, registry, i));
}

class LayoutErrorBoundary extends Component<
  { onError?: () => void; children?: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onError?.();
  }
  componentDidUpdate(prevProps: { children?: ReactNode }) {
    if (this.state.hasError && prevProps.children !== this.props.children) {
      this.setState({ hasError: false });
    }
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

export function LayoutRenderer({
  layout,
  overrides,
  onError,
  onEmptyLayout,
}: {
  layout: LayoutDocument;
  overrides?: Record<string, ComponentType<any>>;
  onError?: () => void;
  onEmptyLayout?: () => void;
}) {
  const registry = useComponentRegistry(overrides);
  const tree = useMemo(() => buildLayoutTree(layout, registry), [layout, registry]);
  useEffect(() => {
    if (layout.children.length === 0) onEmptyLayout?.();
  }, [layout, onEmptyLayout]);
  return <LayoutErrorBoundary onError={onError}>{tree}</LayoutErrorBoundary>;
}

function renderLayoutFn(props: { layout: LayoutDocument; overrides?: Record<string, ComponentType<any>> }) {
  return <LayoutRenderer {...props} />;
}

function LayoutSurface({
  prioritizedCurrency,
  children,
}: {
  prioritizedCurrency?: "orbs" | "usd";
  children: ReactNode;
}) {
  const [openProduct, setOpenProduct] = useState<Product | null>(null);
  const ctx = useMemo(
    () => ({ prioritizedCurrency, onOpenProduct: setOpenProduct }),
    [prioritizedCurrency],
  );
  return (
    <ShopCardContext.Provider value={ctx}>
      {children}
      <ProductDetailsModal product={openProduct} onClose={() => setOpenProduct(null)} />
    </ShopCardContext.Provider>
  );
}

const JSON_TOKEN_RE = /("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g;

function HighlightedJson({ code }: { code: string }) {
  const tokens = useMemo(() => {
    const out: ReactNode[] = [];
    let last = 0;
    let m: RegExpExecArray | null;
    JSON_TOKEN_RE.lastIndex = 0;
    let i = 0;
    while ((m = JSON_TOKEN_RE.exec(code)) !== null) {
      if (m.index > last) out.push(code.slice(last, m.index));
      const tok = m[0];
      let cls = "hljs-number";
      if (tok.startsWith('"')) {
        if (m[2]) {
          const colonIdx = tok.lastIndexOf(":");
          out.push(
            <span key={i++} className="hljs-attr">
              {tok.slice(0, colonIdx)}
            </span>,
          );
          out.push(tok.slice(colonIdx));
          last = JSON_TOKEN_RE.lastIndex;
          continue;
        }
        cls = "hljs-string";
      } else if (/^(?:true|false|null)$/.test(tok)) {
        cls = "hljs-literal";
      }
      out.push(
        <span key={i++} className={cls}>
          {tok}
        </span>,
      );
      last = JSON_TOKEN_RE.lastIndex;
    }
    if (last < code.length) out.push(code.slice(last));
    return out;
  }, [code]);

  return <code className="hljs language-json">{tokens}</code>;
}

function LayoutJsonEditor({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const trailingNewlines = value.match(/\n*$/)?.[0] ?? "";
  const body = value.slice(0, value.length - trailingNewlines.length);

  return (
    <div className="layoutEditorContainer_5VXxDu">
      <pre className="highlightLayer_5VXxDu" aria-hidden="true">
        <HighlightedJson code={body} />
        {trailingNewlines}
      </pre>
      <textarea
        ref={textareaRef}
        className="textareaLayer_5VXxDu"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={(e) => {
          const ta = e.currentTarget;
          const pre = ta.previousElementSibling;
          if (pre) {
            pre.scrollTop = ta.scrollTop;
            pre.scrollLeft = ta.scrollLeft;
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Tab") {
            e.preventDefault();
            const ta = e.currentTarget;
            const start = ta.selectionStart;
            const end = ta.selectionEnd;
            if (e.shiftKey) {
              const lineStart = value.lastIndexOf("\n", start - 1) + 1;
              const lineEnd = value.indexOf("\n", start);
              const line = value.substring(lineStart, lineEnd === -1 ? value.length : lineEnd);
              let spaces = 0;
              for (let i = 0; i < Math.min(2, line.length); i++) {
                if (line[i] === " ") spaces++;
                else break;
              }
              if (spaces > 0) {
                onChange(value.substring(0, lineStart) + value.substring(lineStart + spaces));
                setTimeout(() => {
                  if (textareaRef.current) {
                    const pos = Math.max(lineStart, start - spaces);
                    textareaRef.current.selectionStart = textareaRef.current.selectionEnd = pos;
                  }
                }, 0);
              }
            } else {
              onChange(value.substring(0, start) + "  " + value.substring(end));
              setTimeout(() => {
                if (textareaRef.current) {
                  textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
                }
              }, 0);
            }
          }
        }}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        rows={30}
      />
    </div>
  );
}

function SampleSkuFooter() {
  const samples = [
    { label: "Avatar Decoration", id: "1458472704192811088" },
    { label: "Profile Effect", id: "1458479739110166560" },
    { label: "Nameplate", id: "1458472704524156959" },
  ];
  return (
    <>
      <hr className="sectionDivider_gifbxe" style={{ margin: "16px 0" }} />
      <Text variant="body-md/semibold">Sample Skus:</Text>
      {samples.map((s) => (
        <Stack key={s.id} direction="horizontal" gap={8} align="center" style={{ marginTop: 4 }}>
          <Text variant="body-sm/semibold">{s.label}</Text>
          <CopyableSku skuId={s.id} />
        </Stack>
      ))}
    </>
  );
}

function CopyableSku({ skuId }: { skuId: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Tooltip text={copied ? "Copied!" : "Copy"}>
      <Clickable
        style={{ cursor: "pointer" }}
        onClick={() => {
          navigator.clipboard?.writeText(skuId).catch(() => {});
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1200);
        }}
      >
        <Text variant="body-sm/normal">{skuId}</Text>
      </Clickable>
    </Tooltip>
  );
}

function GridDemoBox({ color, children }: { color: string; children?: ReactNode }) {
  return (
    <div
      style={{
        background: color,
        minHeight: 120,
        height: "100%",
        borderRadius: 8,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "white",
        fontWeight: "bold",
      }}
    >
      {children}
    </div>
  );
}

function CardDemoFill() {
  return <div style={{ background: "rgba(255, 255, 255, 0.6)", height: 120, minWidth: 120 }} />;
}

function SectionDemoFill() {
  return <div style={{ background: "rgba(255, 255, 255, 0.6)", height: 120 }} />;
}

function CarouselDemoSlide() {
  return <div style={{ background: "rgba(255, 255, 255, 0.6)", height: 240 }} />;
}

function CarouselCircleSlide() {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", width: "100%", height: "100%" }}>
      <div style={{ height: 96, width: 96, borderRadius: 48, background: "grey" }} />
    </div>
  );
}

function HeroChildTile() {
  return <div style={{ height: 250, width: 250, background: "pink", borderRadius: 6 }} />;
}

function StackDemoCard({ color, children }: { color: string; children: ReactNode }) {
  return (
    <div
      className="card_qCN-Ri cardPrimary_qCN-Ri"
      style={{ backgroundColor: color, padding: "16px", minWidth: "100px", minHeight: "100px" }}
    >
      <Text variant="body-md/semibold">{children}</Text>
    </div>
  );
}

const SPACE_OPTIONS = [
  { id: "xxs", label: "xxs", value: "xxs" },
  { id: "xs", label: "xs", value: "xs" },
  { id: "sm", label: "sm", value: "sm" },
  { id: "md", label: "md", value: "md" },
  { id: "lg", label: "lg", value: "lg" },
  { id: "xl", label: "xl", value: "xl" },
  { id: "xxl", label: "xxl", value: "xxl" },
  { id: "none", label: "0px", value: "0" },
  { id: "4px", label: "4px", value: "4" },
  { id: "6px", label: "6px", value: "6" },
  { id: "8px", label: "8px", value: "8" },
  { id: "12px", label: "12px", value: "12" },
  { id: "16px", label: "16px", value: "16" },
  { id: "20px", label: "20px", value: "20" },
  { id: "24px", label: "24px", value: "24" },
  { id: "32px", label: "32px", value: "32" },
  { id: "40px", label: "40px", value: "40" },
];

function LayoutBuilderStory() {
  const [text, setText] = useState(() => JSON.stringify(DUMMY_SHOP_HOME, null, 2));
  const [validJson, setValidJson] = useState(text);

  useEffect(() => {
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === "object" && Array.isArray(parsed.children)) {
        buildLayoutTree(parsed, COMPONENT_REGISTRY);
        setValidJson(text);
      }
    } catch {
    }
  }, [text]);

  const parsedLayout = useMemo<LayoutDocument>(() => JSON.parse(validJson), [validJson]);

  return (
    <LayoutSurface>
      <div style={{ width: "100%" }}>
        <LayoutJsonEditor value={text} onChange={setText} />
        <hr className="sectionDivider_gifbxe" style={{ margin: "12px 0" }} />
        <LayoutRenderer layout={parsedLayout} />
      </div>
    </LayoutSurface>
  );
}

const ORB_HOME_LAYOUT: LayoutDocument = {
  id: "orb-home",
  children: [
    {
      block: "Section",
      children: [
        { block: "Section", verticalMargin: 256, children: [] },
        {
          block: "Stack",
          direction: "horizontal",
          justify: "space-between",
          align: "center",
          children: [
            {
              block: "Stack",
              direction: "vertical",
              gap: 8,
              children: [
                { block: "Heading", variant: "heading-xxl/semibold", content: "Introducing Discord Orbs" },
                {
                  block: "Text",
                  variant: "body-lg/normal",
                  content: "Reward your play. Earn through Quests. Spend in the Shop",
                },
              ],
            },
            { block: "Button", href: "", ctaText: "Go to Quest Home" },
          ],
        },
        { block: "Section", verticalMargin: 64, children: [] },
        {
          block: "Section",
          children: [
            {
              block: "Grid",
              columns: 4,
              children: [
                {
                  block: "SkuList",
                  eagerLoad: true,
                  showSkeleton: true,
                  sortPurchased: true,
                  skuBlock: "ShopProductCard",
                  skuIds: [
                    "1333912750274904064",
                    "1342211853484429445",
                    "1427463138634109025",
                    "1427463138634109026",
                    "1427463138634109027",
                    "1332505467980873728",
                    "1427463138634109028",
                    "1351351503339913256",
                    "1427463138646954035",
                    "1427463138646954036",
                  ],
                },
              ],
            },
          ],
        },
        {
          block: "Section",
          children: [
            {
              block: "BackgroundImage",
              backgroundImage: { src: ORB_DARK_ASSET },
              children: [
                {
                  block: "Grid",
                  columns: 2,
                  children: [
                    {
                      block: "Stack",
                      direction: "vertical",
                      children: [
                        { block: "Heading", variant: "heading-xxl/semibold", content: "What can I get with orbs?" },
                        {
                          block: "Text",
                          variant: "body-md/normal",
                          content: "Spend Orbs on exclusives or grab your favorites from the shop",
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

function OrbHomeStory() {
  return (
    <div style={{ position: "relative", width: "100%" }}>
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          opacity: 0.4,
          top: -168,
          left: 0,
          right: 0,
          backgroundImage: `url('${ORB_LIGHT_ASSET}')`,
          backgroundSize: "contain",
          backgroundRepeat: "no-repeat",
          pointerEvents: "none",
        }}
      />
      <LayoutSurface prioritizedCurrency="orbs">
        <div style={{ position: "relative" }}>
          <LayoutRenderer layout={ORB_HOME_LAYOUT} />
        </div>
      </LayoutSurface>
    </div>
  );
}

function ThemedImagesStory({ lightAsset, darkAsset }: { lightAsset: string; darkAsset: string }) {
  const layout = useMemo<LayoutDocument>(
    () => ({
      id: "themed-images",
      children: [
        {
          block: "BackgroundImage",
          backgroundImage: { src: { light: lightAsset, dark: darkAsset } },
          children: [
            {
              block: "Stack",
              direction: "vertical",
              children: [
                { block: "Heading", variant: "heading-xl/semibold", content: "Theme-aware images" },
                { block: "Text", variant: "body-md/normal", content: "Switch your app theme to see this change" },
                {
                  block: "Text",
                  variant: "body-sm/normal",
                  content: "(Light shows multiple orbs, dark shows hands holding an orb)",
                },
              ],
            },
          ],
        },
      ],
    }),
    [lightAsset, darkAsset],
  );
  return (
    <div style={{ width: "100%" }}>
      <LayoutRenderer layout={layout} />
    </div>
  );
}

function InteractiveHScrollStory() {
  const [count, setCount] = useState(15);
  const [gap, setGap] = useState("8");
  const [edgeFade, setEdgeFade] = useState("xl");
  const [hideDisabled, setHideDisabled] = useState(true);

  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, idx) => (
        <Clickable key={idx} className="child_52ipai" onClick={() => navigateLayoutHref(`item-${idx}`)}>
          <Stack direction="vertical" justify="space-between" align="center" gap={4}>
            <div>{idx}</div>
            {idx % 3 === 0 && (
              <Button
                size="sm"
                text="Click Me"
                onClick={(e) => {
                  e.stopPropagation();
                  navigateLayoutHref(`clicked button ${idx}`);
                }}
              />
            )}
          </Stack>
        </Clickable>
      )),
    [count],
  );

  return (
    <div style={{ width: "100%" }}>
      <InteractiveHScroll gap={gap} edgeFade={edgeFade} hideActionsWhenDisabled={hideDisabled}>
        {items}
      </InteractiveHScroll>
      <hr className="sectionDivider_gifbxe" style={{ margin: "16px 0" }} />
      <div className="inputGroup_gifbxe">
        <Checkbox
          checked={hideDisabled}
          onChange={(c) => setHideDisabled(c)}
          label="Hide Actions When Disabled"
        />
        <TextInput
          type="number"
          min={0}
          value={count.toString()}
          onChange={(v) => setCount(Math.max(0, Math.min(100, Number(v) || 0)))}
          label="Children Count"
        />
      </div>
      <div className="inputGroup_gifbxe" style={{ marginTop: 12 }}>
        <Select
          value={gap}
          options={SPACE_OPTIONS}
          onSelectionChange={(v) => setGap(String(v))}
          label="Children Gap"
          selectionMode="single"
          fullWidth
        />
      </div>
      <div className="inputGroup_gifbxe" style={{ marginTop: 12 }}>
        <Select
          value={edgeFade}
          options={SPACE_OPTIONS}
          onSelectionChange={(v) => setEdgeFade(String(v))}
          label="Edge Fade Space"
          selectionMode="single"
          fullWidth
        />
      </div>
    </div>
  );
}

export type LayoutStoryDef = {
  component: ComponentType<Record<string, any>>;
  controls?: Record<string, ControlDef>;
  docs?: string;
};

export const LAYOUT_SYSTEM_REAL: Record<string, LayoutStoryDef> = {
  "layout-builder": { component: () => <LayoutBuilderStory /> },
  "orb-home": { component: () => <OrbHomeStory /> },
  "themed-images": {
    component: (p) => <ThemedImagesStory lightAsset={p.lightAsset} darkAsset={p.darkAsset} />,
    controls: {
      lightAsset: { label: "Light Asset URL", type: "text", defaultValue: ORB_LIGHT_ASSET },
      darkAsset: { label: "Dark Asset URL", type: "text", defaultValue: ORB_DARK_ASSET },
    },
  },
  "layout-system-string": {
    component: (p) => {
      const resolved = resolveLayoutString(p.text ?? "");
      return (
        <div style={{ width: "100%" }}>
          <Text variant="body-lg/semibold">
            Any registered string key can be used to reference client-side international strings
          </Text>
          <Text variant="body-md/normal">Strings are registered in `useLayoutSystemString.tsx`</Text>
          <br />
          <hr className="sectionDivider_gifbxe" />
          <br />
          <Text variant="body-md/semibold">Received: {p.text}</Text>
          <Text variant="body-md/semibold">Resolved: {resolved}</Text>
        </div>
      );
    },
    controls: {
      text: { label: "Text", type: "text", defaultValue: "COLLECTIBLES_SHOP_THE_COLLECTION" },
    },
  },

  "layout-system-button": {
    component: (p) => (
      <div style={{ width: "100%" }}>
        <Text variant="body-lg/semibold">Button component for Layout System interactions.</Text>
        <Stack direction="vertical" gap={8} align="start" style={{ marginTop: 12 }}>
          <LayoutButton href={p.href} ctaText={p.ctaText} variant={p.variant} />
          <hr className="sectionDivider_gifbxe" style={{ margin: "8px 0" }} />
          <LayoutButton href={p.href} ctaText="Variant = primary" variant="primary" />
          <LayoutButton href={p.href} ctaText="Variant = secondary" variant="secondary" />
          <LayoutButton href={p.href} ctaText="Variant = critical-primary" variant="critical-primary" />
          <LayoutButton href={p.href} ctaText="Variant = critical-secondary" variant="critical-secondary" />
          <LayoutButton href={p.href} ctaText="Variant = active" variant="active" />
          <LayoutButton href={p.href} ctaText="Variant = overlay-primary" variant="overlay-primary" />
          <LayoutButton href={p.href} ctaText="Variant = overlay-secondary" variant="overlay-secondary" />
          <LayoutButton href={p.href} ctaText="Variant = expressive" variant="expressive" />
        </Stack>
      </div>
    ),
    controls: {
      href: { type: "text", label: "URL", defaultValue: "https://discord.com" },
      ctaText: { type: "text", label: "Button Text", defaultValue: "Click Me" },
      variant: {
        type: "select",
        label: "Variant",
        defaultValue: "secondary",
        options: [
          { label: "Primary", value: "primary" },
          { label: "Secondary", value: "secondary" },
          { label: "Critical Primary", value: "critical-primary" },
          { label: "Critical Secondary", value: "critical-secondary" },
          { label: "Active", value: "active" },
          { label: "Overlay Primary", value: "overlay-primary" },
          { label: "Overlay Secondary", value: "overlay-secondary" },
          { label: "Expressive", value: "expressive" },
        ],
      },
    },
  },
  "layout-system-heading": {
    component: (p) => (
      <div style={{ width: "100%" }}>
        <Text variant="body-lg/semibold">Heading component for Layout System content.</Text>
        <LayoutHeading content={p.content} variant={p.variant} />
        <hr className="sectionDivider_gifbxe" style={{ margin: "12px 0" }} />
        <LayoutHeading content="Variant = heading-xs/medium" variant="heading-xs/medium" />
        <LayoutHeading content="Variant = heading-xs/semibold" variant="heading-xs/semibold" />
        <LayoutHeading content="Variant = heading-sm/medium" variant="heading-sm/medium" />
        <LayoutHeading content="Variant = heading-sm/semibold" variant="heading-sm/semibold" />
        <LayoutHeading content="Variant = heading-lg/medium" variant="heading-lg/medium" />
        <LayoutHeading content="Variant = heading-lg/semibold" variant="heading-lg/semibold" />
      </div>
    ),
    controls: {
      content: { type: "text", label: "Content", defaultValue: "Hello, world!" },
      variant: {
        type: "select",
        label: "Variant",
        defaultValue: "heading-sm/semibold",
        options: [
          { label: "heading-xs/medium", value: "heading-xs/medium" },
          { label: "heading-xs/semibold", value: "heading-xs/semibold" },
          { label: "heading-sm/medium", value: "heading-sm/medium" },
          { label: "heading-sm/semibold", value: "heading-sm/semibold" },
          { label: "heading-lg/medium", value: "heading-lg/medium" },
          { label: "heading-lg/semibold", value: "heading-lg/semibold" },
        ],
      },
    },
  },
  "layout-system-stack": {
    component: (p) => (
      <div style={{ width: "100%" }}>
        <Text variant="body-lg/semibold">Stack component for Layout System.</Text>
        <div style={{ border: "1px dashed #ccc", padding: "16px", marginTop: 8 }}>
          <LayoutStack direction={p.direction} align={p.align} justify={p.justify}>
            <StackDemoCard color="#5865F2">Item 1</StackDemoCard>
            <StackDemoCard color="#57F287">Item 2</StackDemoCard>
            <StackDemoCard color="#FEE75C">Item 3</StackDemoCard>
          </LayoutStack>
        </div>
        <hr className="sectionDivider_gifbxe" style={{ margin: "16px 0" }} />
        <Text variant="body-md/semibold">Horizontal Stack</Text>
        <div style={{ border: "1px dashed #ccc", padding: "16px", marginTop: 8, marginBottom: 16 }}>
          <LayoutStack direction="horizontal" align={p.align} justify={p.justify}>
            <StackDemoCard color="#5865F2">Item 1</StackDemoCard>
            <StackDemoCard color="#57F287">Item 2</StackDemoCard>
            <StackDemoCard color="#FEE75C">Item 3</StackDemoCard>
          </LayoutStack>
        </div>
        <Text variant="body-md/semibold">Vertical Stack</Text>
        <div style={{ border: "1px dashed #ccc", padding: "16px", marginTop: 8 }}>
          <LayoutStack direction="vertical" align={p.align} justify={p.justify}>
            <StackDemoCard color="#5865F2">Item 1</StackDemoCard>
            <StackDemoCard color="#57F287">Item 2</StackDemoCard>
            <StackDemoCard color="#FEE75C">Item 3</StackDemoCard>
          </LayoutStack>
        </div>
      </div>
    ),
    controls: {
      direction: {
        type: "select",
        label: "Direction",
        defaultValue: "vertical",
        options: [
          { label: "Horizontal", value: "horizontal" },
          { label: "Vertical", value: "vertical" },
        ],
      },
      align: {
        type: "select",
        label: "Align",
        defaultValue: "start",
        options: [
          { label: "Start", value: "start" },
          { label: "Center", value: "center" },
          { label: "End", value: "end" },
          { label: "Stretch", value: "stretch" },
        ],
      },
      justify: {
        type: "select",
        label: "Justify",
        defaultValue: "start",
        options: [
          { label: "Start", value: "start" },
          { label: "Center", value: "center" },
          { label: "End", value: "end" },
          { label: "Space Between", value: "space-between" },
          { label: "Space Around", value: "space-around" },
        ],
      },
    },
  },
  "layout-system-text": {
    component: (p) => (
      <div style={{ width: "100%" }}>
        <Text variant="body-lg/semibold">Text component for Layout System content.</Text>
        <LayoutText content={p.content} variant={p.variant} />
        <hr className="sectionDivider_gifbxe" style={{ margin: "12px 0" }} />
        <LayoutText content="Variant = body-xs/normal" variant="body-xs/normal" />
        <LayoutText content="Variant = body-sm/normal" variant="body-sm/normal" />
        <LayoutText content="Variant = body-sm/medium" variant="body-sm/medium" />
        <LayoutText content="Variant = body-sm/semibold" variant="body-sm/semibold" />
        <LayoutText content="Variant = body-md/normal" variant="body-md/normal" />
        <LayoutText content="Variant = body-md/medium" variant="body-md/medium" />
        <LayoutText content="Variant = body-md/semibold" variant="body-md/semibold" />
        <LayoutText content="Variant = body-lg/normal" variant="body-lg/normal" />
        <LayoutText content="Variant = body-lg/medium" variant="body-lg/medium" />
        <LayoutText content="Variant = body-lg/semibold" variant="body-lg/semibold" />
      </div>
    ),
    controls: {
      content: { type: "text", label: "Content", defaultValue: "Hello, world!" },
      variant: {
        type: "select",
        label: "Variant",
        defaultValue: "body-md/normal",
        options: [
          { label: "body-xs/normal", value: "body-xs/normal" },
          { label: "body-sm/normal", value: "body-sm/normal" },
          { label: "body-sm/medium", value: "body-sm/medium" },
          { label: "body-sm/semibold", value: "body-sm/semibold" },
          { label: "body-md/normal", value: "body-md/normal" },
          { label: "body-md/medium", value: "body-md/medium" },
          { label: "body-md/semibold", value: "body-md/semibold" },
          { label: "body-lg/normal", value: "body-lg/normal" },
          { label: "body-lg/medium", value: "body-lg/medium" },
          { label: "body-lg/semibold", value: "body-lg/semibold" },
        ],
      },
    },
  },
  "layout-system-tooltip": {
    component: (p) => (
      <LayoutTooltip text={p.text} position={p.position}>
        <div style={{ width: 300, background: "pink", borderRadius: 8, padding: 12 }}>
          <Text variant="body-lg/semibold">Hover me.</Text>
        </div>
      </LayoutTooltip>
    ),
    controls: {
      text: { type: "text", label: "Content", defaultValue: "Hello, world!" },
      position: {
        type: "select",
        label: "Position",
        defaultValue: "top",
        options: [
          { label: "top", value: "top" },
          { label: "left", value: "left" },
          { label: "right", value: "right" },
          { label: "bottom", value: "bottom" },
        ],
      },
    },
  },

  grid: {
    component: (p) => (
      <div style={{ width: "100%" }}>
        <Text variant="body-lg/semibold">
          Grid is used to create a responsive grid layout. It takes a columns prop to define the number of columns (1-6). The grid automatically becomes responsive on smaller screens.
        </Text>
        <br />
        <Text variant="body-lg/semibold">
          GridItem is (optionally) used to set the size of a grid itme in the grid.
        </Text>
        <div style={{ marginTop: 24 }}>
          <LayoutGrid
            columns={p.columns}
            paginationOptions={{
              paginationStrategy: p.paginationStrategy,
              perPage: p.perPage,
              paginationPosition: p.paginationPosition,
            }}
          >
            <GridDemoBox color="red" />
            <LayoutGridItem columns={p.gridItemColumns} rows={p.gridItemRows}>
              <GridDemoBox color="orange">
                <Text variant="body-lg/semibold">GridItem</Text>
              </GridDemoBox>
            </LayoutGridItem>
            <GridDemoBox color="yellow" />
            <GridDemoBox color="green" />
            <GridDemoBox color="blue" />
            <GridDemoBox color="violet" />
            <GridDemoBox color="red" />
            <GridDemoBox color="orange" />
            <GridDemoBox color="yellow" />
            <GridDemoBox color="green" />
            <GridDemoBox color="blue" />
            <GridDemoBox color="violet" />
            <GridDemoBox color="red" />
            <GridDemoBox color="orange" />
            <GridDemoBox color="yellow" />
            <GridDemoBox color="green" />
            <GridDemoBox color="blue" />
            <GridDemoBox color="violet" />
            <GridDemoBox color="red" />
            <GridDemoBox color="orange" />
            <GridDemoBox color="yellow" />
            <GridDemoBox color="green" />
            <GridDemoBox color="blue" />
            <GridDemoBox color="violet">
              <Text variant="body-lg/semibold">Last Child</Text>
            </GridDemoBox>
          </LayoutGrid>
        </div>
      </div>
    ),
    controls: {
      columns: { label: "Columns", type: "number", defaultValue: 3, minValue: 1, maxValue: 6 },
      paginationStrategy: {
        label: "Pagination Strategy",
        type: "select",
        defaultValue: "paginate",
        options: [
          { label: "Paginate", value: "paginate" },
          { label: "Truncate", value: "truncate" },
        ],
      },
      perPage: { label: "Grid Items per Page (default, all)", type: "number", defaultValue: 3, minValue: 0 },
      paginationPosition: {
        label: "Pagination Position",
        type: "select",
        defaultValue: "bottom",
        options: [
          { label: "Top", value: "top" },
          { label: "Bottom", value: "bottom" },
        ],
      },
      gridItemColumns: { label: "Grid Item Columns", type: "number", defaultValue: 1, minValue: 1, maxValue: 6 },
      gridItemRows: { label: "Grid Item Rows", type: "number", defaultValue: 1, minValue: 1, maxValue: 6 },
    },
  },
  card: {
    component: () => (
      <div style={{ width: "100%" }}>
        <Text variant="body-lg/semibold">
          Card wraps its children in a container that has border-radius and elevation on hover.
        </Text>
        <Text variant="body-lg/semibold">
          It will take up the full width of the parent, and the minimum height for its children
        </Text>
        <LayoutSection>
          {["red", "orange", "yellow", "green", "blue", "violet"].map((c) => (
            <LayoutCard key={c}>
              <div style={{ background: c }}>
                <CardDemoFill />
              </div>
            </LayoutCard>
          ))}
        </LayoutSection>
        <LayoutSection>
          <Text variant="body-md/normal">Cards inside of a horizontal stack with a min-width of 120px</Text>
          <LayoutStack direction="horizontal">
            {["red", "orange", "yellow", "green", "blue", "violet"].map((c) => (
              <LayoutCard key={c}>
                <div style={{ background: c }}>
                  <CardDemoFill />
                </div>
              </LayoutCard>
            ))}
          </LayoutStack>
        </LayoutSection>
      </div>
    ),
  },
  section: {
    component: (p) => (
      <div style={{ width: "100%" }}>
        <Text variant="body-lg/semibold">
          Section is used to space out sections of the page. It takes a vertical margin to apply margin above and below, as well as padding to inset its children.
        </Text>
        <div>
          {["red", "orange", "yellow", "green", "blue", "violet"].map((c) => (
            <div key={c} style={{ background: c }}>
              <LayoutSection verticalMargin={p.verticalMargin} padding={p.padding}>
                <SectionDemoFill />
              </LayoutSection>
            </div>
          ))}
        </div>
      </div>
    ),
    controls: {
      verticalMargin: { label: "Vertical Margin", type: "number", defaultValue: 16 },
      padding: { label: "Padding", type: "number", defaultValue: 8 },
    },
  },
  "background-image": {
    component: (p) => (
      <div style={{ width: "100%" }}>
        <Text variant="body-lg/semibold">
          Background Image just takes children and displays them in with a background image behind them, and some padding to add inset
        </Text>
        <LayoutBackgroundImage backgroundImage={{ src: p.backgroundImage }}>
          <LayoutSection>
            <LayoutGrid columns={2}>
              <LayoutStack direction="vertical">
                <Heading variant="heading-xxl/semibold">What can I get with orbs?</Heading>
                <Text variant="body-md/normal">
                  Spend Orbs on exclusives or grab your favorites from the shop
                </Text>
              </LayoutStack>
            </LayoutGrid>
          </LayoutSection>
        </LayoutBackgroundImage>
        <LayoutSection>
          <Text variant="body-lg/semibold">It also automatically handles animated asset urls</Text>
        </LayoutSection>
        <LayoutBackgroundImage backgroundImage={{ src: p.secondBackgroundImage }}>
          <LayoutSection>
            <LayoutGrid columns={2}>
              <LayoutStack direction="vertical" style={{ position: "relative", zIndex: 1 }}>
                <Heading variant="heading-xxl/semibold">What can I get with orbs?</Heading>
                <Text variant="body-md/normal">
                  Spend Orbs on exclusives or grab your favorites from the shop
                </Text>
              </LayoutStack>
            </LayoutGrid>
          </LayoutSection>
        </LayoutBackgroundImage>
      </div>
    ),
    controls: {
      backgroundImage: { label: "Background Image", type: "text", defaultValue: ORB_DARK_ASSET },
      secondBackgroundImage: { label: "Second Background Image", type: "text", defaultValue: ANIMATED_VIDEO_ASSET },
    },
  },
  "gradient-background": {
    component: (p) => {
      const colors = [p.color1, p.color2, p.color3].filter((c): c is string => Boolean(c));
      return (
        <div style={{ width: "100%" }}>
          <Text variant="body-lg/semibold">
            GradientBackground takes a `colors` array and renders a linear gradient behind its children at the given angle.
          </Text>
          <LayoutGradientBackground colors={colors} angle={p.angle}>
            <LayoutSection>
              <LayoutGrid columns={2}>
                <LayoutStack direction="vertical">
                  <Heading variant="heading-xxl/semibold">What can I get with orbs?</Heading>
                  <Text variant="body-md/normal">
                    Spend Orbs on exclusives or grab your favorites from the shop
                  </Text>
                </LayoutStack>
              </LayoutGrid>
            </LayoutSection>
          </LayoutGradientBackground>
        </div>
      );
    },
    controls: {
      color1: { label: "Color 1", type: "color", defaultValue: "#5865f2" },
      color2: { label: "Color 2", type: "color", defaultValue: "#eb459e" },
      color3: { label: "Color 3 (optional)", type: "color", defaultValue: "" },
      angle: { label: "Angle (deg)", type: "slider", defaultValue: 180, minValue: 0, maxValue: 360 },
    },
  },
  "interactive-h-scroll": { component: () => <InteractiveHScrollStory /> },
  carousel: {
    component: (p) => (
      <div style={{ width: "100%" }}>
        <Text variant="body-lg/normal">Carousel steps through the children with a swipe and fade animation.</Text>
        <Text variant="body-md/normal">
          It has very minimal configuration options, instead choosing to be opinionated about the functionality of a carousel in a Layout System world.
        </Text>
        <Text variant="body-md/normal">
          The carousel will pause slidding when the mouse hovers it, and resume on mouse leave.
        </Text>
        <LayoutSection>
          <LayoutCarousel slideDuration={p.slideDuration} paused={p.paused}>
            {["red", "orange", "yellow", "green", "blue", "violet"].map((c) => (
              <div key={c} style={{ background: c }}>
                <CarouselDemoSlide />
              </div>
            ))}
          </LayoutCarousel>
        </LayoutSection>
        <LayoutSection>
          <Text variant="body-md/normal">
            Here is an example of what a carousel inside of a card might look like for showing off different products
          </Text>
          <br />
          <LayoutCard>
            <div
              style={{
                background: "white",
                padding: 12,
                borderRadius: 8,
                aspectRatio: "1/1",
                maxWidth: 240,
                display: "flex",
                overflow: "hidden",
              }}
            >
              <LayoutCarousel slideDuration={p.slideDuration} paused={p.paused}>
                <CarouselCircleSlide />
                <CarouselCircleSlide />
                <CarouselCircleSlide />
                <CarouselCircleSlide />
                <CarouselCircleSlide />
              </LayoutCarousel>
            </div>
          </LayoutCard>
        </LayoutSection>
        <LayoutSection>
          <Text variant="body-md/normal">And here is an example of a FeaturedBlock Carousel</Text>
          <br />
          <LayoutCarousel slideDuration={p.slideDuration} paused={p.paused}>
            {[0, 1, 2, 3].map((i) => (
              <FeaturedCollection
                key={i}
                href=""
                backgroundImage={{ src: SLUMBER_BANNER }}
                logoSrc={{ src: SLUMBER_LOGO }}
                supplementalImage={{ src: SLUMBER_SUPPLEMENTAL }}
                ctaText="View The Collection"
              />
            ))}
          </LayoutCarousel>
        </LayoutSection>
      </div>
    ),
    controls: {
      slideDuration: { label: "Slide Duration (production default is 5000)", type: "number", defaultValue: 2500 },
      paused: { label: "Pause", type: "boolean", defaultValue: false },
    },
  },
  skeleton: {
    component: () => (
      <LayoutSurface>
        <div style={{ width: "100%" }}>
          <Text variant="body-lg/semibold">
            Skeleton provides a loading placeholder with a shimmer effect while content is being loaded.
          </Text>
          <Text variant="body-lg/normal">
            Skeleton hides its children and applies a mask over the whole container of the child
          </Text>
          <Text variant="body-lg/normal">
            Skeleton always puts a border radius on the shimmer. It might not match the child&apos;s radius.
          </Text>
          <LayoutSection>
            <Text variant="body-md/normal">Basic rectangular skeleton</Text>
            <LayoutSkeleton>
              <div style={{ height: 120, width: "100%", background: "transparent" }} />
            </LayoutSkeleton>
          </LayoutSection>
          <Text variant="body-lg/normal">
            Here we have a Grid with three Skeleton children that are wrapping three ShopProductCard to simulate a shop loading state
          </Text>
          <LayoutSection>
            <LayoutGrid columns={3}>
              <LayoutSkeleton>
                <LayoutShopProductCard skuId="1458472704192811088" />
              </LayoutSkeleton>
              <LayoutSkeleton>
                <LayoutShopProductCard skuId="1458472704192811088" />
              </LayoutSkeleton>
              <LayoutSkeleton>
                <LayoutShopProductCard skuId="1458472704192811088" />
              </LayoutSkeleton>
            </LayoutGrid>
          </LayoutSection>
          <Text variant="body-lg/normal">
            Here we have a Grid with two Skeleton children that are wrapping two FeaturedCollection to simulate a shop loading state
          </Text>
          <LayoutSection>
            <LayoutGrid columns={2}>
              <LayoutSkeleton>
                <FeaturedCollection
                  backgroundImage={{ src: SLUMBER_BANNER }}
                  logoSrc={{ src: SLUMBER_LOGO }}
                  supplementalImage={{ src: SLUMBER_SUPPLEMENTAL }}
                  href=""
                  ctaText="Take Me There"
                />
              </LayoutSkeleton>
              <LayoutSkeleton>
                <FeaturedCollection
                  backgroundImage={{ src: SLUMBER_BANNER }}
                  logoSrc={{ src: SLUMBER_LOGO }}
                  supplementalImage={{ src: SLUMBER_SUPPLEMENTAL }}
                  href=""
                  ctaText="Take Me There"
                />
              </LayoutSkeleton>
            </LayoutGrid>
          </LayoutSection>
        </div>
      </LayoutSurface>
    ),
  },

  "narrow-content": {
    component: (p) => (
      <div style={{ background: "#5865f2", width: "100%" }}>
        <NarrowContent padding={p.padding}>
          <div style={{ background: "white", color: "#000", padding: 16, fontWeight: "bold" }}>
            Content constrained to 1080px, centered
          </div>
        </NarrowContent>
      </div>
    ),
    controls: {
      padding: { label: "Padding", type: "number", defaultValue: 32, minValue: 0 },
    },
  },
  "full-bleed-content": {
    component: (p) => (
      <div style={{ background: "#5865f2", width: "100%" }}>
        <FullBleedContent padding={p.padding}>
          <div style={{ background: "white", color: "#000", padding: 16, fontWeight: "bold" }}>
            Full-width content
          </div>
        </FullBleedContent>
      </div>
    ),
    controls: {
      padding: { label: "Padding", type: "number", defaultValue: 0, minValue: 0 },
    },
  },

  "featured-chip": {
    component: (p) => {
      const chipProps = { backgroundImage: { src: p.backgroundImage }, ctaText: p.ctaText, href: p.href };
      return (
        <div style={{ width: "100%" }}>
          <Text variant="body-lg/semibold">
            Featured Chip will take up the full width of the parent, so it is best suited for LayoutSystemStack or Grid parents
          </Text>
          <LayoutSection>
            <FeaturedChip {...chipProps} />
          </LayoutSection>
          <LayoutSection>
            <Text variant="body-lg/semibold">Grid (3):</Text>
            <LayoutGrid columns={3}>
              {Array.from({ length: 6 }, (_, i) => (
                <FeaturedChip key={i} {...chipProps} />
              ))}
            </LayoutGrid>
          </LayoutSection>
          <LayoutSection>
            <Text variant="body-lg/semibold">Stack:</Text>
            <LayoutStack direction="horizontal">
              {Array.from({ length: 4 }, (_, i) => (
                <FeaturedChip key={i} {...chipProps} />
              ))}
            </LayoutStack>
          </LayoutSection>
        </div>
      );
    },
    controls: {
      backgroundImage: { label: "Background Image", type: "text", defaultValue: SLUMBER_BANNER },
      ctaText: { label: "CTA Text", type: "text", defaultValue: "Browse" },
      href: { label: "href", type: "text", defaultValue: "/shop/things" },
    },
  },
  "featured-collection": {
    component: (p) => {
      const props = {
        backgroundImage: { src: p.backgroundImage },
        logoSrc: { src: p.logoSrc },
        supplementalImage: { src: p.supplementalImage },
        ctaText: p.ctaText,
        href: p.href,
      };
      return (
        <div style={{ width: "100%" }}>
          <Text variant="body-lg/semibold">
            Featured Collection will take up the full width of the parent, so it is best suited for LayoutSystemStack or Grid parents
          </Text>
          <LayoutSection>
            <FeaturedCollection {...props} />
          </LayoutSection>
          <LayoutSection>
            <Text variant="body-lg/semibold">Grid ({p.columns}):</Text>
            <LayoutGrid columns={p.columns}>
              <FeaturedCollection {...props} />
              <FeaturedCollection {...props} />
            </LayoutGrid>
          </LayoutSection>
          <LayoutSection>
            <Text variant="body-lg/semibold">Stack:</Text>
            <LayoutStack direction="horizontal">
              <FeaturedCollection {...props} />
              <FeaturedCollection {...props} />
              <FeaturedCollection {...props} />
              <FeaturedCollection {...props} />
            </LayoutStack>
          </LayoutSection>
        </div>
      );
    },
    controls: {
      backgroundImage: { label: "Background Image", type: "text", defaultValue: SLUMBER_BANNER },
      logoSrc: { label: "Logo Source", type: "text", defaultValue: SLUMBER_LOGO },
      supplementalImage: { label: "supplemental Image", type: "text", defaultValue: SLUMBER_SUPPLEMENTAL },
      ctaText: { label: "CTA Text", type: "text", defaultValue: "Browse" },
      href: { label: "href", type: "text", defaultValue: "/shop/things" },
      columns: { label: "Columns", type: "number", defaultValue: 2, minValue: 1, maxValue: 6 },
    },
  },
  "featured-product": {
    component: (p) => {
      const props = { backgroundImage: { src: p.backgroundImage }, ctaText: p.ctaText, href: p.href, skuId: p.skuId };
      return (
        <div style={{ width: "100%" }}>
          <Text variant="body-lg/semibold">PLACEHOLDER</Text>
          <LayoutSection>
            <FeaturedProduct {...props} />
          </LayoutSection>
          <LayoutSection>
            <Text variant="body-lg/semibold">Grid (3):</Text>
            <LayoutGrid columns={3}>
              {Array.from({ length: 6 }, (_, i) => (
                <FeaturedProduct key={i} {...props} />
              ))}
            </LayoutGrid>
          </LayoutSection>
          <LayoutSection>
            <Text variant="body-lg/semibold">Stack:</Text>
            <LayoutStack direction="horizontal">
              {Array.from({ length: 4 }, (_, i) => (
                <FeaturedProduct key={i} {...props} />
              ))}
            </LayoutStack>
          </LayoutSection>
        </div>
      );
    },
    controls: {
      backgroundImage: { label: "Background Image", type: "text", defaultValue: SLUMBER_BANNER },
      ctaText: { label: "CTA Text", type: "text", defaultValue: "Browse" },
      href: { label: "href", type: "text", defaultValue: "/shop/things" },
      skuId: { label: "Sku Id", type: "text", defaultValue: "1458472704192811088" },
    },
  },

  "contained-hero": {
    component: (p) => {
      const renderChildren = () =>
        p.showChildren ? (
          <InteractiveHScroll>
            {Array.from({ length: 10 }, (_, i) => (
              <HeroChildTile key={i} />
            ))}
          </InteractiveHScroll>
        ) : null;
      return (
        <div style={{ width: "100%" }}>
          <div style={{ height: p.showChildren ? undefined : p.containerHeight }}>
            <ContainedHero
              bannerSrc={{ src: p.bannerSrc }}
              logoSrc={{ src: p.logoSrc }}
              href={p.href}
              backgroundColor={p.backgroundColor}
            >
              {renderChildren()}
            </ContainedHero>
          </div>
          <br />
          <div style={{ height: p.showChildren ? undefined : p.containerHeight }}>
            <ContainedHero
              bannerSrc={{ src: p.animatedBannerSrc }}
              logoSrc={{ src: p.logoSrc }}
              href={p.href}
              backgroundColor={p.backgroundColor}
            >
              {renderChildren()}
            </ContainedHero>
          </div>
        </div>
      );
    },
    controls: {
      bannerSrc: { label: "Banner Source", type: "text", defaultValue: SLUMBER_BANNER },
      animatedBannerSrc: { label: "Animated Banner Source (GIF/WebP)", type: "text", defaultValue: ANIMATED_VIDEO_ASSET },
      logoSrc: { label: "Logo Source", type: "text", defaultValue: SLUMBER_LOGO },
      backgroundColor: { label: "Background Color", type: "text", defaultValue: "#171D55" },
      href: { label: "Href", type: "text", defaultValue: "/shop?tab=catalog" },
      containerHeight: { label: "Container Height", type: "number", defaultValue: 150 },
      showChildren: { label: "Show Children", type: "boolean", defaultValue: false },
    },
  },
  "full-hero": {
    component: (p) => (
      <div style={{ width: "100%" }}>
        <FullHero
          bannerSrc={p.animatedBannerSrc ? [{ src: p.animatedBannerSrc }, { src: p.bannerSrc }] : { src: p.bannerSrc }}
          logoSrc={p.logoSrc ? { src: p.logoSrc } : undefined}
          backgroundColor={p.backgroundColor}
          href={p.href || undefined}
        >
          <InteractiveHScroll>
            {Array.from({ length: 10 }, (_, i) => (
              <HeroChildTile key={i} />
            ))}
          </InteractiveHScroll>
        </FullHero>
      </div>
    ),
    controls: {
      bannerSrc: { label: "Banner Source", type: "text", defaultValue: SLUMBER_BANNER },
      animatedBannerSrc: { label: "Animated Banner Source (GIF/WebP)", type: "text", defaultValue: "" },
      logoSrc: { label: "Logo Source", type: "text", defaultValue: SLUMBER_LOGO },
      backgroundColor: { label: "Background Color", type: "text", defaultValue: "#171D55" },
      href: { label: "Href", type: "text", defaultValue: "/shop?tab=catalog" },
    },
  },

  skulist: {
    component: (p) => (
      <LayoutSurface>
        <div style={{ width: "100%" }}>
          <Heading variant="heading-lg/semibold">
            The SkuList component takes a list of skus and maps them into a block
          </Heading>
          <Text variant="body-md/semibold">
            Here, we have a list of 3 skuIds and we map over them, pushing them into ShopProductCards
          </Text>
          <Text variant="body-md/semibold">
            This will be useful when wanting to get a dynamic list of sku ids from the server (like popular picks) and push them into a product grid
          </Text>
          <br />
          <LayoutGrid columns={3}>
            <LayoutSkuList
              skuIds={String(p.skuIds ?? "").split(",")}
              skuBlock="ShopProductCard"
              sortPurchased={p.sortPurchased}
              eagerLoad={p.eagerLoad}
              showSkeleton={p.showSkeleton}
              componentMap={COMPONENT_REGISTRY}
            />
          </LayoutGrid>
          <SampleSkuFooter />
        </div>
      </LayoutSurface>
    ),
    controls: {
      skuIds: {
        label: "SKU Ids",
        type: "text",
        defaultValue: "1458472704192811088,1458479739110166560,1458472704524156959",
      },
      sortPurchased: { label: "Sort Purchased to Back", type: "boolean", defaultValue: false },
      eagerLoad: { label: "Eager Load", type: "boolean", defaultValue: false },
      showSkeleton: { label: "Show Skeleton", type: "boolean", defaultValue: false },
    },
  },
  "sub-layout-basic": {
    component: () => (
      <LayoutSurface>
        <div style={{ width: "100%" }}>
          <Heading variant="heading-lg/semibold">
            The SubLayout component accepts a layout id and &quot;get or fetch&quot;es the layout
          </Heading>
          <Text variant="body-md/semibold">
            When resolved, the layout trees are merged into one layout. This allows for the asynchronous resolution of layouts, for faster first paints
          </Text>
          <Text variant="body-md/semibold">
            Here, the &quot;popular picks&quot; are actually a sub layout with the id &apos;dummy-popular-picks&apos;
          </Text>
          <br />
          <hr className="sectionDivider_gifbxe" />
          <br />
          <LayoutRenderer layout={DUMMY_SHOP_HOME} />
        </div>
      </LayoutSurface>
    ),
  },
  "sub-layout-skeleton": {
    component: () => (
      <LayoutSurface>
        <div style={{ width: "100%" }}>
          <Heading variant="heading-lg/semibold">
            The SubLayout can take a &quot;Skeleton&quot; property which is just `children` to display if the layout is being fetched from the api
          </Heading>
          <Text variant="body-md/semibold">
            Here we use the `Skeleton` component to show the shop cards loading while the (dummy) Shop Cards SubLayout are resolving (it will never stop loading for demonstration purposes)
          </Text>
          <br />
          <hr className="sectionDivider_gifbxe" />
          <br />
          <LayoutRenderer layout={DUMMY_SKELETON_SHOWCASE} />
        </div>
      </LayoutSurface>
    ),
  },

  "shopProduct-card": {
    component: (p) => (
      <LayoutSurface>
        <div style={{ width: "100%" }}>
          <LayoutShopProductCard skuId={p.skuId} />
        </div>
      </LayoutSurface>
    ),
    controls: {
      skuId: { label: "SKU Id", type: "text", defaultValue: "1458472704192811088" },
    },
  },
  skupreview: {
    component: (p) => (
      <div style={{ width: "100%" }}>
        <LayoutSkuPreview skuId={p.skuId} />
        <SampleSkuFooter />
      </div>
    ),
    controls: {
      skuId: { label: "SKU Id", type: "text", defaultValue: "1458472704192811088" },
    },
  },

  any: {
    component: () => (
      <div style={{ width: "100%" }}>
        <Text variant="body-md/semibold">
          The Any component is used to allow injecting super-bespoke components into a layout without defining a new block type.
        </Text>
        <Text variant="body-md/semibold">
          It&apos;s ONLY use is to be overriden by another block in `useComponentRegistry`
        </Text>
        <LayoutSection>
          <AnyBlock />
        </LayoutSection>
      </div>
    ),
  },
  "layout-system-image": {
    component: (p) => (
      <div style={{ width: "100%" }}>
        <LayoutSection>
          <Text variant="body-lg/semibold">Static image</Text>
          <div style={{ height: 200 }}>
            <LayoutImage src={{ src: p.imageSrc }} />
          </div>
        </LayoutSection>
        <LayoutSection>
          <Text variant="body-lg/semibold">Video asset</Text>
          <div style={{ height: 200 }}>
            <LayoutImage src={{ src: p.videoSrc }} />
          </div>
        </LayoutSection>
      </div>
    ),
    controls: {
      imageSrc: { label: "Image URL", type: "text", defaultValue: ORB_DARK_ASSET },
      videoSrc: { label: "Video URL", type: "text", defaultValue: ANIMATED_VIDEO_ASSET },
    },
  },
};
