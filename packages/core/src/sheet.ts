export type SnapPoint = number | `${number}%`;

export interface SheetDragResult {
  dismiss: boolean;
  snapIndex: number;
}

export function resolveSnapPointPx(point: SnapPoint, containerHeight: number): number {
  if (typeof point === "number") {
    if (point > 0 && point <= 1) return Math.round(point * containerHeight);
    return Math.min(containerHeight, Math.max(0, point));
  }
  const pct = parseFloat(point);
  if (Number.isNaN(pct)) return Math.round(containerHeight * 0.5);
  return Math.min(containerHeight, Math.max(0, Math.round((pct / 100) * containerHeight)));
}

export function resolveSnapPointsPx(snapPoints: readonly SnapPoint[], containerHeight: number): number[] {
  if (snapPoints.length === 0) return [Math.round(containerHeight * 0.5)];
  return snapPoints.map((pt) => resolveSnapPointPx(pt, containerHeight));
}

export function computeSheetReleaseTarget(options: {
  startHeightPx: number;
  deltaY: number;
  velocityY: number;
  snapPointsPx: readonly number[];
  dismissible: boolean;
  dismissVelocityThreshold?: number;
  dismissFraction?: number;
}): SheetDragResult {
  const {
    startHeightPx,
    deltaY,
    velocityY,
    snapPointsPx,
    dismissible,
    dismissVelocityThreshold = 0.45,
    dismissFraction = 0.28,
  } = options;

  const sorted = snapPointsPx
    .map((px, index) => ({ px, index }))
    .sort((a, b) => a.px - b.px);

  const currentHeight = Math.max(0, startHeightPx - deltaY);
  const minSnap = sorted[0]?.px ?? 0;

  if (dismissible) {
    if (velocityY > dismissVelocityThreshold && deltaY > 20) {
      return { dismiss: true, snapIndex: 0 };
    }
    if (deltaY > 0 && currentHeight < minSnap * (1 - dismissFraction)) {
      return { dismiss: true, snapIndex: 0 };
    }
  }

  if (Math.abs(velocityY) > 0.4 && sorted.length > 1) {
    if (velocityY < 0) {
      const nextUp = sorted.find((s) => s.px > startHeightPx + 8);
      if (nextUp) return { dismiss: false, snapIndex: nextUp.index };
    } else {
      const nextDown = [...sorted].reverse().find((s) => s.px < startHeightPx - 8);
      if (nextDown) return { dismiss: false, snapIndex: nextDown.index };
    }
  }

  let best = sorted[0] ?? { px: 0, index: 0 };
  let bestDist = Math.abs(currentHeight - best.px);
  for (const candidate of sorted) {
    const dist = Math.abs(currentHeight - candidate.px);
    if (dist < bestDist) {
      best = candidate;
      bestDist = dist;
    }
  }
  return { dismiss: false, snapIndex: best.index };
}

export interface SheetDragCallbacks {
  getContainerHeight: () => number;
  getSnapPoints: () => readonly SnapPoint[];
  getCurrentSnapIndex: () => number;
  isDismissible: () => boolean;
  onDragOffset: (offsetY: number, progress: number) => void;
  onSnapChange: (snapIndex: number) => void;
  onDismiss: () => void;
}

/**
 * Damped-spring easing as a CSS `linear()` string, from real spring physics. Defaults are Discord
 * mobile's SUBTLE_SPRING ({ mass: 1, stiffness: 300, damping: 27 }, zeta ~0.78, ~2% overshoot).
 * Handles under-, critically- and over-damped springs (overshoot-clamped native springs are overdamped).
 * `velocity` is the initial speed away from the target in "distances per second" (0 = released
 * at rest), so a flick carries into the settle. The curve spans `duration` ms (settled to <0.1%).
 */
export function springEasing({
  mass = 1,
  stiffness = 300,
  damping = 27,
  velocity = 0,
  duration = 500,
  samples = 40,
}: { mass?: number; stiffness?: number; damping?: number; velocity?: number; duration?: number; samples?: number } = {}): string {
  const wn = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const v0 = Math.max(-12, Math.min(12, velocity));
  const T = duration / 1000;
  // x(t) = remaining distance (1 -> 0) for under-, critically- and over-damped springs.
  let x: (t: number) => number;
  if (zeta < 1 - 1e-6) {
    const wd = wn * Math.sqrt(1 - zeta * zeta);
    x = (t) => Math.exp(-zeta * wn * t) * (Math.cos(wd * t) + ((zeta * wn + v0) / wd) * Math.sin(wd * t));
  } else if (zeta <= 1 + 1e-6) {
    x = (t) => (1 + (wn + v0) * t) * Math.exp(-wn * t);
  } else {
    const r = wn * Math.sqrt(zeta * zeta - 1);
    const s1 = -zeta * wn + r;
    const s2 = -zeta * wn - r;
    const c1 = (v0 - s2) / (s1 - s2);
    x = (t) => c1 * Math.exp(s1 * t) + (1 - c1) * Math.exp(s2 * t);
  }
  const pts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    pts.push(i === samples ? "1" : String(Math.round((1 - x((i / samples) * T)) * 1000) / 1000));
  }
  return `linear(${pts.join(", ")})`;
}

/** Dragging up past the top stretches with resistance (max ~56px); dragging down follows the finger 1:1. */
export function rubberBand(deltaY: number): number {
  return deltaY < 0 ? -56 * (1 - Math.exp(deltaY / 160)) : deltaY;
}

export function attachSheetDragHandle(
  handle: HTMLElement,
  sheet: HTMLElement,
  callbacks: SheetDragCallbacks,
): () => void {
  let pointerId: number | null = null;
  let startY = 0;
  let lastY = 0;
  let lastTime = 0;
  let velocityY = 0;
  let startHeightPx = 0;
  let lastOffset = 0;
  let lastProgress = 0;

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("button, a, input, textarea, select")) return;
    pointerId = e.pointerId;
    startY = e.clientY;
    lastY = e.clientY;
    lastTime = e.timeStamp || performance.now();
    velocityY = 0;
    lastOffset = 0;
    lastProgress = 0;
    startHeightPx = sheet.getBoundingClientRect().height || callbacks.getContainerHeight() * 0.5;
    sheet.setAttribute("data-dragging", "true");
    try {
      handle.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    const now = e.timeStamp || performance.now();
    const dt = Math.max(1, now - lastTime);
    velocityY = (e.clientY - lastY) / dt;
    lastY = e.clientY;
    lastTime = now;
    const deltaY = e.clientY - startY;
    const clamped = rubberBand(deltaY);
    const progress = startHeightPx > 0 ? Math.max(0, Math.min(1, clamped / startHeightPx)) : 0;
    lastOffset = clamped;
    lastProgress = progress;
    callbacks.onDragOffset(clamped, progress);
  };

  const finishDrag = (e: PointerEvent) => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    pointerId = null;
    sheet.removeAttribute("data-dragging");
    const deltaY = e.clientY - startY;
    const containerHeight = callbacks.getContainerHeight();
    const snapPointsPx = resolveSnapPointsPx(callbacks.getSnapPoints(), containerHeight);
    const result = computeSheetReleaseTarget({
      startHeightPx,
      deltaY,
      velocityY,
      snapPointsPx,
      dismissible: callbacks.isDismissible(),
    });
    if (result.dismiss) {
      // Exit animation starts from where the sheet was released instead of jumping back first.
      sheet.style.setProperty("--mana-sheet-offset", `${lastOffset}px`);
      sheet.parentElement?.style.setProperty("--mana-sheet-scrim", String(Math.max(0.15, 1 - lastProgress * 0.85)));
      callbacks.onDismiss();
    } else {
      // Settle with a spring that starts at the finger's release velocity (stale velocity = 0).
      const moving = (e.timeStamp || performance.now()) - lastTime < 80;
      const v = moving && Math.abs(lastOffset) >= 8 ? (velocityY * 1000) / lastOffset : 0;
      sheet.style.setProperty("--mana-sheet-release-ease", springEasing({ velocity: v }));
      callbacks.onDragOffset(0, 0);
      callbacks.onSnapChange(result.snapIndex);
    }
  };

  handle.addEventListener("pointerdown", onPointerDown);
  handle.addEventListener("pointermove", onPointerMove);
  handle.addEventListener("pointerup", finishDrag);
  handle.addEventListener("pointercancel", finishDrag);

  return () => {
    handle.removeEventListener("pointerdown", onPointerDown);
    handle.removeEventListener("pointermove", onPointerMove);
    handle.removeEventListener("pointerup", finishDrag);
    handle.removeEventListener("pointercancel", finishDrag);
  };
}

export interface DrawerReleaseOptions {
  open: boolean;
  progress: number;
  velocityX: number;
  side?: "left" | "right";
  velocityThreshold?: number;
}

export function computeDrawerReleaseOpen(options: DrawerReleaseOptions): boolean {
  const { open, progress, velocityX, side = "left", velocityThreshold = 0.35 } = options;
  const directionalVelocity = side === "left" ? velocityX : -velocityX;
  if (directionalVelocity > velocityThreshold) return true;
  if (directionalVelocity < -velocityThreshold) return false;
  return open ? progress > 0.65 : progress > 0.35;
}

export interface DrawerDragCallbacks {
  getDrawerWidth: () => number;
  isOpen: () => boolean;
  side?: "left" | "right";
  edgeWidth?: number;
  onDragStart?: () => void;
  onDragProgress: (progress: number) => void;
  onDragEnd: (shouldOpen: boolean) => void;
}

export function attachHorizontalDrawerDrag(
  surface: HTMLElement,
  callbacks: DrawerDragCallbacks,
): () => void {
  const side = callbacks.side ?? "left";
  const edgeWidth = callbacks.edgeWidth ?? 36;
  let pointerId: number | null = null;
  let active = false;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastTime = 0;
  let velocityX = 0;
  let startProgress = 0;
  let latestProgress = 0;

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const isOpen = callbacks.isOpen();
    const rect = surface.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const inEdge = side === "left" ? relX <= edgeWidth : rect.width - relX <= edgeWidth;
    if (!isOpen && !inEdge) return;

    pointerId = e.pointerId;
    active = false;
    startX = e.clientX;
    startY = e.clientY;
    lastX = e.clientX;
    lastTime = e.timeStamp || performance.now();
    velocityX = 0;
    startProgress = isOpen ? 1 : 0;
    latestProgress = startProgress;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!active) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        pointerId = null;
        return;
      }
      active = true;
      callbacks.onDragStart?.();
      try {
        surface.setPointerCapture(e.pointerId);
      } catch {
        // ignore synthetic events
      }
    }

    const now = e.timeStamp || performance.now();
    const dt = Math.max(1, now - lastTime);
    velocityX = (e.clientX - lastX) / dt;
    lastX = e.clientX;
    lastTime = now;

    const width = Math.max(1, callbacks.getDrawerWidth());
    const deltaProgress = (side === "left" ? dx : -dx) / width;
    latestProgress = Math.max(0, Math.min(1, startProgress + deltaProgress));
    callbacks.onDragProgress(latestProgress);
  };

  const finish = (e: PointerEvent) => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    const wasActive = active;
    pointerId = null;
    active = false;
    if (!wasActive) return;

    const shouldOpen = computeDrawerReleaseOpen({
      open: callbacks.isOpen(),
      progress: latestProgress,
      velocityX,
      side,
    });
    callbacks.onDragEnd(shouldOpen);
  };

  surface.addEventListener("pointerdown", onPointerDown);
  surface.addEventListener("pointermove", onPointerMove);
  surface.addEventListener("pointerup", finish);
  surface.addEventListener("pointercancel", finish);

  return () => {
    surface.removeEventListener("pointerdown", onPointerDown);
    surface.removeEventListener("pointermove", onPointerMove);
    surface.removeEventListener("pointerup", finish);
    surface.removeEventListener("pointercancel", finish);
  };
}


/**
 * Critically damped spring for NavigationStack transitions (zeta = 1.0, zero overshoot, settles >99.4%
 * in 360ms). Discord mobile's JS stack uses React Navigation's TransitionIOSSpec ({ mass: 3, stiffness: 1000,
 * damping: 500 }) which relies on RN's pixel restDisplacementThreshold; in CSS linear() sampling, a critically
 * damped 360ms spring reproduces the same crisp iOS/Discord native stack feel without stalling mid-screen.
 */
export const NAV_SPRING = {
  mass: 1,
  stiffness: 400,
  damping: 40,
  duration: 360,
} as const;

export const NAV_SPRING_EASING = springEasing(NAV_SPRING);

/** Discord mobile `CardStyleInterpolators.forHorizontalIOS` overlay scrim max opacity. */
export const NAV_SCRIM_OPACITY = 0.07;

export interface StackPopReleaseOptions {
  progress: number;
  velocityX: number;
  velocityThreshold?: number;
  progressThreshold?: number;
}

export function computeStackPopRelease(options: StackPopReleaseOptions): boolean {
  const { progress, velocityX, velocityThreshold = 0.35, progressThreshold = 0.38 } = options;
  if (velocityX > velocityThreshold) return true;
  if (velocityX < -velocityThreshold) return false;
  return progress >= progressThreshold;
}

export interface StackSwipeBackCallbacks {
  getWidth: () => number;
  canSwipeBack: () => boolean;
  edgeWidth?: number;
  isRtl?: () => boolean;
  onSwipeStart?: () => void;
  onSwipeProgress: (progress: number) => void;
  onSwipeEnd: (shouldPop: boolean, velocityX: number, progress: number) => void;
}

export function attachStackSwipeBack(
  surface: HTMLElement,
  callbacks: StackSwipeBackCallbacks,
): () => void {
  const edgeWidth = callbacks.edgeWidth ?? 50;
  let pointerId: number | null = null;
  let active = false;
  let rtl = false;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastTime = 0;
  let velocityX = 0;
  let latestProgress = 0;

  const detectRtl = () => {
    if (callbacks.isRtl) return callbacks.isRtl();
    if (typeof getComputedStyle === "undefined") return false;
    return getComputedStyle(surface).direction === "rtl";
  };

  const hasScrollableHorizontalAncestor = (target: HTMLElement | null, isRtlDir: boolean): boolean => {
    let el = target;
    while (el && el !== surface) {
      if (el.scrollWidth > el.clientWidth + 1 && typeof getComputedStyle !== "undefined") {
        const ox = getComputedStyle(el).overflowX;
        if (ox === "auto" || ox === "scroll") {
          // If the container can still scroll toward the start edge, let it handle the horizontal drag.
          if (isRtlDir ? Math.abs(el.scrollLeft) > 0 : el.scrollLeft > 0) return true;
        }
      }
      el = el.parentElement;
    }
    return false;
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (!callbacks.canSwipeBack()) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('input[type="range"], [role="slider"]')) return;
    rtl = detectRtl();
    const rect = surface.getBoundingClientRect();
    const edgeDist = rtl ? rect.right - e.clientX : e.clientX - rect.left;
    if (edgeDist > edgeWidth) return;
    if (hasScrollableHorizontalAncestor(target, rtl)) return;

    pointerId = e.pointerId;
    active = false;
    startX = e.clientX;
    startY = e.clientY;
    lastX = e.clientX;
    lastTime = e.timeStamp || performance.now();
    velocityX = 0;
    latestProgress = 0;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    const rawDx = e.clientX - startX;
    const dx = rtl ? -rawDx : rawDx;
    const dy = e.clientY - startY;

    if (!active) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (dx <= 0 || Math.abs(dy) > Math.abs(dx) * 1.15) {
        pointerId = null;
        return;
      }
      active = true;
      callbacks.onSwipeStart?.();
      try {
        surface.setPointerCapture(e.pointerId);
      } catch {
        // ignore synthetic events
      }
    }

    const now = e.timeStamp || performance.now();
    const dt = Math.max(1, now - lastTime);
    const stepDx = rtl ? lastX - e.clientX : e.clientX - lastX;
    velocityX = stepDx / dt;
    lastX = e.clientX;
    lastTime = now;

    const width = Math.max(1, callbacks.getWidth());
    latestProgress = Math.max(0, Math.min(1, dx / width));
    callbacks.onSwipeProgress(latestProgress);
  };

  const finish = (e: PointerEvent) => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    const wasActive = active;
    pointerId = null;
    active = false;
    if (!wasActive) return;

    const shouldPop = computeStackPopRelease({
      progress: latestProgress,
      velocityX,
    });
    callbacks.onSwipeEnd(shouldPop, velocityX, latestProgress);
  };

  surface.addEventListener("pointerdown", onPointerDown);
  surface.addEventListener("pointermove", onPointerMove);
  surface.addEventListener("pointerup", finish);
  surface.addEventListener("pointercancel", finish);

  return () => {
    surface.removeEventListener("pointerdown", onPointerDown);
    surface.removeEventListener("pointermove", onPointerMove);
    surface.removeEventListener("pointerup", finish);
    surface.removeEventListener("pointercancel", finish);
  };
}

/**
 * Continue a released swipe-back from where the finger left the screen: the leaving screen starts at
 * `fromProgress` (0-1 of the width) and springs the rest of the way off-screen, carrying the release velocity.
 * Calls `onDone` when the CSS transform transition completes (with a fallback timeout).
 */
export function settleStackExit(
  node: HTMLElement,
  opts: {
    fromProgress: number;
    velocityX?: number | undefined;
    width?: number | undefined;
    rtl?: boolean | undefined;
    onDone?: (() => void) | undefined;
  },
): () => void {
  if (node.dataset.settled) return () => {};
  node.dataset.settled = "true";
  const dir = opts.rtl ? -1 : 1;
  const width = Math.max(1, opts.width ?? node.getBoundingClientRect().width ?? 390);
  const remaining = Math.max(0.05, 1 - opts.fromProgress);
  const remainingWidth = width * remaining;
  // springEasing's `velocity` is speed away from target; positive velocityX moves toward exit (100%).
  const velocityToward = ((opts.velocityX ?? 0) * 1000) / remainingWidth;
  const easing = springEasing({ ...NAV_SPRING, velocity: -velocityToward });
  node.style.animation = "none";
  node.style.transition = "none";
  node.style.transform = `translateX(${dir * opts.fromProgress * 100}%)`;
  void node.getBoundingClientRect(); // commit the start position before transitioning
  if (typeof getComputedStyle !== "undefined") void getComputedStyle(node).transform;
  node.style.transition = `transform ${NAV_SPRING.duration}ms ${easing}`;
  node.style.transform = `translateX(${dir * 100}%)`;

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    node.removeEventListener("transitionend", onEnd);
    clearTimeout(timer);
    opts.onDone?.();
  };
  const onEnd = (e: TransitionEvent) => {
    if (e.target === node && e.propertyName === "transform") finish();
  };
  node.addEventListener("transitionend", onEnd);
  const timer = setTimeout(finish, NAV_SPRING.duration + 60);
  return () => {
    finished = true;
    node.removeEventListener("transitionend", onEnd);
    clearTimeout(timer);
  };
}

/**
 * Continue the underlying screen's Discord/iOS `-30%` parallax return (`-30% * (1 - fromProgress)` -> `0%`)
 * in lockstep with `settleStackExit`, using the exact same normalized release velocity and spring curve.
 */
export function settleStackReturn(
  node: HTMLElement,
  opts: {
    fromProgress: number;
    velocityX?: number | undefined;
    width?: number | undefined;
    rtl?: boolean | undefined;
  },
): () => void {
  const dir = opts.rtl ? -1 : 1;
  const width = Math.max(1, opts.width ?? node.getBoundingClientRect().width ?? 390);
  const remaining = Math.max(0.05, 1 - opts.fromProgress);
  const remainingWidth = width * remaining;
  const velocityToward = ((opts.velocityX ?? 0) * 1000) / remainingWidth;
  const easing = springEasing({ ...NAV_SPRING, velocity: -velocityToward });
  node.style.transition = "none";
  node.style.transform = `translateX(${dir * -30 * (1 - opts.fromProgress)}%)`;
  void node.getBoundingClientRect();
  if (typeof getComputedStyle !== "undefined") void getComputedStyle(node).transform;
  node.style.transition = `transform ${NAV_SPRING.duration}ms ${easing}`;
  node.style.transform = "translateX(0%)";

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    node.removeEventListener("transitionend", onEnd);
    clearTimeout(timer);
    node.style.transition = "";
    node.style.transform = "";
  };
  const onEnd = (e: TransitionEvent) => {
    if (e.target === node && e.propertyName === "transform") cleanup();
  };
  node.addEventListener("transitionend", onEnd);
  const timer = setTimeout(cleanup, NAV_SPRING.duration + 60);
  return cleanup;
}
