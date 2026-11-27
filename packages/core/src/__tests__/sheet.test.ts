import { describe, expect, it } from "vitest";
import {
  computeDrawerReleaseOpen,
  computeSheetReleaseTarget,
  computeStackPopRelease,
  NAV_SPRING_EASING,
  resolveSnapPointPx,
  rubberBand,
  springEasing,
  resolveSnapPointsPx,
} from "../sheet";

describe("sheet & drawer drag physics", () => {
  it("resolves percentage, fractional, and pixel snap points", () => {
    expect(resolveSnapPointPx("50%", 800)).toBe(400);
    expect(resolveSnapPointPx(0.75, 800)).toBe(600);
    expect(resolveSnapPointPx(320, 800)).toBe(320);
    expect(resolveSnapPointsPx(["40%", "90%"], 1000)).toEqual([400, 900]);
  });

  it("dismisses on fast downward swipe or dragging past threshold", () => {
    expect(
      computeSheetReleaseTarget({
        startHeightPx: 400,
        deltaY: 60,
        velocityY: 0.8,
        snapPointsPx: [400, 720],
        dismissible: true,
      }),
    ).toEqual({ dismiss: true, snapIndex: 0 });

    expect(
      computeSheetReleaseTarget({
        startHeightPx: 400,
        deltaY: 200,
        velocityY: 0.1,
        snapPointsPx: [400, 720],
        dismissible: true,
      }),
    ).toEqual({ dismiss: true, snapIndex: 0 });
  });

  it("snaps to next higher snap point on upward flick", () => {
    expect(
      computeSheetReleaseTarget({
        startHeightPx: 400,
        deltaY: -40,
        velocityY: -0.7,
        snapPointsPx: [400, 720],
        dismissible: true,
      }),
    ).toEqual({ dismiss: false, snapIndex: 1 });
  });

  it("computes horizontal drawer open/close release target from velocity and progress", () => {
    expect(computeDrawerReleaseOpen({ open: false, progress: 0.2, velocityX: 0.5 })).toBe(true);
    expect(computeDrawerReleaseOpen({ open: true, progress: 0.8, velocityX: -0.5 })).toBe(false);
    expect(computeDrawerReleaseOpen({ open: false, progress: 0.4, velocityX: 0 })).toBe(true);
    expect(computeDrawerReleaseOpen({ open: true, progress: 0.5, velocityX: 0 })).toBe(false);
  });

  it("computes navigation stack swipe-back pop release and spring curve", () => {
    expect(NAV_SPRING_EASING.startsWith("linear(")).toBe(true);
    expect(computeStackPopRelease({ progress: 0.15, velocityX: 0.6 })).toBe(true);
    expect(computeStackPopRelease({ progress: 0.5, velocityX: -0.6 })).toBe(false);
    expect(computeStackPopRelease({ progress: 0.42, velocityX: 0 })).toBe(true);
    expect(computeStackPopRelease({ progress: 0.25, velocityX: 0 })).toBe(false);
  });
});

describe("rubberBand", () => {
  it("follows 1:1 downward and caps upward stretch", () => {
    expect(rubberBand(80)).toBe(80);
    expect(rubberBand(-10)).toBeLessThan(0);
    expect(rubberBand(-5000)).toBeGreaterThan(-56.01);
  });
});

describe("springEasing", () => {
  const nums = (css: string) => css.slice(7, -1).split(",").map(Number);
  it("starts at 0, ends at 1, and barely overshoots", () => {
    const pts = nums(springEasing());
    expect(pts[0]).toBe(0);
    expect(pts[pts.length - 1]).toBe(1);
    expect(Math.max(...pts)).toBeGreaterThan(1);
    expect(Math.max(...pts)).toBeLessThan(1.03);
  });
  it("initial velocity away from target dips below 0 first", () => {
    expect(Math.min(...nums(springEasing({ velocity: 8 })))).toBeLessThan(0);
  });
});
