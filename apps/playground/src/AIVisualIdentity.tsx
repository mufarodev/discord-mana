/**
 * AI Visual Identity (Canary chunks/833320.js): AILoader (336288), AIShimmer (286251 + 146806), AIBloom (586036, Rive).
 */
import {
  forwardRef,
  memo,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Stack, Text, AccessibilityPreferencesContext, useAccessibilityPreferences } from "@mana/react";
import { AI_BLOOM_RIV_BASE64 } from "./aiBloom.riv";
import "./ai-visual-identity.css";

/* ---------------- AILoader ---------------- */
const LOADER_GLYPHS = ["1", "2", "3", "4", "5", "6", "7"];
export const AILoader = memo(function AILoader({
  size = 16,
  color = "currentColor",
  className,
  "aria-label": ariaLabel,
}: {
  size?: number;
  color?: string;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <div
      className={["ai-loader", className].filter(Boolean).join(" ")}
      style={{ "--custom-ai-loader-size": `${size}px`, color } as CSSProperties}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel == null}
    >
      {[0, 1, 2].map((i) => (
        <span key={i} className="ai-loader-slot">
          <span className="ai-loader-track">
            {LOADER_GLYPHS.map((g) => (
              <span key={g} className="ai-loader-glyph">
                {g}
              </span>
            ))}
          </span>
        </span>
      ))}
    </div>
  );
});

/* ---------------- AIShimmer easing/phase maths (chunks/146806.js) ---------------- */
const PHASES = [
  { offset: 0, span: 0.66, ease: 1.6 },
  { offset: 0.08, span: 0.78, ease: 1.6 },
  { offset: 0.08, span: 0.9, ease: 7.5 },
  { offset: 0.08, span: 0.92, ease: 9 },
];
const BEZIER = [0.5, 0.5, 0.45, 0.9];
const GLYPH_DIGITS = "123456";
const GLYPH_NOISE = "789ABC";
const bez = (t: number, a: number, b: number) => {
  const r = 1 - t;
  return 3 * r * r * t * a + 3 * r * t * t * b + t * t * t;
};
function easeOverall(e: number) {
  if (e <= 0) return 0;
  if (e >= 1) return 1;
  const [x1, y1, x2, y2] = BEZIER;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 20; i++) {
    const m = (lo + hi) / 2;
    if (bez(m, x1, x2) < e) lo = m;
    else hi = m;
  }
  return bez((lo + hi) / 2, y1, y2);
}
function phase(i: number, t: number) {
  const { offset, span, ease } = PHASES[i];
  const o = (t - offset) / span;
  return o <= 0 ? 0 : o >= 1 ? 1 : o ** ease;
}
function shiftChar(c: string, by: number) {
  const n = c.charCodeAt(0);
  if (n >= 65 && n <= 90) return String.fromCharCode(65 + ((n - 65 + by) % 26));
  if (n >= 97 && n <= 122) return String.fromCharCode(97 + ((n - 97 + by) % 26));
  if (n >= 48 && n <= 57) return String.fromCharCode(48 + ((n - 48 + by) % 10));
  return c;
}
const glyphIndexAt = (cell: number, t: number, cells: number) => {
  const end = phase(1, t) * cells;
  const start = phase(2, t) * cells;
  const mid = cell + 0.5;
  if (mid >= end || mid < start) return -1;
  return Math.max(0, Math.min(Math.floor((Math.min(mid - start, end - mid) / 4) * GLYPH_DIGITS.length), GLYPH_DIGITS.length));
};
const glyphOpacity = (t: number) => {
  const a = phase(1, t);
  const n = a - phase(2, t);
  if (n <= 0) return 0;
  const r = Math.min(1, n / (a < 1 ? 0.15 : 0.5));
  return r * r * (3 - 2 * r);
};
const charState = (i: number, t: number, count: number) => {
  let s = 0;
  for (let p = 0; p < PHASES.length; p++) if (phase(p, t) * count > i + 0.5) s = p + 1;
  return s;
};
const charText = (from: string[], to: string[], i: number, s: number) => {
  switch (s) {
    case 0:
      return from[i] ?? "";
    case 1:
    case 2:
      return shiftChar(from[i] ?? "", 6);
    case 3:
      return shiftChar(to[i] ?? "", 6);
    default:
      return to[i] ?? "";
  }
};

/* ---------------- AIShimmer engine (chunks/286251.js inner closure) ---------------- */
interface ShimmerEngine {
  play(): void;
  pause(): void;
  resume(): void;
  stop(): void;
  setTransition(from: string, to: string): void;
  setOptions(o: { duration?: number; reducedMotion?: boolean; trailingWidth?: number }): void;
  destroy(): void;
}
function createShimmer(
  host: HTMLElement,
  init: { to: string; trailingWidth?: number; onStart?: () => void; onComplete?: () => void },
): ShimmerEngine {
  const o = {
    from: init.to,
    to: init.to,
    duration: 880,
    reducedMotion: undefined as boolean | undefined,
    trailingWidth: init.trailingWidth ?? 0,
  };
  const mq = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  let textLayer: HTMLElement | null = null;
  let glyphLayer: HTMLElement | null = null;
  let from: string[] = [];
  let to: string[] = [];
  let chars: HTMLElement[] = [];
  let cells: HTMLElement[] = [];
  let state = new Uint8Array(0);
  let fromW: number[] = [];
  let toW: number[] = [];
  let glyphState: number[] = [];
  let noise: string[] = [];
  let count = 0;
  let cellCount = 0;
  let raf = 0;
  let timer = 0;
  let startedAt = 0;
  let pausedAt = 0;
  let running = false;
  let hidden = false;
  let lastOpacity = -1;
  let lo = 0;
  let hi = 0;
  let fontsPending = false;

  function build() {
    from = Array.from(o.from);
    to = Array.from(o.to);
    count = Math.max(from.length, to.length);
    textLayer = document.createElement("span");
    textLayer.className = "ai-shimmer-text-layer";
    hidden = false;
    chars = Array(count);
    state = new Uint8Array(count);
    for (let i = 0; i < count; i++) {
      const c = document.createElement("span");
      c.className = "ai-shimmer-char";
      c.textContent = from[i] ?? "";
      textLayer.appendChild(c);
      chars[i] = c;
    }
    glyphLayer = document.createElement("span");
    glyphLayer.className = "ai-shimmer-glyph-layer";
    glyphLayer.style.opacity = "0";
    lastOpacity = 0;
    host.textContent = "";
    host.appendChild(textLayer);
    host.appendChild(glyphLayer);
    // measure widths of the "from" and "to" strings so transitions don't jitter the layout
    fromW = Array(count).fill(0);
    toW = Array(count).fill(0);
    const w0 = textLayer.getBoundingClientRect().width;
    for (let i = 0; i < count; i++) fromW[i] = chars[i].getBoundingClientRect().width;
    for (let i = 0; i < count; i++) chars[i].textContent = to[i] ?? "";
    const w1 = textLayer.getBoundingClientRect().width;
    for (let i = 0; i < count; i++) toW[i] = chars[i].getBoundingClientRect().width;
    for (let i = 0; i < count; i++) {
      chars[i].textContent = from[i] ?? "";
      chars[i].style.width = `${fromW[i]}px`;
    }
    const fs = parseFloat(getComputedStyle(glyphLayer).fontSize);
    const glyph = Number.isFinite(fs) && fs !== 0 ? fs : 16;
    const widest = Math.max(w0, w1);
    cellCount = widest === 0 || glyph === 0 ? Math.max(1, count) : Math.max(1, Math.ceil((widest + o.trailingWidth) / glyph));
    cells = Array(cellCount);
    glyphState = Array(cellCount).fill(-1);
    noise = Array.from({ length: cellCount }, () => GLYPH_NOISE.charAt((Math.random() * GLYPH_NOISE.length) | 0));
    for (let i = 0; i < cellCount; i++) {
      const c = document.createElement("span");
      c.className = "ai-shimmer-glyph-cell";
      glyphLayer.appendChild(c);
      cells[i] = c;
    }
    lo = 0;
    hi = 0;
    if (!fontsPending && document.fonts && document.fonts.status !== "loaded") {
      fontsPending = true;
      document.fonts.ready.then(() => {
        fontsPending = false;
        if (!textLayer || count === 0 || running) return;
        const done = state[count - 1] === 4;
        build();
        if (done) settle();
      });
    }
  }
  function setChar(i: number, s: number) {
    const prev = state[i];
    if (prev === s) return;
    const el = chars[i];
    el.textContent = charText(from, to, i, s);
    el.className =
      s === 2 ? "ai-shimmer-char ai-shimmer-scrambled" : s === 1 || s === 3 ? "ai-shimmer-char ai-shimmer-shifted" : "ai-shimmer-char";
    const was = prev >= 3;
    const now = s >= 3;
    if (now !== was) el.style.width = `${(now ? toW : fromW)[i] ?? 0}px`;
    state[i] = s;
  }
  function frame(now: number) {
    const t = Math.min(1, Math.max(0, (now - startedAt) / o.duration));
    const r = easeOverall(t);
    const start = Math.max(0, Math.floor(phase(PHASES.length - 1, r) * count));
    const end = Math.min(count, Math.ceil(phase(0, r) * count));
    const upto = Math.min(chars.length, Math.max(end, hi));
    for (let i = Math.min(start, lo); i < upto; i++) setChar(i, charState(i, r, count));
    lo = start;
    hi = end;
    const op = Math.round(100 * glyphOpacity(r));
    if (op !== lastOpacity && glyphLayer) {
      glyphLayer.style.opacity = String(op / 100);
      lastOpacity = op;
    }
    for (let i = 0; i < cellCount; i++) {
      const g = glyphIndexAt(i, r, cellCount);
      if (g !== glyphState[i]) {
        cells[i].textContent = g < 0 ? "" : g < 6 ? GLYPH_DIGITS.charAt(g) : noise[i];
        glyphState[i] = g;
      }
    }
    if (r < 1) raf = requestAnimationFrame(frame);
    else {
      settle();
      running = false;
      init.onComplete?.();
    }
  }
  function clearGlyphs() {
    if (glyphLayer) glyphLayer.style.opacity = "0";
    lastOpacity = 0;
    for (let i = 0; i < cellCount; i++)
      if (glyphState[i] !== -1) {
        cells[i].textContent = "";
        glyphState[i] = -1;
      }
  }
  function setHidden(v: boolean) {
    if (hidden === v || !textLayer) return;
    textLayer.className = v ? "ai-shimmer-text-layer ai-shimmer-hidden" : "ai-shimmer-text-layer";
    hidden = v;
  }
  function setFade(on: boolean) {
    if (textLayer) textLayer.style.transition = on ? "opacity 220ms linear" : "";
  }
  function settle() {
    for (let i = 0; i < count; i++) setChar(i, 4);
    setFade(false);
    setHidden(false);
    clearGlyphs();
    lo = 0;
    hi = 0;
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (timer) clearTimeout(timer);
    timer = 0;
    pausedAt = 0;
    running = false;
    settle();
  }
  build();
  return {
    play() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (timer) clearTimeout(timer);
      timer = 0;
      if (count === 0) return void init.onComplete?.();
      const reduced = o.reducedMotion ?? mq?.matches === true;
      if (reduced) {
        // Reduced motion: simple cross-fade instead of the glyph scramble.
        clearGlyphs();
        setFade(true);
        setHidden(true);
        running = true;
        init.onStart?.();
        timer = window.setTimeout(() => {
          for (let i = 0; i < count; i++) setChar(i, 4);
          lo = 0;
          hi = 0;
          setHidden(false);
          timer = window.setTimeout(() => {
            timer = 0;
            setFade(false);
            running = false;
            init.onComplete?.();
          }, 220);
        }, 220);
        return;
      }
      setFade(false);
      running = true;
      pausedAt = 0;
      startedAt = performance.now();
      init.onStart?.();
      raf = requestAnimationFrame(frame);
    },
    pause() {
      if (running && pausedAt === 0 && raf !== 0) {
        cancelAnimationFrame(raf);
        raf = 0;
        pausedAt = performance.now();
      }
    },
    resume() {
      if (running && pausedAt !== 0) {
        startedAt += performance.now() - pausedAt;
        pausedAt = 0;
        raf = requestAnimationFrame(frame);
      }
    },
    stop,
    setTransition(f, t) {
      stop();
      o.from = f;
      o.to = t;
      build();
    },
    setOptions(opts) {
      if (opts.duration !== undefined) o.duration = opts.duration;
      if (opts.reducedMotion !== undefined) o.reducedMotion = opts.reducedMotion;
      if (opts.trailingWidth !== undefined) o.trailingWidth = opts.trailingWidth;
    },
    destroy() {
      if (raf) cancelAnimationFrame(raf);
      if (timer) clearTimeout(timer);
      host.textContent = o.to;
    },
  };
}

/* ---------------- AIShimmer React component ---------------- */
export interface AIShimmerHandle {
  play: () => void;
  stop: () => void;
}
interface AIShimmerProps {
  text: string | string[];
  variant?: string;
  color?: string;
  /** ms between cycles; null = never cycles on its own (call play()). */
  delay?: number | null;
  initialDelay?: number;
  duration?: number;
  trailingWidth?: number;
  onComplete?: () => void;
  onStart?: () => void;
  className?: string;
}

function useWindowFocus() {
  const [focused, setFocused] = useState(() => typeof document === "undefined" || document.hasFocus());
  useEffect(() => {
    const on = () => setFocused(true);
    const off = () => setFocused(false);
    window.addEventListener("focus", on);
    window.addEventListener("blur", off);
    return () => {
      window.removeEventListener("focus", on);
      window.removeEventListener("blur", off);
    };
  }, []);
  return focused;
}

export const AIShimmer = memo(
  forwardRef<AIShimmerHandle, AIShimmerProps>(function AIShimmer(
    { text, variant = "body-md/normal", color, delay = 3000, initialDelay = 0, duration = 1000, trailingWidth, onComplete, onStart, className },
    ref,
  ) {
    const hostRef = useRef<HTMLSpanElement>(null);
    const engineRef = useRef<ShimmerEngine | null>(null);
    const joined = Array.isArray(text) ? text.join("\0") : text;
    const items = useMemo(() => joined.split("\0"), [joined]);
    const [cycle, setCycle] = useState(0);
    const { reducedMotion } = useAccessibilityPreferences();
    const focused = useWindowFocus();
    const waitRef = useRef(0);
    const lastKey = useRef<string | null>(null);
    const prevText = useRef<string | null>(null);
    const first = useRef(true);
    const cb = useRef({ onComplete, onStart });
    cb.current = { onComplete, onStart };
    const itemsRef = useRef(items);
    itemsRef.current = items;
    const durationRef = useRef(duration);
    durationRef.current = duration;
    const reducedRef = useRef(reducedMotion.enabled);
    reducedRef.current = reducedMotion.enabled;

    const [lastJoined, setLastJoined] = useState(joined);
    if (lastJoined !== joined) {
      setLastJoined(joined);
      setCycle(0);
    }
    const idx = items.length > 0 ? cycle % items.length : 0;
    const current = items[idx] ?? "";
    const advance = useCallback(() => setCycle((c) => c + 1), []);

    useImperativeHandle(ref, () => ({ play: advance, stop: () => engineRef.current?.stop() }), [advance]);

    useEffect(() => {
      const host = hostRef.current;
      if (!host) return;
      const engine = createShimmer(host, {
        to: itemsRef.current[0] ?? "",
        trailingWidth,
        onComplete: () => cb.current.onComplete?.(),
        onStart: () => cb.current.onStart?.(),
      });
      engineRef.current = engine;
      return () => {
        engine.destroy();
        engineRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      engineRef.current?.setOptions({ duration, reducedMotion: reducedMotion.enabled, trailingWidth });
    }, [duration, reducedMotion.enabled, trailingWidth]);

    useEffect(() => {
      const engine = engineRef.current;
      if (!engine) return;
      const key = `${joined}:${cycle}`;
      if (lastKey.current !== key) {
        lastKey.current = key;
        const prev = prevText.current;
        prevText.current = current;
        first.current = prev == null;
        if (prev == null) engine.setTransition(current, current);
        else {
          engine.setTransition(prev, current);
          engine.play();
        }
      }
      if (delay != null) {
        const run = reducedRef.current ? 440 : durationRef.current;
        waitRef.current = first.current ? delay + initialDelay : delay + run;
      }
    }, [joined, cycle, idx, current, delay, initialDelay]);

    useEffect(() => {
      const engine = engineRef.current;
      if (!engine) return;
      if (!focused) return void engine.pause();
      engine.resume();
      if (delay == null) return;
      const due = Date.now() + waitRef.current;
      const id = window.setTimeout(advance, waitRef.current);
      return () => {
        window.clearTimeout(id);
        waitRef.current = Math.max(0, due - Date.now());
      };
    }, [focused, cycle, advance, delay]);

    return (
      <Text variant={variant as any} color={color as any} tag="span" className={className}>
        <span ref={hostRef} className="ai-shimmer-host" aria-hidden={true} />
        <span className="ai-sr-only">{current}</span>
      </Text>
    );
  }),
);

/* ---------------- AIBloom (Rive, chunks/586036.js) ---------------- */
type RiveModule = typeof import("@rive-app/canvas-single");
let riveModule: Promise<RiveModule> | null = null;
const loadRive = () => (riveModule ??= import("@rive-app/canvas-single"));

function decodeRiv(b64: string): ArrayBuffer {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

/** CSS colour (incl. var(), oklab(), color-mix()) -> 0xAARRGGBB, which is what Rive colour view-model properties take. */
function cssToArgb(css: string): number {
  const probe = document.createElement("span");
  probe.style.color = css;
  document.body.appendChild(probe);
  const resolved = getComputedStyle(probe).color; // var() resolved; may be rgb()/oklab()/color(srgb ...)
  probe.remove();
  // A 1x1 canvas normalises whatever colour syntax the browser computed into plain RGBA bytes.
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = resolved;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  return ((a << 24) | (r << 16) | (g << 8) | b) >>> 0;
}

export interface AIBloomArea {
  top: number;
  right: number;
  bottom: number;
  left: number;
}
export function AIBloom({
  area = 0,
  glyphSize = 16,
  radius = 5,
  color = "var(--text-default)",
  fpsLimit = 30,
  edgeBand = 3,
}: {
  area?: number | AIBloomArea;
  glyphSize?: number;
  radius?: number | { x: number; y: number };
  color?: string;
  fpsLimit?: number;
  edgeBand?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const riveRef = useRef<InstanceType<RiveModule["Rive"]> | null>(null);
  const { reducedMotion } = useAccessibilityPreferences();
  const inset = typeof area === "number" ? { top: area, right: area, bottom: area, left: area } : area;
  const rx = typeof radius === "number" ? radius : radius.x;
  const ry = typeof radius === "number" ? radius : radius.y;
  const values = {
    edgeBand,
    insetTop: inset.top,
    insetBottom: inset.bottom,
    insetLeft: inset.left,
    insetRight: inset.right,
    radiusX: rx,
    radiusY: ry,
    glyphSize,
    fpsLimit,
  };

  const apply = useCallback(() => {
    const vm = riveRef.current?.viewModelInstance;
    if (!vm) return;
    for (const [k, v] of Object.entries(values)) {
      const p = vm.number(k);
      if (p) p.value = v;
    }
    const c = vm.color("color");
    if (c) c.value = cssToArgb(color);
    const rm = vm.boolean("reducedMotion");
    if (rm) rm.value = reducedMotion.enabled;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(values), color, reducedMotion.enabled]);
  const applyRef = useRef(apply);
  applyRef.current = apply;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let ro: ResizeObserver | undefined;
    let removeForward: (() => void) | undefined;
    loadRive()
      .then(({ Rive, Layout, Fit }) => {
        if (cancelled) return;
        Rive.suppressDeprecationWarnings = ["state-machines-param"];
        const rive = new Rive({
          canvas,
          buffer: decodeRiv(AI_BLOOM_RIV_BASE64),
          artboard: "Artboard 2",
          stateMachines: "State Machine 1",
          autoplay: true,
          autoBind: true,
          layout: new Layout({ fit: Fit.Layout }),
          onLoad: () => {
            rive.resizeDrawingSurfaceToCanvas();
            applyRef.current();
          },
        });
        riveRef.current = rive;
        ro = new ResizeObserver(() => rive.resizeDrawingSurfaceToCanvas());
        ro.observe(canvas);
        // Canary passes `listenOnDocumentBody` (newer Rive runtime): the bloom tracks the pointer anywhere on the page.
        // The 2.55 runtime only listens on the canvas, so forward body pointer events to it (the canvas has pointer-events: none).
        const forward = (type: string) => (e: MouseEvent) =>
          canvas.dispatchEvent(new MouseEvent(type, { clientX: e.clientX, clientY: e.clientY, bubbles: false }));
        const names = ["mousemove", "mousedown", "mouseup"] as const;
        const handlers = names.map((n) => [n, forward(n)] as const);
        for (const [n, h] of handlers) document.body.addEventListener(n, h);
        removeForward = () => handlers.forEach(([n, h]) => document.body.removeEventListener(n, h));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      removeForward?.();
      ro?.disconnect();
      riveRef.current?.cleanup();
      riveRef.current = null;
    };
  }, []);

  useEffect(() => {
    apply();
  }, [apply]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        left: -inset.left,
        top: -inset.top,
        width: `calc(100% + ${inset.left}px + ${inset.right}px)`,
        height: `calc(100% + ${inset.top}px + ${inset.bottom}px)`,
        pointerEvents: "none",
      }}
    />
  );
}

/* ---------------- Stories ---------------- */
const PROMPTS = ["Ask about day one survival strategies", "Ask how to build your first mineshaft", "Ask about Minecraft"];
const BLOOM_COLORS: Record<string, string> = {
  "text-default": "var(--text-default)",
  "text-muted": "var(--text-muted)",
  "text-brand": "var(--text-brand)",
};

export function AILoaderStory({ size, color }: { size: number; color: string }) {
  return (
    <div style={color === "" ? undefined : { color }}>
      <AILoader size={size} />
    </div>
  );
}

const SIZES = [12, 16, 24, 32, 48, 64];
const MOTION_STATES = [
  { label: "Default", className: undefined, note: "2400ms loop" },
  { label: "reduce-motion", className: "reduce-motion", note: "half speed (4800ms)" },
  { label: "stop-animation", className: "stop-animation", note: "frozen on the dot" },
];

export function AILoaderMatrixStory() {
  return (
    <div className="ai-matrix">
      <div className="ai-section">
        <Text variant="body-sm/semibold" color="text-default">Sizes</Text>
        <Text variant="body-xs/normal" color="text-subtle">
          Glyphs should stay optically centered at every size, and the clip window should never reveal a neighbouring glyph.
          The dashed outline shows the loader bounds.
        </Text>
        <div className="ai-row">
          {SIZES.map((s) => (
            <div key={s} className="ai-cell">
              <AILoader size={s} className="ai-bounds" color="var(--text-default)" />
              <Text variant="body-xs/normal" color="text-subtle">{s}px</Text>
            </div>
          ))}
        </div>
      </div>
      <div className="ai-section">
        <Text variant="body-sm/semibold" color="text-default">Motion states</Text>
        <Text variant="body-xs/normal" color="text-subtle">
          Reduced motion slows the cycle rather than freezing it, so the loader still reads as “working”. The loader also
          stops when the app loses focus.
        </Text>
        <div className="ai-row">
          {MOTION_STATES.map(({ label, className, note }) => (
            <div key={label} className="ai-cell">
              <div className={className}>
                <AILoader size={48} color="var(--text-default)" />
              </div>
              <Text variant="body-xs/normal" color="text-subtle">{label}</Text>
              <Text variant="body-xs/normal" color="text-subtle">{note}</Text>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AIBloomStory(p: Record<string, any>) {
  const a = p.areaSize as number;
  return (
    <div className="ai-demo">
      <div className="ai-surface" style={{ "--__demo-area": `${p.placeholderElementArea}px` } as CSSProperties}>
        <AIBloom
          area={{ top: p.top ? a : 0, right: p.right ? a : 0, bottom: p.bottom ? a : 0, left: p.left ? a : 0 }}
          glyphSize={p.glyphSize}
          radius={p.radius}
          color={BLOOM_COLORS[p.color]}
          edgeBand={p.edgeBand}
        />
      </div>
    </div>
  );
}
export const BLOOM_COLOR_OPTIONS = Object.keys(BLOOM_COLORS).map((k) => ({ label: k, value: k }));

function ForcedReducedMotion({ children }: { children: React.ReactNode }) {
  const ctx = useContext(AccessibilityPreferencesContext);
  const value = useMemo(() => ({ ...ctx, reducedMotion: { ...ctx.reducedMotion, enabled: true } }), [ctx]);
  return <AccessibilityPreferencesContext.Provider value={value}>{children}</AccessibilityPreferencesContext.Provider>;
}

function HoverToPlay() {
  const ref = useRef<AIShimmerHandle>(null);
  const play = useCallback(() => ref.current?.play(), []);
  return (
    <div className="ai-stage" tabIndex={0} onMouseEnter={play} onFocus={play}>
      <AIShimmer ref={ref} text={PROMPTS} delay={null} />
    </div>
  );
}

export function AIShimmerStory() {
  return (
    <Stack gap={16}>
      <Text variant="body-md/normal">Example showcase</Text>
      <div className="ai-showcase">
        <div className="ai-section">
          <Text variant="body-sm/semibold" color="text-default">Cycling placeholders</Text>
          <Text variant="body-xs/normal" color="text-subtle">Suggested prompts rotate after the configured delay.</Text>
          <div className="ai-stage"><AIShimmer text={PROMPTS} delay={1500} /></div>
        </div>
        <div className="ai-section">
          <Text variant="body-sm/semibold" color="text-default">Staggered offsets</Text>
          <Text variant="body-xs/normal" color="text-subtle">`initialDelay` offsets effects that start together.</Text>
          <AIShimmer text={PROMPTS} delay={1500} initialDelay={0} />
          <AIShimmer text={PROMPTS} delay={1500} initialDelay={100} />
          <AIShimmer text={PROMPTS} delay={1500} initialDelay={200} />
        </div>
        <div className="ai-section">
          <Text variant="body-sm/semibold" color="text-default">Reduced motion</Text>
          <Text variant="body-xs/normal" color="text-subtle">This example forces a simple cross-fade regardless of your system setting.</Text>
          <div className="ai-stage">
            <ForcedReducedMotion><AIShimmer text={PROMPTS} delay={1500} /></ForcedReducedMotion>
          </div>
        </div>
        <div className="ai-section">
          <Text variant="body-sm/semibold" color="text-default">Hover to play</Text>
          <Text variant="body-xs/normal" color="text-subtle">
            A `null` delay never cycles on its own; each hover or focus calls `play()` on the ref.
          </Text>
          <HoverToPlay />
        </div>
        <div className="ai-section">
          <Text variant="body-sm/semibold" color="text-default">Single line</Text>
          <Text variant="body-xs/normal" color="text-subtle">A single string animates back to itself after the initial delay.</Text>
          <div className="ai-stage"><AIShimmer text="Ask about day one survival strategies" delay={1500} /></div>
        </div>
      </div>
    </Stack>
  );
}
