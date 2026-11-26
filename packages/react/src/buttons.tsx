import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { type SpaceToken, type TextVariant } from "@mana/tokens";
import { Announcer, cx } from "@mana/core";
import { useAccessibilityPreferences, useManaContext } from "./context";
import { EXPRESSIVE_BUTTON_RIV_BASE64 } from "./expressiveGlow.riv";
import { Stack, Text } from "./primitives";
import { XSmallIcon } from "./icons";
import { Spinner } from "./extras";

/* ===== ButtonGroupContext ===== */
export interface ButtonGroupContextValue {
  size?: "xs" | "sm" | "md";
  fullWidth?: boolean;
}

export const ButtonGroupContext = createContext<ButtonGroupContextValue>({});

/* ===== Button (Barrel + data-mana-component="button" — 657718.js) ===== */
export type ButtonVariant =
  | "primary"
  | "secondary"
  | "critical-primary"
  | "critical-secondary"
  | "active"
  | "overlay-primary"
  | "overlay-secondary"
  | "expressive"
  | "icon-only"
  | "color-mix"
  | "input-accessory"
  | "togglebutton";

export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  variant?: ButtonVariant;
  size?: "xs" | "sm" | "md";
  text?: React.ReactNode;
  children?: React.ReactNode;
  icon?: React.ComponentType<{ size?: any; color?: string; "aria-hidden"?: boolean }> | React.ReactNode;
  iconPosition?: "start" | "end";
  fullWidth?: boolean;
  loading?: boolean;
  loadingStartedLabel?: string;
  loadingFinishedLabel?: string;
  rounded?: boolean;
  minWidth?: number | string;
  buttonRef?: React.Ref<HTMLButtonElement>;
}

/* ----- Expressive glow: Canary renders this with a Rive file (artboards BaseGlowRemapped / Hover{Dark,Light}mode),
   see sources/discrapper-canary/chunks/657718.js + 470170.js ----- */
type RiveModule = typeof import("@rive-app/canvas-single");
let riveModule: Promise<RiveModule> | null = null;
const loadRive = () => (riveModule ??= import("@rive-app/canvas-single"));

function decodeRiv(b64: string): ArrayBuffer {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

interface RiveLayerHandle {
  play: () => void;
  pause: () => void;
}

const RiveLayer = React.forwardRef<
  RiveLayerHandle,
  { artboard: string; stateMachine: string; className: string; startPaused?: boolean }
>(function RiveLayer({ artboard, stateMachine, className, startPaused }, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const riveRef = useRef<InstanceType<RiveModule["Rive"]> | null>(null);
  const pausedByUs = useRef(!!startPaused);

  React.useImperativeHandle(ref, () => ({
    play: () => {
      pausedByUs.current = false;
      riveRef.current?.play();
    },
    pause: () => {
      pausedByUs.current = true;
      riveRef.current?.pause();
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let ro: ResizeObserver | undefined;
    loadRive()
      .then(({ Rive, Layout, Fit }) => {
        if (cancelled) return;
        Rive.suppressDeprecationWarnings = ["state-machines-param"]; // Canary's runtime still uses `stateMachines`
        const rive = new Rive({
          canvas,
          buffer: decodeRiv(EXPRESSIVE_BUTTON_RIV_BASE64),
          artboard,
          stateMachines: stateMachine,
          autoplay: true,
          autoBind: artboard.startsWith("Hover"), // only the hover artboards have a view model (posx/posy)
          layout: new Layout({ fit: Fit.Layout }),
          onLoad: () => {
            rive.resizeDrawingSurfaceToCanvas();
            if (pausedByUs.current) rive.pause();
          },
        });
        riveRef.current = rive;
        ro = new ResizeObserver(() => rive.resizeDrawingSurfaceToCanvas());
        ro.observe(canvas);
      })
      .catch(() => {
        /* Rive/WASM unavailable (e.g. jsdom): the plain fill still renders. */
      });
    return () => {
      cancelled = true;
      ro?.disconnect();
      riveRef.current?.cleanup();
      riveRef.current = null;
    };
  }, [artboard, stateMachine]);

  return <canvas ref={canvasRef} className={className} aria-hidden={true} />;
});

function ExpressiveGlow({
  disabled,
  buttonRef,
}: {
  disabled?: boolean;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const { theme } = useManaContext();
  const reduced = useAccessibilityPreferences().reducedMotion.enabled;
  const bg = useRef<RiveLayerHandle>(null);
  const light = theme === "light";

  // Reduced motion: the glow only animates while the pointer is over the button.
  useEffect(() => {
    const el = buttonRef.current;
    if (disabled || !reduced || !el) return;
    const on = () => bg.current?.play();
    const off = () => bg.current?.pause();
    el.addEventListener("mouseenter", on, true);
    el.addEventListener("mouseleave", off, true);
    return () => {
      el.removeEventListener("mouseenter", on, true);
      el.removeEventListener("mouseleave", off, true);
    };
  }, [disabled, reduced, buttonRef]);

  return (
    <>
      {!disabled && (
        <RiveLayer
          ref={bg}
          artboard="BaseGlowRemapped"
          stateMachine="State Machine 1"
          className="mana-button-rive mana-button-expressive-background"
          startPaused={reduced}
        />
      )}
      {!disabled && !reduced && (
        <RiveLayer
          artboard={light ? "HoverLightmode" : "HoverDarkmode"}
          stateMachine="Main State Machine"
          className="mana-button-rive mana-button-expressive-hover"
        />
      )}
      <div className="mana-button-rive mana-button-expressive-fill" aria-hidden={true} />
    </>
  );
}

export function Button({
  variant = "primary",
  size,
  text,
  children,
  icon,
  iconPosition = "start",
  fullWidth,
  loading = false,
  loadingStartedLabel,
  loadingFinishedLabel,
  rounded = false,
  minWidth,
  disabled = false,
  type = "button",
  className,
  style,
  buttonRef,
  onClick,
  ...rest
}: ButtonProps) {
  const groupCtx = useContext(ButtonGroupContext);
  const { i18n } = useManaContext();
  const effectiveSize = size ?? groupCtx.size ?? "md";
  const effectiveFullWidth = fullWidth ?? groupCtx.fullWidth ?? false;
  const prevLoading = useRef(loading);
  const innerRef = useRef<HTMLButtonElement | null>(null);
  const setRefs = (el: HTMLButtonElement | null) => {
    innerRef.current = el;
    if (typeof buttonRef === "function") buttonRef(el);
    else if (buttonRef) (buttonRef as React.MutableRefObject<HTMLButtonElement | null>).current = el;
  };

  useEffect(() => {
    if (loading && !prevLoading.current) {
      Announcer.announce(loadingStartedLabel ?? i18n.BUTTON_LOADING_STARTED_LABEL, "polite");
    } else if (!loading && prevLoading.current) {
      Announcer.announce(loadingFinishedLabel ?? i18n.BUTTON_LOADING_FINISHED_LABEL, "polite");
    }
    prevLoading.current = loading;
  }, [loading, loadingStartedLabel, loadingFinishedLabel, i18n]);

  const renderIcon = () => {
    if (!icon) return null;
    if (typeof icon === "function") {
      const IconComp = icon as React.ComponentType<{ size?: string; color?: string; "aria-hidden"?: boolean }>;
      return <IconComp size={effectiveSize === "xs" ? "xxs" : "xs"} color="currentColor" aria-hidden={true} />;
    }
    return <span aria-hidden={true}>{icon}</span>;
  };

  const labelContent = text ?? children;
  const hasText = labelContent != null && labelContent !== "";
  const textVariant: TextVariant = effectiveSize === "xs" ? "body-xs/medium" : "body-sm/medium";

  const expressive = variant === "expressive";
  const el = (
    <button
      ref={setRefs}
      type={type}
      data-mana-component="button"
      data-variant={variant}
      data-size={effectiveSize}
      data-has-text={hasText ? "true" : undefined}
      data-full-width={effectiveFullWidth ? "true" : undefined}
      data-rounded={rounded ? "true" : undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={className}
      style={{
        ...(minWidth != null
          ? { ["--__button-min-width" as string]: typeof minWidth === "number" ? `${minWidth}px` : minWidth }
          : {}),
        ...style,
      }}
      onClick={(e) => {
        if (!loading && !disabled) onClick?.(e);
      }}
      {...rest}
    >
      {expressive && <ExpressiveGlow disabled={disabled} buttonRef={innerRef} />}
      <span className="mana-button-children-wrapper">
        <span className="mana-button-children">
          {iconPosition === "start" && renderIcon()}
          {hasText && (
            <Text tag="span" variant={textVariant} color="currentColor">
              {labelContent}
            </Text>
          )}
          {iconPosition === "end" && renderIcon()}
        </span>
        {loading && (
          <span className="mana-button-spinner-wrapper" aria-hidden={true}>
            <Spinner type="pulsingEllipsis" aria-hidden={true} />
          </span>
        )}
      </span>
    </button>
  );
  return expressive ? (
    <div
      className="mana-button-expressive-wrapper"
      data-full-width={effectiveFullWidth && hasText ? "true" : undefined}
    >
      {el}
    </div>
  ) : (
    el
  );
}

/* ===== ButtonGroup (Barrel — 825484.js) ===== */
export interface ButtonGroupProps {
  size?: "xs" | "sm" | "md";
  direction?: "horizontal" | "vertical";
  justify?: "start" | "center" | "end" | "space-between" | "space-around";
  align?: "start" | "center" | "end" | "stretch";
  padding?: SpaceToken;
  wrap?: boolean;
  fullWidth?: boolean;
  fullWidthContainer?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function ButtonGroup({
  size = "md",
  direction = "horizontal",
  justify = "start",
  align = "center",
  padding = 0,
  wrap = true,
  fullWidth = false,
  fullWidthContainer = false,
  className,
  children,
}: ButtonGroupProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [forceVertical, setForceVertical] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || direction !== "horizontal" || !wrap) return;
    const check = () => {
      const labels = el.querySelectorAll('[data-mana-component="button"] [data-text-variant]');
      let wrapped = false;
      labels.forEach((node) => {
        if (node.getClientRects && node.getClientRects().length > 1) wrapped = true;
      });
      setForceVertical(wrapped);
    };
    const obs = new MutationObserver(check);
    obs.observe(el, { childList: true, subtree: true, characterData: true });
    return () => obs.disconnect();
  }, [direction, wrap]);

  return (
    <ButtonGroupContext.Provider value={{ size, fullWidth }}>
      <Stack
        ref={containerRef}
        data-mana-component="button-group"
        data-full-width={fullWidth ? "true" : undefined}
        direction={forceVertical ? "vertical" : direction}
        gap={8}
        justify={justify}
        align={align}
        padding={padding}
        wrap={fullWidth ? false : wrap}
        fullWidth={fullWidthContainer || fullWidth}
        className={cx("mana-button-group", className)}
      >
        {children}
      </Stack>
    </ButtonGroupContext.Provider>
  );
}

/* ===== TextButton (data-mana-component="text-button" — 123292.js) ===== */
export interface TextButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  text: React.ReactNode;
  variant?: "primary" | "secondary" | "always-white" | "critical";
  textVariant?: TextVariant;
  lineClamp?: number;
  buttonRef?: React.Ref<HTMLButtonElement>;
}

export function TextButton({
  text,
  variant = "primary",
  textVariant = "body-md/medium",
  lineClamp = 1,
  type = "button",
  className,
  buttonRef,
  ...rest
}: TextButtonProps) {
  return (
    <button
      ref={buttonRef}
      type={type}
      data-mana-component="text-button"
      data-variant={variant}
      className={className}
      {...rest}
    >
      <Text tag="span" variant={textVariant} color="currentColor" lineClamp={lineClamp}>
        {text}
      </Text>
    </button>
  );
}

/* ===== ToggleButton (data-mana-component="toggle-button" — 2020.js) ===== */
export interface ToggleButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  pressed: boolean;
  text: React.ReactNode;
  size?: "sm" | "md";
  icon?: ButtonProps["icon"];
}

export function ToggleButton({
  pressed,
  text,
  size = "md",
  icon,
  type = "button",
  className,
  ...rest
}: ToggleButtonProps) {
  return (
    <button
      type={type}
      data-mana-component="toggle-button"
      data-size={size}
      aria-pressed={pressed}
      className={className}
      {...rest}
    >
      <span className="mana-button-children-wrapper">
        <span className="mana-button-children">
          {icon && typeof icon === "function"
            ? React.createElement(icon as React.ComponentType<{ size?: string; "aria-hidden"?: boolean }>, {
                size: "xs",
                "aria-hidden": true,
              })
            : icon}
          <Text tag="span" variant="body-sm/medium" color="currentColor">
            {text}
          </Text>
        </span>
      </span>
    </button>
  );
}

/* ===== ToggleIconButton (data-mana-component="toggle-icon-button" — 876798.js) ===== */
export interface ToggleIconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "critical" | "icon-only";
  size?: "sm" | "md";
  icon: React.ReactNode;
  selectedIcon?: React.ReactNode;
  pressed: boolean;
  "aria-label": string;
  buttonRef?: React.Ref<HTMLButtonElement>;
}

export function ToggleIconButton({
  variant = "default",
  size = "md",
  icon,
  selectedIcon,
  pressed,
  type = "button",
  className,
  buttonRef,
  ...rest
}: ToggleIconButtonProps) {
  return (
    <button
      ref={buttonRef}
      type={type}
      data-mana-component="toggle-icon-button"
      data-variant={variant}
      data-size={size}
      aria-pressed={pressed}
      className={className}
      {...rest}
    >
      <span aria-hidden={true}>{pressed && selectedIcon ? selectedIcon : icon}</span>
    </button>
  );
}

/* ===== IconButton & CloseButton ===== */
export interface IconButtonProps extends Omit<ButtonProps, "text" | "children"> {
  "aria-label": string;
  icon: React.ReactNode;
}

export function IconButton({ variant = "icon-only", size = "sm", ...rest }: IconButtonProps) {
  return <Button variant={variant} size={size} {...rest} />;
}

export interface CloseButtonProps extends Omit<ButtonProps, "text" | "children" | "icon"> {
  "aria-label"?: string;
}

export function CloseButton({ "aria-label": ariaLabel, ...rest }: CloseButtonProps) {
  const { i18n } = useManaContext();
  return (
    <Button
      variant="icon-only"
      size="sm"
      aria-label={ariaLabel ?? i18n.CLOSE_BUTTON_LABEL}
      icon={<XSmallIcon size="sm" />}
      {...rest}
    />
  );
}

/* ===== Toolbar, ToolbarGroup, ToolbarSeparator (2020.js) ===== */
export interface ToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

export function Toolbar({ className, onKeyDown, children, ...rest }: ToolbarProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") return;
    const focusables = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled), [tabindex='0']"),
    );
    if (focusables.length === 0) return;
    const idx = focusables.indexOf(document.activeElement as HTMLElement);
    if (idx === -1) return;
    e.preventDefault();
    if (e.key === "Home") focusables[0].focus();
    else if (e.key === "End") focusables[focusables.length - 1].focus();
    else {
      const next = (idx + (e.key === "ArrowRight" ? 1 : -1) + focusables.length) % focusables.length;
      focusables[next].focus();
    }
  };

  return (
    <div
      role="toolbar"
      data-mana-component="toolbar"
      className={className}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {children}
    </div>
  );
}

export function ToolbarGroup({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div role="group" data-mana-component="toolbar-group" className={className} {...rest}>
      {children}
    </div>
  );
}

export function ToolbarSeparator({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      data-mana-component="toolbar-separator"
      className={className}
      {...rest}
    />
  );
}
