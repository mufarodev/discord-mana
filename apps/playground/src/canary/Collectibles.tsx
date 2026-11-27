import { useEffect, useMemo, useRef, useState } from "react";
import {
  Button, ChevronSmallDownIcon, Heading, HeartIcon, HeartOutlineIcon, Modal, OrbsIcon, Select, Stack, TagIcon, Text, Badge,
} from "@mana/react";
import "./css/collectibles.css";
import "./canary.css";
import { PRODUCTS, ProductArt, byId, parseIds, type Product } from "./shopData";
import { FeaturedCollection, InteractiveHScroll } from "./LayoutSystem";

const usd = (n: number) => new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n);

function Price({ p, prioritizedCurrency }: { p: Product; prioritizedCurrency?: "orbs" | "usd" }) {
  const orb = (n: number, strike?: boolean) => (
    <Text variant="body-md/semibold" color={strike ? "text-muted" : "text-strong"} style={{ alignItems: "center", display: "inline-flex", gap: 4, textDecoration: strike ? "line-through" : undefined }}>
      <OrbsIcon size="sm" className="orbIconAligned_NuamYN" /> {n.toLocaleString()}
    </Text>
  );
  const money = (n: number, strike?: boolean) => (
    <Text variant="body-md/semibold" color={strike ? "text-muted" : "text-strong"} style={{ textDecoration: strike ? "line-through" : undefined }}>{usd(n)}</Text>
  );
  const preferOrbs = prioritizedCurrency === "orbs" ? p.orbs != null : p.usd == null && p.orbs != null;
  const cur = preferOrbs ? orb : money;
  const now = preferOrbs ? p.orbs! : (p.usd ?? p.orbs!);
  return (
    <span style={{ alignItems: "baseline", display: "inline-flex", gap: 6 }}>
      {cur(now)}
      {p.was != null && cur(p.was, true)}
      {p.discountPercent != null && (
        <Text tag="span" variant="body-sm/semibold" color="text-feedback-positive">
          (-{p.discountPercent}%)
        </Text>
      )}
    </span>
  );
}

export function ProductCard({
  skuId,
  aspectRatio,
  prioritizedCurrency,
  immediate = false,
  onOpen,
}: {
  skuId: string;
  aspectRatio?: string;
  prioritizedCurrency?: "orbs" | "usd";
  immediate?: boolean;
  onOpen?: (p: Product) => void;
}) {
  const p = byId(skuId);
  const [hover, setHover] = useState(false);
  const [wish, setWish] = useState(false);
  const [ready, setReady] = useState(immediate);
  useEffect(() => {
    if (immediate) {
      setReady(true);
      return;
    }
    setReady(false);
    const t = setTimeout(() => setReady(true), 350);
    return () => clearTimeout(t);
  }, [skuId, immediate]);
  if (!p) return null;
  if (!ready) return <ProductSkeleton aspectRatio={aspectRatio} />;
  const preferOrbs = prioritizedCurrency === "orbs" ? p.orbs != null : p.usd == null && p.orbs != null;
  return (
    <div className={["productCardContainer_UGbKo5 cardFadeIn_UGbKo5", hover ? "hovered_UGbKo5" : ""].join(" ")} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
      <div className="productCardContentContainer_UGbKo5" data-testid="collectibles-shop-product-card" style={aspectRatio ? { aspectRatio } : undefined}>
        <div className="productPreviewContainer_UGbKo5 hasBottomContent_UGbKo5"><ProductArt p={p} size={110} bare /></div>
        <div className="headerContainer_UGbKo5">
          <div>
            {p.orbsExclusive ? (
              <Badge type={{ text: "ORBS EXCLUSIVE" }} variant="inverted" icon={OrbsIcon} />
            ) : (
              p.badge && <Badge type={{ text: p.badge }} variant={p.badge.startsWith("-") ? "critical" : "primary"} />
            )}
          </div>
          <button type="button" className="wishlistButton_rqBGKn" aria-label={wish ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={wish} onClick={(e) => { e.stopPropagation(); setWish(!wish); }}
            style={{ background: "var(--background-mod-subtle)", border: 0, borderRadius: "50%", color: "var(--text-strong)", cursor: "pointer", display: hover || wish ? "flex" : "none", padding: 6 }}>
            {wish ? <HeartIcon size="sm" color="var(--status-danger, #f23f42)" /> : <HeartOutlineIcon size="sm" />}
          </button>
        </div>
        <div className="footerGradient_UGbKo5" />
        <div className="footerContainer_UGbKo5">
          <div className="footerInfoContainer_UGbKo5">
            <div className="footerInfoLeft_UGbKo5">
              <Text variant="body-md/semibold" color="text-strong" lineClamp={1} className="productName_UGbKo5">{p.name}</Text>
              <div className="footerInfoShrinkOnHover_UGbKo5">
                <div style={{ minHeight: 0, overflow: "hidden" }}><Price p={p} prioritizedCurrency={prioritizedCurrency} /></div>
              </div>
            </div>
          </div>
          <div className="footerButtonContainer_UGbKo5">
            <div className="footerButtonGroup_UGbKo5" style={{ overflow: "hidden" }}>
              <Button variant="primary" fullWidth text={preferOrbs ? "Redeem" : `Buy for ${usd(p.usd ?? 4.99)}`} onClick={(e: any) => { e.stopPropagation(); onOpen?.(p); }} />
            </div>
          </div>
        </div>
        <button type="button" aria-label={`${p.name}, ${p.type}`} onClick={() => onOpen?.(p)} style={{ background: "none", border: 0, cursor: "pointer", inset: 0, position: "absolute", zIndex: 0 }} tabIndex={-1} />
      </div>
    </div>
  );
}

export function ProductSkeleton({ pulse = true, aspectRatio }: { pulse?: boolean; aspectRatio?: string }) {
  return (
    <div className={["productCardContainer_UGbKo5", "productSkeletonCardContainer_kIZjPZ", pulse ? "pulseAnimation_kIZjPZ" : ""].join(" ")}>
      <div className="productCardContentContainer_UGbKo5 productSkeletonContent_kIZjPZ" style={aspectRatio ? { aspectRatio } : undefined}>
        <div className="productSkeletonTitle_kIZjPZ productSkeletonText_kIZjPZ" />
        <div className="productSkeletonDescription_kIZjPZ productSkeletonText_kIZjPZ" />
      </div>
    </div>
  );
}

export function ProductDetailsModal({ product, onClose }: { product: Product | null; onClose: () => void }) {
  return (
    <Modal open={!!product} onClose={onClose} size="md" title={product?.name} subtitle={product?.type}
      actions={product ? [{ text: product.orbs != null ? `Redeem for ${product.orbs.toLocaleString()} Orbs` : `Buy for ${usd(product.usd!)}`, variant: "primary", onClick: onClose }, { text: "Close", variant: "secondary", onClick: onClose }] as any : []}>
      {product && (
        <Stack gap={16}>
          <div style={{ aspectRatio: "16/9", borderRadius: 8, overflow: "hidden" }}><ProductArt p={product} size={150} /></div>
          <Text variant="body-md/normal">{product.description}</Text>
          <Price p={product} />
        </Stack>
      )}
    </Modal>
  );
}

export function ProductDetailsStory({ skuId }: { skuId: string }) {
  const id = skuId.trim();
  const found = byId(id);
  const [open, setOpen] = useState<Product | null>(null);
  const state = id === "" ? "idle (no skuId)" : found ? "ready" : "error";
  return (
    <Stack direction="vertical" gap={16} align="start">
      <Text variant="body-sm/normal" color="text-muted">Enter a shop SKU ID in the controls, then open the product details modal. The loader resolves the product + category from the storefront APIs (store-first, single item). Try {PRODUCTS.slice(0, 3).map((p) => p.skuId).join(", ")}.</Text>
      <Text variant="body-sm/semibold">Resolver state: {state}</Text>
      <Button text="Open product details" disabled={!found} onClick={() => setOpen(found!)} />
      <ProductDetailsModal product={open} onClose={() => setOpen(null)} />
    </Stack>
  );
}

export function BatchedLoaderStory({ skuIds }: { skuIds: string }) {
  const ids = useMemo(() => parseIds(skuIds), [skuIds]);
  const [done, setDone] = useState<Set<string>>(new Set());
  useEffect(() => { setDone(new Set()); const ts = ids.map((id, i) => setTimeout(() => setDone((s) => new Set(s).add(id)), 400 + i * 250)); return () => ts.forEach(clearTimeout); }, [ids]);
  return (
    <Stack direction="vertical" gap={16} align="start">
      <Text variant="body-sm/normal" color="text-muted">Comma- or space-separate shop SKU IDs in the controls. Each tile resolves via the storefront APIs through CollectiblesShopManager — all IDs entered here coalesce into one request.</Text>
      <div className="grid_4jTtXM">
        {ids.map((id) => {
          const p = byId(id);
          return (
            <div key={id} className="tile_4jTtXM">
              {!done.has(id) ? <ProductSkeleton /> : p ? <><Text variant="body-sm/semibold">{p.name}</Text><Text variant="body-xs/normal" color="text-muted">{id}</Text></> : <Text variant="body-sm/semibold" color="text-feedback-critical">error: {id}</Text>}
            </div>
          );
        })}
      </div>
    </Stack>
  );
}

export function ProductCardStory({ skuIds }: { skuIds: string }) {
  const ids = parseIds(skuIds);
  const [open, setOpen] = useState<Product | null>(null);
  return (
    <Stack direction="vertical" gap={16} align="start">
      <Text variant="body-sm/normal" color="text-muted">Renders real ProductCards. Each card resolves through CollectiblesShopManager and shows a skeleton until ready.</Text>
      <div className="grid_4jTtXM">{ids.map((id) => <ProductCard key={id} skuId={id} onOpen={setOpen} />)}</div>
      <ProductDetailsModal product={open} onClose={() => setOpen(null)} />
    </Stack>
  );
}

const HERO_BANNER = "https://cdn.discordapp.com/assets/content/cd657aa88cb5c636a97dd3a5d68debfb009515cdc1c541296c1ac4e3ad5fc63e";
const HERO_LOGO = "https://cdn.discordapp.com/assets/content/272efe50874c7fc6e788078e6f8b5fdfc40a7de7358fe3672f1b5e3659047bda";
const HERO_SUPPLEMENTAL = "https://cdn.discordapp.com/assets/content/c73a78420e788a01f10ae7106a1b858e78fffd11e0e2eee6ece0acf192bc3bf3.png";
const ORB_BANNER = "https://cdn.discordapp.com/assets/content/1a68031e600ecb954fd6ea9d28ab0c0544457623f7a2c0f2b9137569c32800e8";

function HeroCountdown() {
  const [secs, setSecs] = useState(4 * 86400 + 9 * 3600 + 47 * 60 + 8);
  useEffect(() => {
    const id = window.setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => window.clearInterval(id);
  }, []);
  const d = Math.floor(secs / 86400);
  const h = Math.floor((secs % 86400) / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const formatted = [d, h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
  return (
    <div className="container__2_mY7" role="timer" style={{ ["--countdown-color" as string]: "rgb(20 20 26 / 0.85)" }}>
      {formatted.split("").map((ch, i) =>
        ch === ":" ? (
          <Text key={i} color="none" variant="heading-lg/semibold" className="delineator__2_mY7" aria-hidden tag="div">
            {ch}
          </Text>
        ) : (
          <Text key={i} color="text-overlay-light" variant="heading-sm/semibold" className="number__2_mY7" aria-hidden tag="div">
            {ch}
          </Text>
        ),
      )}
    </div>
  );
}

const SORTS = [{ value: "popular", label: "Popular" }, { value: "recent", label: "Recently Added" }, { value: "price", label: "Price: Low to High" }];
const HERO_SKUS = ["1458472704167379109", "1458483484598337682", "1458472704192811088", "1458472704251396148", "1458472704222171347", "1458472704079434020"];
const SHELF_SKUS = ["1458472704272498709", "1458472704306053202", "1458472704087818312", "1458472704096075816", "1458472704104599666", "1458472704112984085"];

export function ShopHomeFeedStory() {
  const [sort, setSort] = useState("popular");
  const [shuffle, setShuffle] = useState(0);
  const [anim, setAnim] = useState<"sort" | "shuffle" | null>(null);
  const [animKey, setAnimKey] = useState(0);
  const [open, setOpen] = useState<Product | null>(null);
  const items = useMemo(() => {
    let l = [...PRODUCTS];
    if (sort === "recent") l.reverse();
    if (sort === "price") l.sort((a, b) => (a.orbs ?? a.usd! * 200) - (b.orbs ?? b.usd! * 200));
    if (shuffle) l = l.map((v, i) => [Math.sin(shuffle * 97 + i * 13), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    return l;
  }, [sort, shuffle]);
  return (
    <div className="feedHarness_4jTtXM" style={{ height: 760, overflow: "auto" }}>
      <div className="shopContainer_XBXDcd">
        <div className="shop_XBXDcd">
          <div className="cv-shop-hero-wrap">
            <div className="cv-shop-hero-banner" style={{ backgroundImage: `url(${HERO_BANNER})` }} />
            <div className="cv-shop-hero-inner">
              <div className="cv-shop-hero-top">
                <img className="cv-shop-hero-logo" src={HERO_LOGO} alt="Slumber Party" />
                <div className="cv-shop-hero-cta">
                  <HeroCountdown />
                  <Text variant="body-sm/medium" color="text-overlay-light">Get 25% off Featured Drop items!</Text>
                  <Button variant="secondary" text="Shop the Sale" fullWidth />
                </div>
              </div>
              <InteractiveHScroll gap={16}>
                {HERO_SKUS.map((id) => (
                  <div key={id} style={{ width: 246 }}>
                    <ProductCard skuId={id} immediate onOpen={setOpen} />
                  </div>
                ))}
              </InteractiveHScroll>
            </div>
          </div>

          <div className="blockContainer_XBXDcd feedContent_XBXDcd">
            <div className="col2_XBXDcd centeredSection_XBXDcd" style={{ ["--custom-gap" as string]: "24px" }}>
              <FeaturedCollection
                backgroundImage={{ src: HERO_BANNER }}
                logoSrc={{ src: HERO_LOGO }}
                supplementalImage={{ src: HERO_SUPPLEMENTAL }}
                ctaText="Take me there"
                href="/shop?tab=catalog"
              />
              <FeaturedCollection
                backgroundImage={{ src: ORB_BANNER }}
                logoSrc={{ src: HERO_LOGO }}
                supplementalImage={{ src: HERO_SUPPLEMENTAL }}
                ctaText="Take me there"
                href="/shop?tab=orbs"
              />
            </div>
          </div>

          <div className="blockContainer_XBXDcd feedContent_XBXDcd">
            <div className="centeredSection_XBXDcd">
              <div className="cv-shop-shelf-header">
                <Heading variant="heading-lg/semibold">Pale Reverie</Heading>
                <Button variant="secondary" size="sm" text="Shop All Pale Reverie" />
              </div>
              <InteractiveHScroll gap={16}>
                {SHELF_SKUS.map((id) => (
                  <div key={id} style={{ width: 246 }}>
                    <ProductCard skuId={id} immediate onOpen={setOpen} />
                  </div>
                ))}
              </InteractiveHScroll>
            </div>
          </div>

          <div className="popularPicksSection_XBXDcd centeredSection_XBXDcd" style={{ paddingInline: "var(--space-32)", boxSizing: "border-box" }}>
            <div className="blockHeader_XBXDcd">
              <div className="headerLeft_b7NTed"><Heading variant="heading-lg/semibold">Find your style</Heading></div>
              <div className="headerRight_XBXDcd">
                <div className="sortGroup_XBXDcd">
                  <Text variant="body-md/medium">Sort by</Text>
                  <div className="sortSelect_XBXDcd"><Select label="Sort by" hideLabel options={SORTS.map((s) => ({ id: s.value, ...s }))} value={sort} onSelectionChange={(v) => { setSort(v as string); setAnim("sort"); setAnimKey((k) => k + 1); }} fullWidth /></div>
                </div>
                <Button variant="secondary" text="Shuffle!" onClick={() => { setShuffle((n) => n + 1); setAnim("shuffle"); setAnimKey((k) => k + 1); }} />
              </div>
            </div>
            <div key={animKey} className={["feed_XBXDcd", anim === "sort" ? "sortChangedIntro_XBXDcd" : anim === "shuffle" ? "shuffleIntro_XBXDcd" : ""].join(" ")}>
              {items.map((p) => <ProductCard key={p.skuId} skuId={p.skuId} onOpen={setOpen} />)}
            </div>
          </div>

          <div className="endOfFeed_XBXDcd">
            <Heading variant="heading-sm/semibold">There's so much more</Heading>
            <Button variant="primary" text="Shop All" fullWidth />
          </div>
        </div>
      </div>
      <ProductDetailsModal product={open} onClose={() => setOpen(null)} />
    </div>
  );
}

type NavBadgeSpec = "new" | "beta" | { type: "new" | "beta"; variant: "primary" | "secondary" };
type NavOpt =
  | { type: "page"; key: string; text: string; badge?: NavBadgeSpec; trailingIcon?: boolean; swatch?: string }
  | { type: "menu"; key: string; text: string; route?: string; options: NavOpt[] };
const NAV: NavOpt[] = [
  { type: "page", key: "home", text: "Home" },
  { type: "page", key: "catalog", text: "Catalog" },
  {
    type: "menu",
    key: "browse",
    text: "Browse",
    route: "#browse",
    options: [
      { type: "page", key: "offer eligible", text: "Offer Eligible", trailingIcon: true },
      { type: "page", key: "avatar decorations", text: "Avatar Decorations" },
      { type: "page", key: "nameplates", text: "Nameplates", badge: "new" },
    ],
  },
  {
    type: "menu",
    key: "game shops",
    text: "Game Shops",
    options: [
      { type: "page", key: "games-a", text: "Game A", swatch: "#5865F2" },
      { type: "page", key: "games-b", text: "Game B", swatch: "#23A55A" },
    ],
  },
  { type: "page", key: "game servers", text: "Game Servers", badge: { type: "beta", variant: "primary" } },
];
const TITLES: Record<string, string> = { home: "Home", catalog: "Catalog", browse: "Browse", "offer eligible": "Offer Eligible", "avatar decorations": "Avatar Decorations", nameplates: "Nameplates", "game shops": "Game Shops", "games-a": "Game A", "games-b": "Game B", "game servers": "Game Servers" };

function NavBadge({ b }: { b: NavBadgeSpec }) {
  if (typeof b === "string") {
    return <Badge type={b} variant="secondary" />;
  }
  return <Badge type={b.type} variant={b.variant} />;
}
function NavItem({ o, selected, onSelect }: { o: NavOpt; selected: string; onSelect: (k: string) => void }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const contains = (x: NavOpt, k: string): boolean => x.key === k || (x.type === "menu" && x.options.some((c) => contains(c, k)));
  if (o.type === "page") {
    return (
      <li className="cv-nav-li">
        <a href={`#${o.key}`} role="link" aria-current={selected === o.key ? "page" : undefined} className={["cv-nav-item", selected === o.key ? "cv-nav-selected" : ""].join(" ")} onClick={(e) => { e.preventDefault(); onSelect(o.key); }}>
          <Text variant="body-md/medium" color="none">{o.text}</Text>
          {o.badge && <NavBadge b={o.badge} />}
        </a>
      </li>
    );
  }
  const enter = () => { clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(true), 100); };
  const leave = () => { clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(false), 100); };
  return (
    <li className="cv-nav-li" onMouseEnter={enter} onMouseLeave={leave}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        className={["cv-nav-item", contains(o, selected) ? "cv-nav-selected" : ""].join(" ")}
        onClick={() => {
          if (o.route) {
            onSelect(o.key);
            setOpen(false);
          } else {
            setOpen((v) => !v);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); }
          if (e.key === "Escape") { setOpen(false); }
        }}
      >
        <Text variant="body-md/medium" color="none">{o.text}</Text>
        <ChevronSmallDownIcon size="sm" color="currentColor" style={{ transform: open ? "rotate(180deg)" : undefined, transition: "transform .15s" }} />
      </button>
      {open && (
        <ul className="cv-nav-menu" role="menu" aria-label={`${o.text} submenu`}>
          {o.options.map((c) => c.type === "page" && (
            <li key={c.key} role="none">
              <button type="button" role="menuitem" className="cv-nav-menuitem" onClick={() => { onSelect(c.key); setOpen(false); }}>
                <span style={{ alignItems: "center", display: "inline-flex", gap: 8 }}>
                  {c.swatch && <span className="cv-nav-swatch" style={{ background: c.swatch }} />}
                  <Text variant="body-md/medium" color="none">{c.text}</Text>
                </span>
                {c.trailingIcon && <TagIcon size="sm" color="currentColor" />}
                {c.badge && <NavBadge b={c.badge} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
export function NavigationMenuStory() {
  const [sel, setSel] = useState("home");
  return (
    <div className="cv-nav-root">
      <div className="cv-nav-bar">
        <nav aria-label="Playground Navigation"><ul className="cv-nav-list">{NAV.map((o) => <NavItem key={o.key} o={o} selected={sel} onSelect={setSel} />)}</ul></nav>
      </div>
      <div className="cv-nav-content"><Heading variant="heading-lg/semibold">{TITLES[sel] ?? sel}</Heading></div>
    </div>
  );
}

export function PromotionProgressRing({ current, target, progressColor, segmentGap = 4 }: { current: number; target: number; progressColor?: string; segmentGap?: number }) {
  const R = 57, C = 2 * Math.PI * R, color = progressColor || "var(--status-positive)", track = "var(--background-mod-strong)";
  const pt = (a: number) => `${60 + R * Math.cos(a)} ${60 + R * Math.sin(a)}`;
  const n = Math.round(target);
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const label = <Text variant="body-md/semibold">{current}/{target}</Text>;
  if (n > 1 && n <= 12) {
    const gap = segmentGap / 60, filled = clamp(Math.floor(current), 0, n), step = (2 * Math.PI) / n;
    return (
      <div className="wrapper_0CIbxS">{label}
        <svg className="ring_0CIbxS" viewBox="0 0 120 120">
          {Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * step + gap / 2; const d = `M ${pt(a)} A ${R} ${R} 0 0 1 ${pt(a + step - gap)}`; return (
            <g key={`${n}-${i}`}><path className="track_0CIbxS" d={d} strokeWidth={6} stroke={track} /><path className="segment_0CIbxS barAnimated_0CIbxS" d={d} strokeWidth={6} stroke={color} pathLength={1} strokeDasharray="1 2" strokeDashoffset={+!(i < filled)} /></g>); })}
        </svg>
      </div>
    );
  }
  const off = C * (1 - (target <= 0 ? 0.025 : clamp(current / target, 0.025, 1)));
  return (
    <div className="wrapper_0CIbxS">{label}
      <svg className="ring_0CIbxS" viewBox="0 0 120 120">
        <circle className="track_0CIbxS" cx={60} cy={60} r={R} strokeWidth={6} stroke={track} />
        <circle className="bar_0CIbxS barAnimated_0CIbxS" cx={60} cy={60} r={R} strokeWidth={6} stroke={color} strokeDasharray={C} strokeDashoffset={off} />
      </svg>
    </div>
  );
}
