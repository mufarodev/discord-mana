import {
  computePosition,
  flip,
  offset,
  shift,
  size,
  hide,
  autoUpdate as floatingAutoUpdate,
  type Placement,
  type Strategy,
} from "@floating-ui/dom";

export type { Placement, Strategy };

export type BaseSide = "top" | "bottom" | "left" | "right";
export type Align = "start" | "center" | "end" | "top" | "bottom" | "left" | "right";

export function getBasePlacement(placement: Placement): BaseSide {
  return placement.split("-")[0] as BaseSide;
}

export function toFloatingPlacement(position: BaseSide, align?: Align): Placement {
  if (!align || align === "center") return position;
  if (align === "start" || align === "top" || align === "left") return `${position}-start` as Placement;
  return `${position}-end` as Placement;
}

export interface ComputeFloatingOptions {
  placement?: Placement;
  strategy?: Strategy;
  spacing?: number;
  alignmentSpacing?: number;
  autoFlip?: boolean;
  autoShift?: boolean;
  viewportPadding?: number;
  shiftPadding?: number;
  maxHeight?: number;
  matchReferenceWidth?: boolean;
}

export interface ComputeFloatingResult {
  x: number;
  y: number;
  placement: Placement;
  strategy: Strategy;
  referenceHidden: boolean;
  availableHeight?: number;
  referenceWidth?: number;
  shift?: { x: number; y: number };
}

export async function computeFloatingPosition(
  reference: HTMLElement | { getBoundingClientRect: () => DOMRect },
  floating: HTMLElement,
  options: ComputeFloatingOptions = {},
): Promise<ComputeFloatingResult> {
  const {
    placement = "bottom",
    strategy = "fixed",
    spacing = 8,
    alignmentSpacing,
    autoFlip = true,
    autoShift = true,
    viewportPadding = 8,
    shiftPadding = viewportPadding,
    maxHeight,
    matchReferenceWidth = false,
  } = options;

  let availableHeight: number | undefined;
  let referenceWidth: number | undefined;
  const middleware = [
    offset(
      alignmentSpacing != null
        ? { mainAxis: spacing, alignmentAxis: alignmentSpacing }
        : spacing,
    ),
  ];

  if (autoFlip) middleware.push(flip({ padding: viewportPadding }));
  if (autoShift) middleware.push(shift({ padding: shiftPadding }));
  if (maxHeight != null || matchReferenceWidth) {
    middleware.push(
      size({
        padding: viewportPadding,
        apply({ availableHeight: ah, rects, elements }) {
          if (maxHeight != null) {
            availableHeight = Math.min(maxHeight, ah);
          }
          if (matchReferenceWidth) {
            referenceWidth = rects.reference.width;
            elements.floating.style.minWidth = `${rects.reference.width}px`;
            elements.floating.style.width = `${rects.reference.width}px`;
          }
        },
      }),
    );
  }
  middleware.push(hide());

  const pos = await computePosition(reference, floating, {
    placement,
    strategy,
    middleware,
  });

  return {
    x: pos.x,
    y: pos.y,
    placement: pos.placement,
    strategy: pos.strategy,
    referenceHidden: Boolean(pos.middlewareData.hide?.referenceHidden),
    availableHeight,
    referenceWidth,
    shift: pos.middlewareData.shift
      ? { x: pos.middlewareData.shift.x, y: pos.middlewareData.shift.y }
      : undefined,
  };
}

export { floatingAutoUpdate };
