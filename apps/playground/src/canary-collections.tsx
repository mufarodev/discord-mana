import { useState, type ComponentType, type ReactNode } from "react";
import { Button, Heading, ImageWarningIcon, Text, XSmallIcon, IconButton } from "@mana/react";
import { CANARY_COLLECTIONS } from "./canary-collections.generated";
import type { ControlDef, PlaygroundCollection, PlaygroundStory } from "./stories";
import "./canary/canary.css";
import { NativeSurveyStory } from "./canary/NativeSurveys";
import { MfaModalStory } from "./canary/Mfa";
import { GameSheetStory } from "./canary/SponsoredQuests";
import { BatchedLoaderStory, NavigationMenuStory, ProductCardStory, ProductDetailsStory, PromotionProgressRing, ShopHomeFeedStory } from "./canary/Collectibles";
import { DraftNoticeStory, LeaderboardStory, PopularGamesStory, PopularMusicStory, WidgetSlotStory } from "./canary/ServerHub";
import { LAYOUT_SYSTEM_REAL } from "./canary/LayoutSystem";
import { MissingComponentCard } from "./MissingComponentCard";
import { AIBloomStory, AILoaderMatrixStory, AILoaderStory, AIShimmerStory, BLOOM_COLOR_OPTIONS } from "./AIVisualIdentity";

type Real = { component: ComponentType<Record<string, any>>; controls?: Record<string, ControlDef>; docs?: string };

const DURATION: Record<string, ControlDef> = {
  durationMs: { label: "Duration (ms)", type: "slider", defaultValue: 10_000, minValue: 1_000, maxValue: 60_000 },
  isPaused: { label: "Paused", type: "boolean", defaultValue: false },
};

function CountdownBar({ durationMs, isPaused = false }: { durationMs: number; isPaused?: boolean }) {
  return (
    <div className="pg-countdown-bar" aria-hidden="true">
      <div
        className="pg-countdown-bar-indicator"
        style={{ animationDuration: `${durationMs}ms`, animationPlayState: isPaused ? "paused" : "running" }}
      />
    </div>
  );
}

const RING_CIRCUMFERENCE = 2 * Math.PI * 7;
function CountdownRing({ durationMs, isPaused = false }: { durationMs: number; isPaused?: boolean }) {
  return (
    <svg className="pg-countdown-ring" width={16} height={16} viewBox="0 0 16 16" aria-hidden="true">
      <circle className="pg-countdown-track" cx={8} cy={8} r={7} strokeWidth={2} />
      <circle
        className="pg-countdown-progress"
        cx={8}
        cy={8}
        r={7}
        strokeWidth={2}
        style={
          {
            animationDuration: `${durationMs}ms`,
            animationPlayState: isPaused ? "paused" : "running",
            strokeDasharray: RING_CIRCUMFERENCE,
            "--custom-final-offset": `${RING_CIRCUMFERENCE}`,
          } as React.CSSProperties
        }
      />
    </svg>
  );
}

export function ObscuredSurface({
  obscured,
  children,
  heading = "Age-Restricted Content",
  description = "This content is age-restricted and can't be viewed.",
  onClose,
}: {
  obscured: boolean;
  children: ReactNode;
  heading?: string;
  description?: string;
  onClose?: () => void;
}) {
  if (!obscured) return <>{children}</>;
  return (
    <div className="pg-obscured">
      <div className="pg-obscured-content" inert aria-hidden="true">
        {children}
      </div>
      {onClose && (
        <div className="pg-obscured-close">
          <IconButton icon={<XSmallIcon />} variant="overlay-secondary" size="sm" aria-label="Close" onClick={onClose} />
        </div>
      )}
      <div className="pg-obscured-warning" role="status">
        <ImageWarningIcon size="lg" color="var(--text-default)" />
        <Text tag="div" variant="heading-sm/semibold" color="text-strong">
          {heading}
        </Text>
        <Text variant="body-sm/normal" color="text-muted">
          {description}
        </Text>
      </div>
    </div>
  );
}

function ObscuredStory({ obscured }: { obscured: boolean }) {
  const [clicks, setClicks] = useState(0);
  return (
    <div style={{ width: 480, height: 360 }}>
      <ObscuredSurface obscured={obscured}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: 16 }}>
          <div style={{ background: "var(--background-brand)", borderRadius: 8, height: 120 }} />
          <Heading variant="heading-lg/semibold" color="text-strong">
            Extremely Mature Game
          </Heading>
          <Text variant="body-sm/normal" color="text-default">
            A description of an age-restricted game that should be unreadable while the surface is obscured. The content
            below is also made inert, so the button cannot be focused or clicked.
          </Text>
          <Button text={`Should not be clickable while obscured (clicks: ${clicks})`} onClick={() => setClicks((c) => c + 1)} />
        </div>
      </ObscuredSurface>
    </div>
  );
}

const SKU_CONTROL = (label: string): Record<string, ControlDef> => ({ skuIds: { label, type: "text", defaultValue: "100 101 102 103" } });
const REAL: Record<string, Real> = {
  "guild-space-draft-notice": {
    component: (p) => <DraftNoticeStory width={p.width} outcome={p.outcome} />,
    docs: "The admin-only bar shown while a hub is unpublished; members can't reach a draft hub at all. Publishing is what reveals the tab to the rest of the server.",
    controls: {
      width: { label: "Page width", type: "select", defaultValue: "wide", options: [{ label: "Wide (1100px)", value: "wide" }, { label: "Narrow (320px, reflow floor)", value: "narrow" }] },
      outcome: { label: "Publish outcome", type: "select", defaultValue: "success", options: [{ label: "Succeeds (notice unmounts)", value: "success" }, { label: "Fails (inline error, role=alert)", value: "failure" }, { label: "Never settles (holds loading state)", value: "pending" }] },
    },
  },
  "guild-space-widget-slot-image-text": {
    component: (p) => <WidgetSlotStory mode={p.mode} hydration={p.hydration} />,
    controls: {
      mode: { label: "Mode", type: "select", defaultValue: "view", options: [{ label: "View", value: "view" }, { label: "Edit", value: "edit" }] },
      hydration: { label: "Hydration", type: "select", defaultValue: "none", options: [{ label: "None (no hydration)", value: "none" }, { label: "Idle", value: "idle" }, { label: "Loading", value: "loading" }, { label: "Success", value: "success" }, { label: "Error", value: "error" }] },
    },
  },
  "guild-space-gaming-leaderboard": {
    component: (p) => <LeaderboardStory state={p.state} stat={p.stat} currentUserPlacement={p.currentUserPlacement} />,
    controls: {
      state: { label: "State", type: "select", defaultValue: "active", options: [{ label: "Week in progress", value: "active" }, { label: "Week ended", value: "ended" }, { label: "Not enough data (2 members)", value: "empty" }, { label: "Loading", value: "loading" }, { label: "Error", value: "error" }] },
      stat: { label: "Stat", type: "select", defaultValue: "days", options: [{ label: "Most Game Days", value: "days" }, { label: "Most Game Time", value: "hours" }, { label: "Most Unique Games", value: "games" }] },
      currentUserPlacement: { label: "Your placement", type: "select", defaultValue: "off-podium", options: [{ label: "Outside the top three (rank 12)", value: "off-podium" }, { label: "Inside the top three (rank 2)", value: "on-podium" }, { label: "Outside the list (rank 25)", value: "outside-list" }, { label: "Not in the standings", value: "absent" }] },
    },
  },
  "guild-space-popular-music": {
    component: (p) => <PopularMusicStory state={p.state} mode={p.mode} viewerPlacement={p.viewerPlacement} />,
    docs: "Shows the Popular Music widget at wide, narrow, and minimum widths across populated, minimal, empty, loading, and error states.",
    controls: {
      state: { label: "State", type: "select", defaultValue: "populated", options: [{ label: "Populated", value: "populated" }, { label: "Minimal", value: "minimal" }, { label: "Empty", value: "empty" }, { label: "Loading", value: "loading" }, { label: "Error", value: "error" }] },
      mode: { label: "Mode", type: "select", defaultValue: "view", options: [{ label: "View", value: "view" }, { label: "Edit", value: "edit" }] },
      viewerPlacement: { label: "Your placement", type: "select", defaultValue: "unlisted", options: [{ label: "Outside the top listeners", value: "unlisted" }, { label: "In the top listeners (rank 2)", value: "listed" }] },
    },
  },
  "guild-space-popular-games": {
    component: (p) => <PopularGamesStory state={p.state} />,
    controls: { state: { label: "State", type: "select", defaultValue: "populated", options: [{ label: "Populated (5 games)", value: "populated" }, { label: "Few games (2)", value: "few" }, { label: "Not enough data (2 members)", value: "empty" }, { label: "Loading", value: "loading" }, { label: "Error", value: "error" }] } },
  },
  "promotion-progress-ring": {
    component: (p) => <PromotionProgressRing current={p.current} target={p.target} progressColor={p.progressColor || undefined} segmentGap={p.segmentGap} />,
    controls: {
      current: { label: "Current", type: "number", defaultValue: 1, minValue: 0 },
      target: { label: "Target", type: "number", defaultValue: 3, minValue: 0 },
      progressColor: { label: "Progress color", type: "color", defaultValue: "" },
      segmentGap: { label: "Segment gap", type: "number", defaultValue: 4, minValue: 0 },
    },
  },
  "standalone-product-details-modal": { component: (p) => <ProductDetailsStory skuId={p.skuId ?? ""} />, controls: { skuId: { label: "SKU ID", type: "text", defaultValue: "100" } } },
  "shop-batched-sku-loader": { component: (p) => <BatchedLoaderStory skuIds={p.skuIds ?? ""} />, controls: SKU_CONTROL("SKU IDs") },
  "shop-product-card": { component: (p) => <ProductCardStory skuIds={p.skuIds ?? ""} />, controls: SKU_CONTROL("SKU IDs") },
  "shop-home-feed": { component: () => <ShopHomeFeedStory /> },
  "navigation-menu": { component: () => <NavigationMenuStory /> },
  "survey-page": { component: () => <NativeSurveyStory /> },
  "mfa-modal": {
    component: (p) => <MfaModalStory {...(p as any)} />,
    controls: {
      hasPassword: { label: "Password", type: "boolean", defaultValue: false },
      hasTotp: { label: "TOTP", type: "boolean", defaultValue: true },
      hasSms: { label: "SMS", type: "boolean", defaultValue: false },
      hasWebauthn: { label: "WebAuthn", type: "boolean", defaultValue: false },
      hasBackup: { label: "Backup Codes", type: "boolean", defaultValue: true },
      simulateError: { label: "Challenge Outcome", type: "select", defaultValue: "false", options: [{ label: "Success", value: "false" }, { label: "Error", value: "true" }] },
    },
  },
  "game-sheet": {
    component: (p) => <GameSheetStory gameIds={p.gameIds ?? ""} />,
    controls: { gameIds: { label: "Game IDs (comma-separated, optional)", type: "text", defaultValue: "" } },
  },
  "ai-loader": {
    component: (p) => <AILoaderStory size={p.size} color={p.color} />,
    controls: {
      size: { label: "Size (px per glyph)", type: "slider", defaultValue: 32, minValue: 8, maxValue: 128 },
      color: {
        label: "Color",
        type: "select",
        defaultValue: "var(--text-default)",
        options: [
          { label: "text-default", value: "var(--text-default)" },
          { label: "text-muted", value: "var(--text-muted)" },
          { label: "text-brand", value: "var(--text-brand)" },
          { label: "white", value: "var(--white)" },
        ],
      },
    },
  },
  "ai-loader-matrix": { component: () => <AILoaderMatrixStory /> },
  "ai-bloom": {
    component: (p) => <AIBloomStory {...p} />,
    controls: {
      placeholderElementArea: { label: "Placeholder element area", type: "slider", defaultValue: 400, minValue: 100, maxValue: 600 },
      areaSize: { label: "Animation area (px)", type: "number", defaultValue: 64, minValue: 0 },
      top: { label: "Top", type: "boolean", defaultValue: true },
      right: { label: "Right", type: "boolean", defaultValue: true },
      bottom: { label: "Bottom", type: "boolean", defaultValue: true },
      left: { label: "Left", type: "boolean", defaultValue: true },
      glyphSize: { label: "Glyph size (px)", type: "number", defaultValue: 16, minValue: 8 },
      radius: { label: "Reveal radius (glyphs)", type: "number", defaultValue: 3, minValue: 1 },
      color: { label: "Color", type: "select", defaultValue: "text-default", options: BLOOM_COLOR_OPTIONS },
      edgeBand: { label: "Edge band (glyphs)", type: "number", defaultValue: 3, minValue: 0 },
    },
  },
  "ai-shimmer": { component: () => <AIShimmerStory /> },
  "countdown-bar": { component: (p) => <CountdownBar key={p.durationMs} {...(p as any)} />, controls: DURATION },
  "countdown-ring": { component: (p) => <CountdownRing key={p.durationMs} {...(p as any)} />, controls: DURATION },
  "obscured-surface": {
    component: (p) => <ObscuredStory obscured={p.obscured} />,
    controls: { obscured: { label: "Obscured", type: "boolean", defaultValue: true } },
    docs: "Conceals an entire surface behind a blur and scrim with a centered warning. Content is inert and hidden from assistive technology while obscured.",
  },
  ...LAYOUT_SYSTEM_REAL,
};

export function buildCanaryCollections(extraReal: Record<string, Real> = {}): PlaygroundCollection[] {
  const real = { ...REAL, ...extraReal };
  return CANARY_COLLECTIONS.map((c) => ({
    id: c.id,
    name: c.name,
    groups: c.groups.map((g) => ({
      title: g.title,
      stories: g.stories.map<PlaygroundStory>((s) => {
        const r = real[s.id];
        if (r) return { id: s.id, name: s.name, ...r };
        return {
          id: s.id,
          name: s.name,
          missing: true,
          component: () => <MissingComponentCard name={s.name} sourceChunk={`chunks/${c.chunk}.js`} />,
        };
      }),
    })),
  })).filter((c) => c.groups.some((g) => g.stories.some((s) => !s.missing)));
}
