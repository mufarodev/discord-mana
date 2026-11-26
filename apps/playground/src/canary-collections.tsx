/**
 * The non-Mana/Void Canary playground collections (chunks/944771.js load order).
 *
 * The tree (collections > groups > stories) is generated from Canary by
 * scripts/extract_playground_tree.mjs. Stories listed in REAL below are ported 1:1;
 * everything else is a "Missing" placeholder: in Canary those are product surfaces
 * wired to Discord's stores/APIs (checkout, MFA, quests, shop feed...), not design-system parts.
 */
import { useState, type ComponentType, type ReactNode } from "react";
import { Button, Heading, ImageWarningIcon, Text, XSmallIcon, IconButton } from "@mana/react";
import { CANARY_COLLECTIONS } from "./canary-collections.generated";
import type { ControlDef, PlaygroundCollection, PlaygroundStory } from "./stories";
import { MissingComponentCard } from "./MissingComponentCard";
import { AIBloomStory, AILoaderMatrixStory, AILoaderStory, AIShimmerStory, BLOOM_COLOR_OPTIONS } from "./AIVisualIdentity";

type Real = { component: ComponentType<Record<string, any>>; controls?: Record<string, ControlDef>; docs?: string };

const DURATION: Record<string, ControlDef> = {
  durationMs: { label: "Duration (ms)", type: "slider", defaultValue: 10_000, minValue: 1_000, maxValue: 60_000 },
  isPaused: { label: "Paused", type: "boolean", defaultValue: false },
};

/* Core — Countdown Bar / Countdown Ring (chunks/299871.js, chunks/991710.js) */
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

/* Safety — ObscuredSurface (chunks/570962.js; strings from Canary intl) */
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

const REAL: Record<string, Real> = {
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
  }));
}
