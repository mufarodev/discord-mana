import React, {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  resolveColorCss,
  variantToSlug,
  type SpaceToken,
  type TextVariant,
} from "@mana/tokens";
import {
  Announcer,
  computeFloatingPosition,
  cx,
  floatingAutoUpdate,
  focusFirstOrContainer,
  focusLockStack,
  kebabCase,
  type Placement,
} from "@mana/core";
import {
  HeadingLevelProvider,
  HiddenVisually,
  useAccessibilityPreferences,
  useHeadingLevel,
  useManaContext,
} from "./context";

/* ===== Text (Barrel Export — 834730.js) ===== */
export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  variant: TextVariant;
  tag?: React.ElementType;
  selectable?: boolean;
  lineClamp?: number;
  color?: "currentColor" | "none" | string;
  tabularNumbers?: boolean;
  scaleFontToUserSetting?: boolean;
  htmlFor?: string;
  ref?: React.Ref<HTMLElement>;
}

export function Text({
  variant,
  tag: Tag = "div",
  selectable = false,
  className,
  lineClamp,
  color,
  tabularNumbers = false,
  scaleFontToUserSetting = false,
  style,
  children,
  ...rest
}: TextProps) {
  let resolvedColor: string | undefined;
  let useDefaultColor = false;
  if (color === undefined) {
    useDefaultColor = true;
  } else if (color === "none") {
    resolvedColor = undefined;
  } else if (color === "currentColor") {
    resolvedColor = "currentColor";
  } else {
    resolvedColor = resolveColorCss(color);
  }

  const clampStyle: React.CSSProperties =
    lineClamp != null && lineClamp > 1
      ? ({ lineClamp, WebkitLineClamp: lineClamp } as React.CSSProperties)
      : {};

  return (
    <Tag
      data-text-variant={variant}
      className={cx(
        `mana-text-${variantToSlug(variant)}`,
        useDefaultColor && "mana-text-default-color",
        selectable && "mana-text-selectable",
        tabularNumbers && "mana-text-tabular",
        scaleFontToUserSetting && "mana-font-scaling",
        lineClamp === 1 && "mana-text-clamp-1",
        lineClamp != null && lineClamp > 1 && "mana-text-clamp-multi",
        className,
      )}
      style={{
        ...(resolvedColor !== undefined ? { color: resolvedColor } : {}),
        ...clampStyle,
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* ===== Heading (Barrel Export — 534514.js) ===== */
export interface HeadingProps extends Omit<TextProps, "tag"> {
  variant: TextVariant;
}

export function Heading({ variant, className, color, ...rest }: HeadingProps) {
  const level = useHeadingLevel();
  const tag = `h${Math.min(level, 6)}` as React.ElementType;
  return (
    <Text
      tag={tag}
      variant={variant}
      color={color ?? "none"}
      className={cx(color === undefined && "mana-heading-default-color", className)}
      {...(level > 6 ? { "data-excessive-heading-level": level } : {})}
      {...rest}
    />
  );
}

/* ===== FocusRing & FocusRingScope (559106.js) ===== */
export const FocusRingControls = {
  ringsEnabled: true,
  setRingsEnabled(enabled: boolean) {
    this.ringsEnabled = enabled;
  },
};

export interface FocusRingProps {
  within?: boolean;
  enabled?: boolean;
  focused?: boolean;
  offset?: number | { top?: number; right?: number; bottom?: number; left?: number };
  focusTarget?: React.RefObject<HTMLElement | null>;
  ringTarget?: React.RefObject<HTMLElement | null>;
  ringClassName?: string;
  focusClassName?: string;
  focusWithinClassName?: string;
  children: React.ReactElement;
}

export function FocusRing({ enabled = true, focusClassName, children }: FocusRingProps) {
  if (!enabled) return children;
  if (!focusClassName) return children;
  const child = React.Children.only(children) as React.ReactElement<{ className?: string }>;
  return React.cloneElement(child, {
    className: cx(child.props.className, focusClassName),
  });
}

export interface FocusRingScopeProps {
  containerRef: React.RefObject<HTMLElement | null>;
  children?: React.ReactNode;
}

export function FocusRingScope({ children }: FocusRingScopeProps) {
  return <>{children}</>;
}

/* ===== FocusLock / useFocusLock (557361.js, 315710.js) ===== */
export interface UseFocusLockOptions {
  returnRef?: React.RefObject<HTMLElement | null>;
  disable?: boolean;
  disableReturn?: boolean;
}

export function useFocusLock(
  containerRef: React.RefObject<HTMLElement | null>,
  options: UseFocusLockOptions = {},
): void {
  const { returnRef, disable = false, disableReturn = false } = options;
  const uid = useId();

  useEffect(() => {
    if (disable || typeof document === "undefined") return;
    const prevActive = document.activeElement as HTMLElement | null;
    let enabled = false;

    const handleFocusIn = (e: FocusEvent) => {
      if (!enabled) return;
      const container = containerRef.current;
      if (!container) return;
      const target = e.target as Node | null;
      if (target && !container.contains(target)) {
        focusFirstOrContainer(container);
      }
    };

    focusLockStack.add(uid, (val) => {
      enabled = val;
    });
    document.addEventListener("focusin", handleFocusIn, true);

    const container = containerRef.current;
    if (container && !container.contains(document.activeElement)) {
      if (container.hasAttribute("tabindex")) {
        container.focus({ preventScroll: true });
      } else {
        focusFirstOrContainer(container);
      }
    }

    return () => {
      document.removeEventListener("focusin", handleFocusIn, true);
      focusLockStack.remove(uid);
      if (!disableReturn) {
        const target = returnRef?.current ?? prevActive;
        if (target && typeof target.focus === "function") {
          requestAnimationFrame(() => target.focus());
        }
      }
    };
  }, [containerRef, disable, disableReturn, returnRef, uid]);
}

export function FocusLock({
  containerRef,
  disableReturn,
  children,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
  disableReturn?: boolean;
  children: React.ReactNode;
}) {
  useFocusLock(containerRef, { disableReturn });
  return <>{children}</>;
}

/* ===== Clickable & ClickableContainer (939249.js, 890856.js) ===== */
export interface ClickableProps extends React.HTMLAttributes<HTMLElement> {
  tag?: React.ElementType;
  role?: string;
  tabIndex?: number;
  ignoreKeyPress?: boolean;
  innerRef?: React.Ref<HTMLElement>;
}

export function Clickable({
  tag: Tag = "div",
  role = "button",
  tabIndex = 0,
  onClick,
  onKeyDown,
  ignoreKeyPress = false,
  className,
  innerRef,
  children,
  ...rest
}: ClickableProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(e);
    if (!ignoreKeyPress && !e.repeat && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      e.currentTarget.click();
    }
  };
  return (
    <Tag
      ref={innerRef}
      role={role}
      tabIndex={tabIndex}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className={cx("mana-clickable", className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function ClickableContainer({
  tag: Tag = "div",
  className,
  onClick,
  children,
  ...rest
}: React.HTMLAttributes<HTMLElement> & { tag?: React.ElementType }) {
  return (
    <Tag className={cx("mana-clickable-container", className)} {...rest}>
      <Clickable
        className="mana-clickable-focus-target"
        onClick={(e) => {
          e.stopPropagation();
          onClick?.(e as React.MouseEvent<HTMLElement>);
        }}
      />
      {children}
    </Tag>
  );
}

/* ===== Dialog Root (113325.js) ===== */
export interface DialogProps extends React.HTMLAttributes<HTMLDivElement> {
  modal?: boolean;
  role?: "dialog" | "alertdialog";
  returnRef?: React.RefObject<HTMLElement | null>;
  setDialogRef?: (el: HTMLDivElement | null) => void;
}

export function Dialog({
  modal = true,
  role = "dialog",
  returnRef,
  setDialogRef,
  children,
  ...rest
}: DialogProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const announcerId = useId();
  useFocusLock(dialogRef, { returnRef, disable: !modal });

  useEffect(() => {
    if (!modal || !dialogRef.current) return;
    const el = dialogRef.current;
    Announcer.moveTo(announcerId, el);
    return () => Announcer.remove(announcerId);
  }, [announcerId, modal]);

  return (
    <div
      ref={(node) => {
        dialogRef.current = node;
        setDialogRef?.(node);
      }}
      data-dialog={modal ? "modal" : "non-modal"}
      role={role}
      aria-modal={modal ? true : undefined}
      tabIndex={modal ? -1 : undefined}
      {...rest}
    >
      <HeadingLevelProvider forceLevel={1}>
        <FocusRingScope containerRef={dialogRef}>{children}</FocusRingScope>
      </HeadingLevelProvider>
    </div>
  );
}

/* ===== FloatingLayer (508382.js + 561392.js + 641668.js) ===== */
export interface FloatingLayerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  placement?: Placement;
  spacing?: number;
  autoFlip?: boolean;
  autoShift?: boolean;
  strategy?: "fixed" | "absolute";
  portal?: boolean;
  maxHeight?: number;
  matchReferenceWidth?: boolean;
  transition?: "none" | "dropdown" | "popover" | "tooltip";
  dismissOnEscapeKey?: boolean;
  dismissOnClickOutside?: boolean;
  className?: string;
  renderLayer: (info: { placement: Placement; update: () => void; hidden: boolean }) => React.ReactNode;
  children: (trigger: { ref: (el: HTMLElement | null) => void; props: Record<string, unknown> }) => React.ReactNode;
}

export function FloatingLayer({
  open,
  onOpenChange,
  placement = "bottom",
  spacing = 8,
  autoFlip = true,
  autoShift = true,
  strategy = "fixed",
  portal = true,
  maxHeight,
  matchReferenceWidth = false,
  transition = "none",
  dismissOnEscapeKey = true,
  dismissOnClickOutside = true,
  className,
  renderLayer,
  children,
}: FloatingLayerProps) {
  const refEl = useRef<HTMLElement | null>(null);
  const floatingEl = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(open);
  const [phase, setPhase] = useState<"initial" | "open" | "close">(open ? "open" : "initial");
  const [pos, setPos] = useState<{
    x: number;
    y: number;
    placement: Placement;
    hidden: boolean;
    ready: boolean;
    maxH?: number;
    refW?: number;
  }>({ x: 0, y: 0, placement, hidden: false, ready: false });

  const durationMs = transition === "dropdown" ? 100 : transition === "tooltip" ? 120 : transition === "popover" ? 160 : 0;

  useEffect(() => {
    if (open) {
      setMounted(true);
      setPhase("initial");
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setPhase("open"));
      });
      return () => cancelAnimationFrame(raf);
    } else if (mounted) {
      if (durationMs === 0) {
        setMounted(false);
        setPhase("initial");
        return;
      }
      setPhase("close");
      const timer = setTimeout(() => {
        setMounted(false);
        setPhase("initial");
      }, durationMs);
      return () => clearTimeout(timer);
    }
  }, [open, durationMs]);

  const update = () => {
    if (!refEl.current || !floatingEl.current) return;
    if (matchReferenceWidth) {
      const w = refEl.current.getBoundingClientRect().width;
      if (w > 0) {
        floatingEl.current.style.minWidth = `${w}px`;
        floatingEl.current.style.width = `${w}px`;
      }
    }
    void computeFloatingPosition(refEl.current, floatingEl.current, {
      placement,
      strategy,
      spacing,
      autoFlip,
      autoShift,
      maxHeight,
      matchReferenceWidth,
    }).then((res) => {
      setPos({
        x: res.x,
        y: res.y,
        placement: res.placement,
        hidden: res.referenceHidden,
        ready: true,
        maxH: res.availableHeight,
        refW: res.referenceWidth,
      });
    });
  };

  useLayoutEffect(() => {
    if (!mounted || !refEl.current || !floatingEl.current) return;
    update();
    return floatingAutoUpdate(refEl.current, floatingEl.current, update);
  }, [mounted, placement, spacing, strategy, autoFlip, autoShift, maxHeight, matchReferenceWidth]);

  useEffect(() => {
    if (!open || !dismissOnEscapeKey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, dismissOnEscapeKey, onOpenChange]);

  useEffect(() => {
    if (!open || !dismissOnClickOutside) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (refEl.current?.contains(target)) return;
      if (floatingEl.current?.contains(target)) return;
      onOpenChange(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open, dismissOnClickOutside, onOpenChange]);

  const baseSide = pos.placement.split("-")[0];
  let transitionStyle: React.CSSProperties | undefined;
  if (transition === "dropdown") {
    const isVisible = phase === "open";
    transitionStyle = {
      transformOrigin: baseSide === "top" ? "bottom center" : "top center",
      opacity: isVisible ? 1 : 0,
      transform: isVisible ? "scaleY(1)" : "scaleY(0.96)",
      transition: "opacity 100ms ease-out, transform 100ms ease-out",
    };
  } else if (transition === "popover") {
    const isVisible = phase === "open";
    transitionStyle = {
      transformOrigin:
        baseSide === "top"
          ? "50% 100%"
          : baseSide === "bottom"
            ? "50% 0%"
            : baseSide === "left"
              ? "100% 50%"
              : "0% 50%",
      opacity: isVisible ? 1 : 0,
      transform: isVisible ? "scale(1)" : "scale(0.95)",
      transition: "opacity 160ms ease-out, transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1)",
    };
  } else if (transition === "tooltip") {
    const isVisible = phase === "open";
    transitionStyle = {
      transformOrigin:
        baseSide === "top"
          ? "50% 100%"
          : baseSide === "bottom"
            ? "50% 0%"
            : baseSide === "left"
              ? "100% 50%"
              : "0% 50%",
      opacity: isVisible ? 1 : 0,
      transform: isVisible ? "scale(1)" : "scale(0.95)",
      transition: "opacity 120ms ease-out, transform 120ms ease-out",
    };
  }

  const layerNode = mounted ? (
    <div
      ref={floatingEl}
      data-popover-layer="true"
      data-placement={pos.placement}
      className={cx("mana-floating-layer", className)}
      style={{
        position: strategy,
        top: pos.y,
        left: pos.x,
        visibility: pos.hidden || !pos.ready ? "hidden" : "visible",
        ...(matchReferenceWidth && pos.refW ? { minWidth: `${pos.refW}px`, width: `${pos.refW}px` } : {}),
        ...(pos.maxH != null ? { ["--custom-floating-layer-max-height" as string]: `${pos.maxH}px` } : {}),
      }}
    >
      {transition !== "none" ? (
        <div style={{ width: "100%", ...transitionStyle }}>
          {renderLayer({ placement: pos.placement, update, hidden: pos.hidden })}
        </div>
      ) : (
        renderLayer({ placement: pos.placement, update, hidden: pos.hidden })
      )}
    </div>
  ) : null;

  return (
    <>
      {children({
        ref: (el) => {
          refEl.current = el;
        },
        props: {
          "aria-expanded": open,
        },
      })}
      {layerNode && (portal && typeof document !== "undefined" ? createPortal(layerNode, document.body) : layerNode)}
    </>
  );
}

/* ===== Popout (453903.js) ===== */
export interface PopoutProps {
  shouldShow?: boolean;
  onRequestOpen?: () => void;
  onRequestClose?: () => void;
  position?: "top" | "bottom" | "left" | "right";
  spacing?: number;
  renderPopout: (props: { closePopout: () => void }) => React.ReactNode;
  children: (
    triggerProps: { onClick: () => void; "aria-expanded": boolean },
    state: { isShown: boolean },
  ) => React.ReactNode;
}

export function Popout({
  shouldShow,
  onRequestOpen,
  onRequestClose,
  position = "bottom",
  spacing = 8,
  renderPopout,
  children,
}: PopoutProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = shouldShow ?? internalOpen;

  const setOpen = (next: boolean) => {
    if (shouldShow === undefined) setInternalOpen(next);
    if (next) onRequestOpen?.();
    else onRequestClose?.();
  };

  return (
    <FloatingLayer
      open={isOpen}
      onOpenChange={setOpen}
      placement={position}
      spacing={spacing}
      renderLayer={() => renderPopout({ closePopout: () => setOpen(false) })}
    >
      {({ ref }) => (
        <span ref={ref} style={{ display: "inline-flex" }}>
          {children(
            {
              onClick: () => setOpen(!isOpen),
              "aria-expanded": isOpen,
            },
            { isShown: isOpen },
          )}
        </span>
      )}
    </FloatingLayer>
  );
}

/* ===== Stack (331322.js) ===== */
export type StackPadding =
  | SpaceToken
  | { top?: SpaceToken; right?: SpaceToken; bottom?: SpaceToken; left?: SpaceToken };

export interface StackProps extends React.HTMLAttributes<HTMLElement> {
  as?: React.ElementType;
  gap?: SpaceToken;
  direction?: "vertical" | "horizontal" | "horizontal-reversed" | "vertical-reversed";
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  justify?: "start" | "center" | "end" | "space-between" | "space-around";
  wrap?: boolean;
  padding?: StackPadding;
  fullWidth?: boolean;
  ref?: React.Ref<HTMLElement>;
}

export function Stack({
  as: Tag = "div",
  gap = 8,
  direction = "vertical",
  align = "stretch",
  justify = "start",
  wrap = false,
  padding = 0,
  fullWidth = true,
  className,
  style,
  children,
  ...rest
}: StackProps) {
  const padStyle: React.CSSProperties =
    typeof padding === "object" && padding != null
      ? {
          ...(padding.top != null ? { paddingTop: `var(--space-${padding.top})` } : {}),
          ...(padding.right != null ? { paddingRight: `var(--space-${padding.right})` } : {}),
          ...(padding.bottom != null ? { paddingBottom: `var(--space-${padding.bottom})` } : {}),
          ...(padding.left != null ? { paddingLeft: `var(--space-${padding.left})` } : {}),
        }
      : { padding: `var(--space-${padding})` };

  return (
    <Tag
      data-align={align}
      data-justify={justify}
      data-direction={direction}
      data-wrap={wrap}
      data-full-width={fullWidth}
      className={cx("mana-stack", className)}
      style={{
        gap: `var(--space-${gap})`,
        ...padStyle,
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* ===== Badge (805251.js) ===== */
export type BadgeType = "new" | "beta" | "early_access" | "free_trial" | { text: string };
export type BadgeVariant =
  | "secondary"
  | "primary"
  | "expressive"
  | "warning"
  | "critical"
  | "success"
  | "notification"
  | "premium"
  | "inverted"
  | "rarity-common"
  | "rarity-rare"
  | "rarity-epic"
  | "rarity-mythic";

export interface BadgeProps {
  type: BadgeType;
  variant?: BadgeVariant;
  icon?: React.ComponentType<{ size?: any; color?: string }>;
  className?: string;
}

export function Badge({ type, variant = "secondary", icon: Icon, className }: BadgeProps) {
  const { i18n } = useManaContext();
  let label: string;
  if (typeof type === "string") {
    switch (type) {
      case "new":
        label = i18n.NEW;
        break;
      case "beta":
        label = i18n.BETA;
        break;
      case "early_access":
        label = i18n.EARLY_ACCESS;
        break;
      case "free_trial":
        label = i18n.BILLING_TRIAL_FREE_TRIAL_TEXT;
        break;
      default:
        label = type;
    }
  } else {
    label = type.text;
  }

  return (
    <Text
      tag="span"
      variant="body-xs/semibold"
      className={cx("mana-badge", `mana-badge--${variant}`, className)}
      data-variant={variant}
    >
      {Icon && <Icon size="xxs" color="currentColor" />}
      <span className="mana-badge-label">{label}</span>
    </Text>
  );
}

/* ===== Chip (237528.js) ===== */
export type ChipVariant =
  | "blurpleLight"
  | "blurpleDark"
  | "greenLight"
  | "greenDark"
  | "orangeLight"
  | "yellowLight"
  | "redLight"
  | "redDark"
  | "grayLight"
  | "grayMedium"
  | "grayDark";

export interface ChipProps {
  text: string;
  variant?: ChipVariant;
  icon?: React.ComponentType<{ color?: string; size?: string; "aria-hidden"?: boolean }>;
  iconColor?: string;
  className?: string;
}

export function Chip({
  text,
  variant = "grayLight",
  icon: Icon,
  iconColor = "currentColor",
  className,
}: ChipProps) {
  return (
    <Text
      tag="span"
      variant="body-xs/semibold"
      className={cx("mana-chip", `mana-chip--${kebabCase(variant)}`, className)}
      data-variant={variant}
    >
      {Icon && <Icon color={iconColor} size="xxs" aria-hidden={true} />}
      {text}
    </Text>
  );
}

/* ===== IndicatorDot (329921.js) ===== */
export interface IndicatorDotProps {
  variant?: "primary" | "notification" | "neutral" | "active";
  size?: "xs" | "sm" | "md" | "lg";
  cutout?: "base-lower";
  className?: string;
  "aria-label"?: string;
}

export function IndicatorDot({
  variant = "primary",
  size = "md",
  cutout,
  className,
  "aria-label": ariaLabel,
}: IndicatorDotProps) {
  return (
    <span
      className={cx(
        "mana-indicator-dot",
        `mana-indicator-dot--${variant}`,
        `mana-indicator-dot--${size}`,
        cutout && `mana-indicator-dot--cutout-${cutout}`,
        className,
      )}
      role={ariaLabel != null ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel == null ? true : undefined}
    />
  );
}

/* ===== Gradient (315629.js) ===== */
export type GradientPreset = "purple" | "blue" | "green" | "pink" | "nitro-pink" | "nitro-green";
export type GradientColor = GradientPreset | { start: { css: string }; end: { css: string } };

export interface GradientProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "color"> {
  color?: GradientColor;
  offsetBottom?: number;
}

export function Gradient({
  color = "purple",
  offsetBottom = 0,
  className,
  style,
  children,
  ...rest
}: GradientProps) {
  const isPreset = typeof color === "string";
  return (
    <div
      className={cx("mana-gradient", isPreset && `mana-gradient--${color}`, className)}
      style={{
        ["--custom-gradient-offset-bottom" as string]: `${100 * offsetBottom}%`,
        ...(!isPreset
          ? {
              ["--custom-gradient-color-start" as string]: color.start.css,
              ["--custom-gradient-color-end" as string]: color.end.css,
            }
          : {}),
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

/* ===== Graphic (566345.js) ===== */
export type GraphicAspectRatio = "21/9" | "16/9" | "6/4" | "2/1" | "1/1";
export type GraphicProps = { aspectRatio?: GraphicAspectRatio; className?: string } & (
  | { type: "image"; src: string }
  | { type: "video"; src: string; fallbackImageSrc?: string; loop?: boolean }
  | { type: "dynamic"; component: string; props?: Record<string, unknown> }
);

export function Graphic(props: GraphicProps) {
  const { aspectRatio = "16/9", className } = props;
  const a11y = useAccessibilityPreferences();
  const mana = useManaContext();
  const ratioSlug = aspectRatio.replace("/", "-");

  if (props.type === "dynamic") {
    const Comp = mana.dynamicGraphicComponents?.[props.component];
    if (!Comp) return null;
    return (
      <div className={cx("mana-graphic", `mana-graphic--${ratioSlug}`, className)}>
        <Comp {...props.props} />
      </div>
    );
  }

  return (
    <div className={cx("mana-graphic", `mana-graphic--${ratioSlug}`, className)}>
      {props.type === "image" ? (
        <img className="mana-graphic-image" src={props.src} alt="" draggable={false} />
      ) : a11y.reducedMotion.enabled && props.fallbackImageSrc ? (
        <img className="mana-graphic-image" src={props.fallbackImageSrc} alt="" draggable={false} />
      ) : (
        <video
          className="mana-graphic-video"
          src={props.src}
          muted
          playsInline
          loop={props.loop}
          autoPlay={!a11y.reducedMotion.enabled}
        />
      )}
    </div>
  );
}

/* ===== Field & FieldContext & FieldSet & InputField (452027.js, 270003.js, 862301.js) ===== */
export interface FieldContextValue {
  labelId?: string;
  controlId: string;
  describedById?: string;
  errorMessageId?: string;
  helperTextId?: string;
  descriptionId?: string;
  disabled?: boolean;
  required?: boolean;
  hasError?: boolean;
}

export const FieldContext = createContext<FieldContextValue | null>(null);

export interface FieldProps {
  id?: string;
  label?: string;
  hideLabel?: boolean;
  required?: boolean;
  disabled?: boolean;
  description?: React.ReactNode;
  helperText?: React.ReactNode;
  errorMessage?: React.ReactNode;
  successMessage?: React.ReactNode;
  role?: "group" | "radiogroup" | string;
  layout?: "vertical" | "horizontal" | "horizontal-responsive";
  layoutConfig?: { horizontalControlColumnWidth?: string };
  badge?: BadgeType;
  icon?: React.ComponentType<{ size?: string; "aria-hidden"?: boolean }> | null;
  interactiveLabel?: boolean;
  auxiliaryContentPosition?: "under-control" | "under-label";
  trailingAuxiliaryContent?: React.ReactNode;
  className?: string;
  children: React.ReactNode | ((ctx: FieldContextValue) => React.ReactNode);
}

export function splitFieldProps<T extends Partial<FieldProps>>(allProps: T) {
  const {
    label,
    hideLabel,
    badge,
    icon,
    required,
    disabled,
    description,
    helperText,
    id,
    errorMessage,
    successMessage,
    layout,
    layoutConfig,
    ...rest
  } = allProps;
  return {
    fieldProps: {
      label,
      hideLabel,
      badge,
      icon,
      required,
      disabled,
      description,
      helperText,
      id,
      errorMessage,
      successMessage,
      layout,
      layoutConfig,
    },
    props: rest,
  };
}

export function Field({
  id,
  label,
  hideLabel = false,
  required,
  disabled,
  description,
  helperText,
  errorMessage,
  successMessage,
  role,
  layout = "vertical",
  layoutConfig,
  badge,
  icon: Icon,
  interactiveLabel = false,
  auxiliaryContentPosition = "under-control",
  trailingAuxiliaryContent,
  className,
  children,
}: FieldProps) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const labelId = label ? `${controlId}-label` : undefined;
  const descriptionId = description ? `${controlId}-desc` : undefined;
  const errorMessageId = errorMessage ? `${controlId}-err` : undefined;
  const helperTextId = !errorMessage && !successMessage && helperText ? `${controlId}-help` : undefined;
  const describedByIds = [descriptionId, errorMessageId, helperTextId].filter(Boolean).join(" ") || undefined;

  const isFieldset = role === "group" || role === "radiogroup";
  const Root: React.ElementType = isFieldset ? "fieldset" : "div";

  const ctx = useMemo<FieldContextValue>(
    () => ({
      labelId,
      controlId,
      describedById: describedByIds,
      errorMessageId,
      helperTextId,
      descriptionId,
      disabled,
      required,
      hasError: Boolean(errorMessage),
    }),
    [labelId, controlId, describedByIds, errorMessageId, helperTextId, descriptionId, disabled, required, errorMessage],
  );

  const labelEl = label ? (
    <Text
      aria-hidden={isFieldset ? true : undefined}
      data-interactive={interactiveLabel ? "true" : undefined}
      id={isFieldset ? undefined : labelId}
      tag={isFieldset ? "span" : "label"}
      variant="body-md/medium"
      color="text-strong"
      htmlFor={isFieldset ? undefined : controlId}
      className="mana-field-label"
    >
      {Icon && <Icon size="xs" aria-hidden={true} />}
      {label}
      {required && (
        <Text tag="span" aria-hidden={true} variant="body-md/normal" color="text-feedback-critical">
          *
        </Text>
      )}
      {badge && <Badge type={badge} variant="primary" />}
    </Text>
  ) : null;

  const auxiliaryEl =
    errorMessage || successMessage || helperText || trailingAuxiliaryContent ? (
      <div className="mana-field-auxiliary">
        {errorMessage ? (
          <Text
            id={errorMessageId}
            role="alert"
            variant="body-xs/normal"
            color="text-feedback-critical"
            className="mana-field-status mana-field-status--error"
          >
            {errorMessage}
          </Text>
        ) : successMessage ? (
          <Text
            variant="body-xs/normal"
            color="text-feedback-positive"
            className="mana-field-status mana-field-status--success"
          >
            {successMessage}
          </Text>
        ) : helperText ? (
          <Text
            id={helperTextId}
            variant="body-xs/normal"
            color="text-subtle"
            className="mana-field-status mana-field-status--helper"
          >
            {helperText}
          </Text>
        ) : (
          <span />
        )}
        {trailingAuxiliaryContent}
      </div>
    ) : null;

  return (
    <FieldContext.Provider value={ctx}>
      <Root
        role={role}
        className={cx("mana-field-container", className)}
        data-layout={layout}
        data-has-description={description ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
        aria-describedby={isFieldset ? describedByIds : undefined}
        aria-required={isFieldset && required ? true : undefined}
        disabled={isFieldset ? disabled : undefined}
        style={
          layoutConfig?.horizontalControlColumnWidth
            ? ({
                ["--custom-field-horizontal-control-width" as string]:
                  layoutConfig.horizontalControlColumnWidth,
              } as React.CSSProperties)
            : undefined
        }
      >
        {isFieldset && label && (
          <legend id={labelId}>
            <HiddenVisually>{label}</HiddenVisually>
          </legend>
        )}
        {label && hideLabel && <HiddenVisually>{labelEl}</HiddenVisually>}
        {((label && !hideLabel) || description) && (
          <div className="mana-field-label-container">
            {!hideLabel && labelEl}
            {description && (
              <Text variant="body-sm/normal" color="text-subtle" id={descriptionId}>
                {description}
              </Text>
            )}
            {auxiliaryContentPosition === "under-label" && auxiliaryEl}
          </div>
        )}
        <div className="mana-field-control">
          {typeof children === "function" ? children(ctx) : children}
          {auxiliaryContentPosition === "under-control" && auxiliaryEl}
        </div>
      </Root>
    </FieldContext.Provider>
  );
}

export interface FieldSetProps extends React.FieldsetHTMLAttributes<HTMLFieldSetElement> {
  label?: string;
  description?: string;
  badge?: BadgeType;
  spacing?: SpaceToken;
}

export function FieldSet({
  label,
  description,
  badge,
  spacing = 24,
  className,
  children,
  ...rest
}: FieldSetProps) {
  const descId = useId();
  return (
    <fieldset
      className={cx("mana-fieldset", className)}
      aria-describedby={description ? descId : undefined}
      {...rest}
    >
      {label != null && (
        <Text tag="legend" variant="body-lg/medium" color="text-strong" className="mana-fieldset-legend">
          {label}
          {badge != null && <Badge type={badge} variant="primary" />}
        </Text>
      )}
      {description != null && (
        <Text id={descId} variant="body-sm/normal" color="text-default" className="mana-fieldset-description">
          {description}
        </Text>
      )}
      <Stack direction="vertical" gap={spacing}>
        {children}
      </Stack>
    </fieldset>
  );
}

export interface InputFieldProps extends React.HTMLAttributes<HTMLElement> {
  as?: React.ElementType;
  readOnly?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  validation?: { hasError?: boolean };
  containerClassName?: string;
}

export function InputField({
  as: Tag = "div",
  readOnly,
  disabled,
  fullWidth = false,
  validation,
  className,
  containerClassName,
  children,
  ...rest
}: InputFieldProps) {
  return (
    <Tag
      className={cx("mana-input-field-container", containerClassName)}
      data-full-width={fullWidth ? "true" : undefined}
      {...rest}
    >
      <div
        className={cx("mana-input-field-wrapper", className)}
        data-error={validation?.hasError ? "true" : undefined}
        data-read-only={readOnly ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
      >
        {children}
      </div>
    </Tag>
  );
}
