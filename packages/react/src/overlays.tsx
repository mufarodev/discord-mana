import React, { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import {
  clearToasts,
  closeAllModals,
  closeModal,
  createToast,
  cx,
  dismissToast,
  openModal,
  popToast,
  showToast,
  subscribeToasts,
  type ModalTransitionStateValue,
  type Placement,
  type ToastItem,
  type ToastSurface,
} from "@mana/core";
import { useManaContext } from "./context";
import {
  Badge,
  Dialog,
  FloatingLayer,
  Gradient,
  Graphic,
  Heading,
  IndicatorDot,
  Stack,
  Text,
  type BadgeType,
  type GradientColor,
  type GraphicProps,
} from "./primitives";
import { Button, ButtonGroup, CloseButton, TextButton, type ButtonProps } from "./buttons";
import { Checkbox, type CheckboxProps } from "./inputs";
import { CircleCheckIcon, CircleErrorIcon, CircleInformationIcon, CircleXIcon } from "./icons";

export { showToast, popToast, dismissToast, createToast, clearToasts, openModal, closeModal, closeAllModals };

export interface BaseModalProps {
  open?: boolean;
  transitionState?: ModalTransitionStateValue;
  animationVariant?: "default" | "subtle";
  size?: "sm" | "md" | "lg" | "xl" | "xxl";
  paddingSize?: "sm" | "lg";
  dismissable?: boolean;
  role?: "dialog" | "alertdialog";
  onClose?: () => void;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  portal?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function BaseModal({
  open = true,
  animationVariant = "default",
  size = "md",
  paddingSize = "sm",
  dismissable = true,
  role = "dialog",
  onClose,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  portal = true,
  className,
  children,
}: BaseModalProps) {
  const [mounted, setMounted] = useState(open);
  const [phase, setPhase] = useState<"enter" | "exit">(open ? "enter" : "exit");

  useEffect(() => {
    if (open) {
      setMounted(true);
      setPhase("enter");
    } else if (mounted) {
      setPhase("exit");
      const timer = setTimeout(() => setMounted(false), 300);
      return () => clearTimeout(timer);
    }
  }, [open, mounted]);

  useEffect(() => {
    if (!open || !dismissable) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, dismissable, onClose]);

  if (!mounted) return null;

  const content = (
    <div
      className="mana-modal-backdrop"
      data-state={phase}
      onClick={(e) => {
        if (dismissable && e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className="mana-modal-outer"
        onClick={(e) => {
          if (dismissable && e.target === e.currentTarget) onClose?.();
        }}
      >
        <Dialog
          role={role}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          data-mana-component="modal"
          data-size={size}
          data-padding-size={paddingSize}
          data-animation-variant={animationVariant}
          data-state={phase}
          className={className}
        >
          {children}
        </Dialog>
      </div>
    </div>
  );

  return portal && typeof document !== "undefined" ? createPortal(content, document.body) : content;
}

export interface ModalAction extends Omit<ButtonProps, "children"> {
  text: React.ReactNode;
}

export interface ModalHeaderProps {
  title?: React.ReactNode;
  titleTextVariant?: "heading-lg/semibold" | "heading-xl/semibold";
  subtitle?: React.ReactNode;
  badge?: BadgeType;
  badgePosition?: "top" | "end";
  graphic?: GraphicProps;
  gradientColor?: GradientColor;
  alignCenter?: boolean;
  dismissable?: boolean;
  onClose?: () => void;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
}

function ModalHeader({
  title,
  titleTextVariant = "heading-lg/semibold",
  subtitle,
  badge,
  badgePosition = "top",
  graphic,
  gradientColor,
  alignCenter = false,
  dismissable = true,
  onClose,
  leading,
  trailing,
}: ModalHeaderProps) {
  const hasGradient = gradientColor != null;
  const closeBtn = dismissable && onClose ? <CloseButton onClick={onClose} /> : null;

  const titleNode = title ? (
    badge && badgePosition === "end" ? (
      <Stack direction="horizontal" gap={8} align="center">
        <Heading variant={titleTextVariant} color="text-strong" className="mana-modal-header-title">
          {title}
        </Heading>
        <Badge type={badge} variant="primary" />
      </Stack>
    ) : (
      <Heading variant={titleTextVariant} color="text-strong" className="mana-modal-header-title">
        {title}
      </Heading>
    )
  ) : null;

  const graphicNode = graphic ? (
    <div className="mana-modal-header-graphic">
      <div className="mana-modal-header-graphic-container">
        <Graphic {...graphic} />
      </div>
    </div>
  ) : null;

  const headerInner = (
    <header className={cx("mana-modal-section mana-modal-header", alignCenter && "mana-modal-header--centered")}>
      <Stack gap={8}>
        <div className="mana-modal-header-layout">
          {leading && (
            <div className={cx("mana-modal-header-leading", alignCenter && "mana-modal-header-leading--absolute")}>
              {leading}
            </div>
          )}
          <div className="mana-modal-header-main">{graphicNode ?? titleNode}</div>
          {(trailing || closeBtn) && (
            <div className={cx("mana-modal-header-trailing", alignCenter && "mana-modal-header-trailing--absolute")}>
              {trailing}
              {closeBtn}
            </div>
          )}
        </div>
        {badge && badgePosition === "top" && (
          <div className="mana-modal-header-badge" data-position="top">
            <Badge type={badge} variant="primary" />
          </div>
        )}
        {graphic && titleNode}
        {subtitle && (
          <div className="mana-modal-header-subtitle-wrapper">
            <Text variant="body-md/normal" color="text-subtle" className="mana-modal-header-subtitle">
              {subtitle}
            </Text>
          </div>
        )}
      </Stack>
    </header>
  );

  if (hasGradient) {
    return (
      <Gradient color={gradientColor} className="mana-modal-header-gradient">
        {headerInner}
      </Gradient>
    );
  }
  return headerInner;
}

function ModalActionBar({
  leading,
  actions = [],
  actionsFullWidth = false,
}: {
  leading?: React.ReactNode;
  actions?: ModalAction[];
  actionsFullWidth?: boolean;
}) {
  if (!leading && actions.length === 0) return null;
  return (
    <footer className="mana-modal-section mana-modal-action-bar">
      {leading && <div className="mana-modal-action-bar-leading">{leading}</div>}
      {actions.length > 0 && (
        <div
          className={cx(
            "mana-modal-action-bar-trailing",
            actionsFullWidth && "mana-modal-action-bar-trailing--full-width",
          )}
        >
          <ButtonGroup fullWidth={actionsFullWidth}>
            {actions.map((act, idx) => (
              <Button key={idx} {...act} />
            ))}
          </ButtonGroup>
        </div>
      )}
    </footer>
  );
}

export interface ModalProps extends BaseModalProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  input?: React.ReactNode;
  actions?: ModalAction[];
  actionBarInput?: React.ReactNode;
  notice?: React.ReactNode;
  preview?: React.ReactNode;
}

export function Modal({
  size,
  title,
  subtitle,
  input,
  actions,
  actionBarInput,
  notice,
  preview,
  dismissable = true,
  onClose,
  children,
  ...rest
}: ModalProps) {
  const hasChildren = React.Children.toArray(children).filter(Boolean).length > 0;
  const resolvedSize = size ?? (input || actionBarInput || hasChildren ? "md" : "sm");
  const bodyContent =
    typeof children === "string" ? (
      <Text variant="body-md/normal" color="text-subtle">
        {children}
      </Text>
    ) : (
      children
    );

  return (
    <BaseModal size={resolvedSize} dismissable={dismissable} onClose={onClose} {...rest}>
      {(title || subtitle || dismissable) && (
        <ModalHeader title={title} subtitle={subtitle} dismissable={dismissable} onClose={onClose} />
      )}
      {notice && <div className="mana-modal-section mana-modal-notice">{notice}</div>}
      {(hasChildren || input) && (
        <>
          <div className="mana-modal-body-spacer-top" />
          {input && <div className="mana-modal-body-controls">{input}</div>}
          <div className="mana-modal-body">
            <div className="mana-modal-body-inner">{bodyContent}</div>
          </div>
          <div className="mana-modal-body-spacer-bottom" />
        </>
      )}
      {preview && <footer className="mana-modal-section mana-modal-footer">{preview}</footer>}
      <ModalActionBar leading={actionBarInput} actions={actions} actionsFullWidth={actionBarInput == null} />
    </BaseModal>
  );
}

export interface ExpressiveModalProps extends ModalProps {
  gradientColor?: GradientColor;
  graphic?: GraphicProps;
  badge?: BadgeType;
}

export function ExpressiveModal({
  size = "md",
  gradientColor = "purple",
  graphic,
  badge,
  title,
  subtitle,
  actions,
  actionBarInput,
  dismissable = true,
  onClose,
  children,
  ...rest
}: ExpressiveModalProps) {
  const hasChildren = React.Children.toArray(children).filter(Boolean).length > 0;
  const bodyContent =
    typeof children === "string" ? (
      <Text variant="body-md/normal" color="text-subtle">
        {children}
      </Text>
    ) : (
      children
    );

  return (
    <BaseModal size={size} paddingSize="lg" dismissable={dismissable} onClose={onClose} {...rest}>
      <ModalHeader
        gradientColor={gradientColor}
        graphic={graphic}
        badge={badge}
        title={title}
        titleTextVariant="heading-xl/semibold"
        subtitle={subtitle}
        alignCenter={true}
        dismissable={dismissable}
        onClose={onClose}
      />
      {hasChildren && (
        <>
          <div className="mana-modal-body-spacer-top" />
          <div className="mana-modal-body">
            <div className="mana-modal-body-inner">{bodyContent}</div>
          </div>
          <div className="mana-modal-body-spacer-bottom" />
        </>
      )}
      <ModalActionBar leading={actionBarInput} actions={actions} actionsFullWidth={actionBarInput == null} />
    </BaseModal>
  );
}

export interface ConfirmModalProps extends Omit<ModalProps, "actions" | "role"> {
  confirmText?: React.ReactNode;
  cancelText?: React.ReactNode;
  variant?: "critical" | "primary";
  checkboxProps?: CheckboxProps;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
  onCloseCallback?: () => void;
}

export function ConfirmModal({
  confirmText,
  cancelText,
  variant = "critical",
  checkboxProps,
  onConfirm,
  onCancel,
  onClose,
  onCloseCallback,
  children,
  ...rest
}: ConfirmModalProps) {
  const { i18n } = useManaContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    onClose?.();
    onCloseCallback?.();
  };

  const handleConfirm = async () => {
    if (!onConfirm) {
      handleClose();
      return;
    }
    try {
      setLoading(true);
      setError(null);
      await onConfirm();
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : i18n.INLINE_NOTICE_GENERIC_ERROR);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      role="alertdialog"
      onClose={handleClose}
      notice={error ? <InlineNotice type="critical" message={error} /> : undefined}
      actionBarInput={checkboxProps ? <Checkbox {...checkboxProps} /> : undefined}
      actions={[
        {
          text: cancelText ?? i18n.CANCEL,
          variant: "secondary",
          disabled: loading,
          onClick: () => {
            onCancel?.();
            handleClose();
          },
        },
        {
          text: confirmText ?? i18n.SUBMIT,
          variant: variant === "critical" ? "critical-primary" : "primary",
          loading,
          onClick: () => void handleConfirm(),
        },
      ]}
      {...rest}
    >
      {children}
    </Modal>
  );
}

export interface VoidConfirmModalProps {
  open?: boolean;
  portal?: boolean;
  header?: React.ReactNode;
  children?: React.ReactNode;
  confirmText?: React.ReactNode;
  cancelText?: React.ReactNode;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
  onClose?: () => void;
  onCloseCallback?: () => void;
  loading?: boolean;
  confirmButtonColor?: "red" | "brand";
}

export function VoidConfirmModal({
  open = true,
  portal = true,
  header,
  children,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  onClose,
  onCloseCallback,
  confirmButtonColor = "red",
}: VoidConfirmModalProps) {
  return (
    <ConfirmModal
      open={open}
      portal={portal}
      title={header}
      confirmText={confirmText}
      cancelText={cancelText}
      variant={confirmButtonColor === "brand" ? "primary" : "critical"}
      onConfirm={onConfirm}
      onCancel={onCancel}
      onClose={onClose}
      onCloseCallback={onCloseCallback}
    >
      {children}
    </ConfirmModal>
  );
}

export interface MultiStepModalStep {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  body: React.ReactNode;
}

export interface MultiStepModalProps extends Omit<ModalProps, "title" | "subtitle" | "children" | "actions"> {
  steps: MultiStepModalStep[];
  onFinish?: () => void;
}

export function MultiStepModal({ steps, onFinish, onClose, ...rest }: MultiStepModalProps) {
  const { i18n } = useManaContext();
  const [stepIdx, setStepIdx] = useState(0);
  const current = steps[stepIdx];
  if (!current) return null;
  const isLast = stepIdx === steps.length - 1;
  const progressPct = ((stepIdx + 1) / steps.length) * 100;

  return (
    <Modal
      title={current.title}
      subtitle={current.subtitle}
      onClose={onClose}
      actionBarInput={
        stepIdx > 0 ? (
          <TextButton text={i18n.BACK} variant="secondary" onClick={() => setStepIdx((i) => i - 1)} />
        ) : undefined
      }
      actions={
        stepIdx === 0
          ? [
              { text: i18n.CANCEL, variant: "secondary", onClick: onClose },
              {
                text: isLast ? i18n.SUBMIT : i18n.NEXT,
                variant: "primary",
                onClick: () => {
                  if (isLast) {
                    onFinish?.();
                    onClose?.();
                  } else {
                    setStepIdx((i) => i + 1);
                  }
                },
              },
            ]
          : [
              {
                text: isLast ? i18n.SUBMIT : i18n.NEXT,
                variant: "primary",
                onClick: () => {
                  if (isLast) {
                    onFinish?.();
                    onClose?.();
                  } else {
                    setStepIdx((i) => i + 1);
                  }
                },
              },
            ]
      }
      {...rest}
    >
      <Stack gap={16}>
        {stepIdx > 0 && (
          <div style={{ maxWidth: "120px" }}>
            <ProgressBar value={progressPct} max={100} size="sm" ariaLabel={i18n.STEP_INDICATOR(stepIdx + 1, steps.length)} />
          </div>
        )}
        {current.body}
      </Stack>
    </Modal>
  );
}

export interface LayerModalProps {
  open?: boolean;
  animationVariant?: "default" | "subtle";
  "aria-label"?: string;
  onClose?: () => void;
  portal?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function LayerModal({
  open = true,
  animationVariant = "default",
  "aria-label": ariaLabel,
  onClose,
  portal = true,
  className,
  children,
}: LayerModalProps) {
  const [mounted, setMounted] = useState(open);
  const [phase, setPhase] = useState<"enter" | "exit">(open ? "enter" : "exit");

  useEffect(() => {
    if (open) {
      setMounted(true);
      setPhase("enter");
    } else if (mounted) {
      setPhase("exit");
      const timer = setTimeout(() => setMounted(false), 300);
      return () => clearTimeout(timer);
    }
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted) return null;
  const node = (
    <div
      className="mana-modal-backdrop"
      data-state={phase}
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <Dialog
        aria-label={ariaLabel}
        data-mana-component="layer-modal"
        data-animation-variant={animationVariant}
        data-state={phase}
        className={className}
      >
        {children}
      </Dialog>
    </div>
  );
  return portal && typeof document !== "undefined" ? createPortal(node, document.body) : node;
}

export interface PopoverProps {
  shouldShow?: boolean;
  onRequestClose?: () => void;
  position?: Placement;
  size?: "sm" | "md";
  title?: React.ReactNode;
  body?: React.ReactNode;
  badge?: BadgeType;
  graphic?: GraphicProps;
  gradientColor?: GradientColor;
  actions?: ModalAction[];
  showCloseButton?: boolean;
  trigger: React.ReactNode;
  className?: string;
}

function PopoverCaret({ placement, withGradient }: { placement: Placement; withGradient?: boolean }) {
  const baseSide = placement.split("-")[0];
  const caretSide =
    baseSide === "bottom"
      ? "top"
      : baseSide === "top"
        ? "bottom"
        : baseSide === "right"
          ? "left"
          : "right";
  const maskId = `mana-caret-mask-${caretSide}`;
  return (
    <svg
      className={cx("mana-popover-caret", `mana-popover-caret--${caretSide}`)}
      width="16"
      height="10"
      viewBox="0 0 16 10"
      fill="none"
      aria-hidden={true}
    >
      <path
        className="mana-popover-caret-fill"
        d="M10.3426 7.0715C9.14163 8.57272 6.85837 8.57272 5.65739 7.0715L0 -0.000244141L16 -0.000244141L10.3426 7.0715Z"
      />
      {withGradient && (
        <path
          className="mana-popover-caret-gradient"
          d="M10.3426 7.0715C9.14163 8.57272 6.85837 8.57272 5.65739 7.0715L0 -0.000244141L16 -0.000244141L10.3426 7.0715Z"
        />
      )}
      <mask id={maskId} style={{ maskType: "alpha" }} maskUnits="userSpaceOnUse" x="0" y="-1" width="16" height="10">
        <path
          fill="#fff"
          d="M10.3426 7.0715C9.14163 8.57272 6.85837 8.57272 5.65739 7.0715L0 -0.000244141L16 -0.000244141L10.3426 7.0715Z"
        />
      </mask>
      <g mask={`url(#${maskId})`}>
        <path
          className="mana-popover-caret-stroke"
          d="M9.93457 6.84546C8.93433 8.06766 7.06567 8.06766 6.06543 6.84546L0.0546875 -0.500244L15.9453 -0.500244L9.93457 6.84546Z"
        />
      </g>
    </svg>
  );
}

export function Popover({
  shouldShow,
  onRequestClose,
  position = "bottom",
  size = "md",
  title,
  body,
  badge,
  graphic,
  gradientColor,
  actions,
  showCloseButton = true,
  trigger,
  className,
  footerSlot,
}: PopoverProps & { footerSlot?: React.ReactNode }) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = shouldShow ?? internalOpen;
  const setOpen = (v: boolean) => {
    if (shouldShow === undefined) setInternalOpen(v);
    if (!v) onRequestClose?.();
  };

  return (
    <FloatingLayer
      open={open}
      onOpenChange={setOpen}
      placement={position}
      spacing={12}
      transition="popover"
      renderLayer={({ placement: resolvedPlacement }) => (
        <div
          data-mana-component="popover"
          data-size={size}
          data-placement={resolvedPlacement}
          data-gradient={gradientColor}
          role="dialog"
          className={className}
        >
          <PopoverCaret placement={resolvedPlacement} withGradient={Boolean(gradientColor)} />
          {showCloseButton && (
            <div className="mana-popover-close">
              <CloseButton onClick={() => setOpen(false)} />
            </div>
          )}
          {graphic && <Graphic {...graphic} />}
          <div className="mana-popover-header">
            {badge && (
              <div className="mana-popover-badge">
                <Badge type={badge} variant="primary" />
              </div>
            )}
            {title && (
              <Heading variant="heading-md/semibold" className="mana-popover-title">
                {title}
              </Heading>
            )}
            {body && (
              <Text variant="body-sm/normal" color="text-subtle" className="mana-popover-body">
                {body}
              </Text>
            )}
          </div>
          {footerSlot}
          {!footerSlot && actions && actions.length > 0 && (
            <ButtonGroup fullWidth size="sm">
              {actions.map((a, i) => (
                <Button key={i} {...a} />
              ))}
            </ButtonGroup>
          )}
        </div>
      )}
    >
      {({ ref }) => (
        <span ref={ref} style={{ display: "inline-flex" }} onClick={() => setOpen(!open)}>
          {trigger}
        </span>
      )}
    </FloatingLayer>
  );
}

export const VideoPopover = Popover;

export interface MultiStepPopoverProps extends Omit<PopoverProps, "title" | "body" | "actions"> {
  steps: Array<{ title: React.ReactNode; body: React.ReactNode }>;
}

export function MultiStepPopover({ steps, gradientColor = "purple", badge = "new", ...rest }: MultiStepPopoverProps) {
  const { i18n } = useManaContext();
  const [idx, setIdx] = useState(0);
  const step = steps[idx];
  if (!step) return null;
  const isLast = idx === steps.length - 1;
  return (
    <Popover
      title={step.title}
      body={step.body}
      gradientColor={gradientColor}
      badge={badge}
      footerSlot={
        <div className="mana-popover-multistep-actions">
          <Text tag="span" variant="body-xs/normal" color="text-muted" className="mana-popover-multistep-indicator">
            {idx + 1} of {steps.length}
          </Text>
          <Button
            size="sm"
            variant="primary"
            text={isLast ? i18n.SUBMIT : i18n.NEXT}
            onClick={() => setIdx((i) => (isLast ? 0 : i + 1))}
          />
        </div>
      }
      {...rest}
    />
  );
}

export interface TooltipProps {
  text?: React.ReactNode;
  keyboardShortcut?: string;
  position?: Placement;
  forceOpen?: boolean;
  children: React.ReactNode;
}

export function Tooltip({ text, keyboardShortcut, position = "top", forceOpen, children }: TooltipProps) {
  const [hovered, setHovered] = useState(false);
  const open = forceOpen ?? hovered;

  return (
    <FloatingLayer
      open={open}
      onOpenChange={setHovered}
      placement={position}
      spacing={8}
      transition="tooltip"
      dismissOnClickOutside={false}
      renderLayer={({ placement: resolvedPlacement }) => (
        <div
          data-mana-component="tooltip"
          data-position={resolvedPlacement.split("-")[0]}
          role="tooltip"
        >
          <PopoverCaret placement={resolvedPlacement} />
          <Text tag="span" variant="body-xs/medium" color="text-default">
            {text}
          </Text>
          {keyboardShortcut && (
            <kbd className="mana-tooltip-shortcut">{keyboardShortcut}</kbd>
          )}
        </div>
      )}
    >
      {({ ref }) => (
        <span
          ref={ref}
          style={{ display: "inline-flex" }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
        >
          {children}
        </span>
      )}
    </FloatingLayer>
  );
}

export interface RichTooltipProps {
  title: React.ReactNode;
  body?: React.ReactNode;
  graphic?: React.ReactNode;
  position?: Placement;
  forceOpen?: boolean;
  children: React.ReactNode;
}

export function RichTooltip({ title, body, graphic, position = "top", forceOpen, children }: RichTooltipProps) {
  return (
    <Tooltip
      position={position}
      forceOpen={forceOpen}
      text={
        <Stack gap={6}>
          {graphic && <div className="mana-rich-tooltip-graphic">{graphic}</div>}
          <Text variant="body-sm/semibold" color="text-strong">
            {title}
          </Text>
          {body && (
            <Text variant="body-xs/normal" color="text-subtle">
              {body}
            </Text>
          )}
        </Stack>
      }
    >
      {children}
    </Tooltip>
  );
}

export interface MiniPremiumTooltipProps {
  title: React.ReactNode;
  eyebrow?: React.ReactNode;
  body?: React.ReactNode;
  rarity?: "COMMON" | "RARE" | "EPIC" | "MYTHIC";
  shouldShow?: boolean;
  position?: Placement;
  children: React.ReactNode;
}

export function MiniPremiumTooltip({
  title,
  eyebrow,
  body,
  rarity = "RARE",
  shouldShow,
  position = "top",
  children,
}: MiniPremiumTooltipProps) {
  const [hovered, setHovered] = useState(false);
  const open = shouldShow ?? hovered;

  return (
    <FloatingLayer
      open={open}
      onOpenChange={setHovered}
      placement={position}
      renderLayer={() => (
        <div data-mana-component="mini-premium-tooltip" data-rarity={rarity} role="tooltip">
          <Stack gap={4}>
            {eyebrow && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <IndicatorDot variant="primary" size="xs" />
                <Text tag="span" variant="footnote/semibold" color="text-subtle">
                  {eyebrow}
                </Text>
              </span>
            )}
            <Heading variant="heading-xs/semibold">{title}</Heading>
            {body && (
              <Text variant="body-xs/normal" color="text-subtle">
                {body}
              </Text>
            )}
          </Stack>
        </div>
      )}
    >
      {({ ref }) => (
        <span
          ref={ref}
          style={{ display: "inline-flex" }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {children}
        </span>
      )}
    </FloatingLayer>
  );
}

export interface GlobalBannerProps {
  variant?: "status" | "promotion";
  type?: "info" | "warning" | "critical" | "connected" | "expressive" | "nitro";
  role?: "alert" | "status" | "none";
  title?: React.ReactNode;
  message: React.ReactNode;
  countdown?: React.ReactNode;
  primaryAction?: ModalAction;
  secondaryAction?: ModalAction;
  onDismiss?: () => void;
  className?: string;
}

export function GlobalBanner({
  variant = "status",
  type = "info",
  role = "status",
  title,
  message,
  countdown,
  primaryAction,
  secondaryAction,
  onDismiss,
  className,
}: GlobalBannerProps) {
  return (
    <div
      data-mana-component="global-banner"
      data-variant={variant}
      data-type={type}
      role={role === "none" ? undefined : role}
      className={className}
    >
      <div className="mana-global-banner-content">
        <div className="mana-global-banner-copy">
          {countdown}
          {title && (
            <Text tag="span" variant="body-sm/semibold" color="currentColor">
              {title}
            </Text>
          )}
          <Text tag="span" variant="body-sm/normal" color="currentColor">
            {message}
          </Text>
        </div>
        {(secondaryAction || primaryAction) && (
          <div className="mana-global-banner-actions">
            {secondaryAction && <Button size="xs" variant="overlay-secondary" {...secondaryAction} />}
            {primaryAction && <Button size="xs" variant="overlay-primary" {...primaryAction} />}
          </div>
        )}
      </div>
      {onDismiss && (
        <div className="mana-global-banner-dismiss">
          <CloseButton onClick={onDismiss} />
        </div>
      )}
    </div>
  );
}

export interface InlineNoticeProps {
  type?: "info" | "success" | "warning" | "critical";
  title?: React.ReactNode;
  message: React.ReactNode;
  role?: "alert" | "status" | "none";
  onDismiss?: () => void;
  action?: ModalAction;
}

export function InlineNotice({
  type = "info",
  title,
  message,
  role = type === "critical" ? "alert" : "status",
  onDismiss,
  action,
}: InlineNoticeProps) {
  const StatusIcon =
    type === "success"
      ? CircleCheckIcon
      : type === "warning"
        ? CircleErrorIcon
        : type === "critical"
          ? CircleXIcon
          : CircleInformationIcon;
  return (
    <div className="mana-inline-notice" data-type={type} role={role === "none" ? undefined : role}>
      <div className="mana-inline-notice-main">
        <span className="mana-inline-notice-icon" aria-hidden={true}>
          <StatusIcon size="sm" />
        </span>
        <div className="mana-inline-notice-copy">
          {title && (
            <Text variant="body-sm/semibold" color="text-strong">
              {title}
            </Text>
          )}
          <Text variant="body-sm/normal" color="text-default">
            {message}
          </Text>
        </div>
      </div>
      {(action || onDismiss) && (
        <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
          {action && <Button size="xs" variant="secondary" {...action} />}
          {onDismiss && <CloseButton onClick={onDismiss} />}
        </div>
      )}
    </div>
  );
}

export interface CountdownProps {
  targetTimestamp: number;
  variant?: "overlay-secondary" | "overlay-primary";
  showDays?: boolean;
  showSeconds?: boolean;
}

export function Countdown({
  targetTimestamp,
  variant = "overlay-secondary",
  showDays = true,
  showSeconds = true,
}: CountdownProps) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, Math.floor((targetTimestamp - now) / 1000));
  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);
  const mins = Math.floor((diff % 3600) / 60);
  const secs = diff % 60;
  const parts = [
    ...(showDays && days > 0 ? [`${days}d`] : []),
    `${String(hours).padStart(2, "0")}h`,
    `${String(mins).padStart(2, "0")}m`,
    ...(showSeconds ? [`${String(secs).padStart(2, "0")}s`] : []),
  ];
  return (
    <span className="mana-countdown" data-variant={variant}>
      <span className="mana-countdown-digits">
        {parts.map((part, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="mana-countdown-separator" aria-hidden={true} />}
            <Text tag="span" variant="body-xs/semibold" color="currentColor" tabularNumbers>
              {part}
            </Text>
          </React.Fragment>
        ))}
      </span>
    </span>
  );
}

export interface ProgressBarProps {
  value?: number;
  max?: number;
  isIndeterminate?: boolean;
  size?: "xs" | "sm" | "md" | "lg";
  ariaLabel?: string;
}

export function ProgressBar({
  value = 0,
  max = 100,
  isIndeterminate = false,
  size = "md",
  ariaLabel = "Progress",
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div
      className="mana-progress-bar"
      data-size={size}
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuenow={isIndeterminate ? undefined : value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div className="mana-progress-bar-fill" style={{ width: isIndeterminate ? "40%" : `${pct}%` }} />
    </div>
  );
}

const activeToastContainers = new Map<ToastSurface, string[]>();
const toastOwnerListeners = new Set<() => void>();

function notifyToastOwners() {
  for (const listener of toastOwnerListeners) listener();
}

export function Toast({ item, state = "enter" }: { item: ToastItem; state?: "enter" | "exit" }) {
  return (
    <div
      className="mana-toast"
      data-variant={item.variant}
      data-state={state}
      role="status"
      aria-live={item.variant === "critical" ? "assertive" : "polite"}
    >
      <div className="mana-toast-baselayer" aria-hidden={true} />
      <div className="mana-toast-content">
        {item.variant === "success" && (
          <span className="mana-toast-icon" aria-hidden={true}>
            <CircleCheckIcon size="sm" />
          </span>
        )}
        {item.variant === "critical" && (
          <span className="mana-toast-icon" aria-hidden={true}>
            <CircleXIcon size="sm" />
          </span>
        )}
        <Text tag="span" variant="body-sm/medium" color="currentColor">
          {item.text}
        </Text>
      </div>
    </div>
  );
}

const TOAST_EXIT_MS = 220;

export function ToastContainer({
  surface = "app",
  position = "top",
  minDurationMs = 0,
}: {
  surface?: ToastSurface;
  position?: "top" | "bottom";
  minDurationMs?: number;
}) {
  const containerId = useId();
  const [items, setItems] = useState<ToastItem[]>([]);
  const [isOwner, setIsOwner] = useState(true);
  const [exitingId, setExitingId] = useState<string | null>(null);

  useEffect(() => {
    const list = activeToastContainers.get(surface) ?? [];
    activeToastContainers.set(surface, [...list, containerId]);
    const syncOwner = () => {
      const currentList = activeToastContainers.get(surface);
      setIsOwner(currentList != null && currentList[currentList.length - 1] === containerId);
    };
    toastOwnerListeners.add(syncOwner);
    notifyToastOwners();

    return () => {
      toastOwnerListeners.delete(syncOwner);
      const next = (activeToastContainers.get(surface) ?? []).filter((id) => id !== containerId);
      if (next.length === 0) activeToastContainers.delete(surface);
      else activeToastContainers.set(surface, next);
      notifyToastOwners();
    };
  }, [surface, containerId]);

  useEffect(() => {
    return subscribeToasts((queues) => {
      setItems(queues[surface] ?? []);
    });
  }, [surface]);

  const current = isOwner ? (items[0] ?? null) : null;

  useEffect(() => {
    if (!current) {
      setExitingId(null);
      return;
    }
    const rawDuration = current.duration ?? 3000;
    if (!Number.isFinite(rawDuration) || rawDuration <= 0) return;

    const totalMs = Math.max(rawDuration, minDurationMs);
    const exitDelay = totalMs > TOAST_EXIT_MS ? totalMs - TOAST_EXIT_MS : null;

    let exitTimer: ReturnType<typeof setTimeout> | undefined;
    if (exitDelay !== null) {
      exitTimer = setTimeout(() => {
        setExitingId(current.id);
      }, exitDelay);
    }

    const dismissTimer = setTimeout(() => {
      setExitingId((prev) => (prev === current.id ? null : prev));
      dismissToast(current.id, surface);
    }, totalMs);

    return () => {
      if (exitTimer !== undefined) clearTimeout(exitTimer);
      clearTimeout(dismissTimer);
    };
  }, [current?.id, current?.duration, minDurationMs, surface]);

  if (!current) return null;
  const resolvedPosition = current.position ?? position;
  const node = (
    <div className="mana-toast-container" data-position={resolvedPosition}>
      <Toast key={current.id} item={current} state={exitingId === current.id ? "exit" : "enter"} />
    </div>
  );
  return typeof document !== "undefined" ? createPortal(node, document.body) : node;
}
