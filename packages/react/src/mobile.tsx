import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  attachHorizontalDrawerDrag,
  attachSheetDragHandle,
  attachStackSwipeBack,
  cx,
  focusFirstOrContainer,
  focusLockStack,
  getTabbableElements,
  NAV_SCRIM_OPACITY,
  NAV_SPRING,
  settleStackExit,
  settleStackReturn,
  type SnapPoint,
} from "@mana/core";
import { Button, CloseButton, type ButtonVariant } from "./buttons";
import { Checkbox, Slider, Switch } from "./inputs";
import {
  ArrowLeftIcon,
  ChevronSmallRightIcon,
  PlusSmallIcon,
  XSmallIcon,
} from "./icons";

function useAnimatedPresence(open: boolean, exitMs = 210): { mounted: boolean; exiting: boolean } {
  const [mounted, setMounted] = useState(open);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setExiting(false);
      return;
    }
    if (!mounted) return;
    setExiting(true);
    const t = setTimeout(() => {
      setMounted(false);
      setExiting(false);
    }, exitMs);
    return () => clearTimeout(t);
  }, [open, mounted, exitMs]);

  return { mounted, exiting };
}

export interface DragHandleProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
}

export const DragHandle = React.forwardRef<HTMLDivElement, DragHandleProps>(function DragHandle(
  { label = "Drag to resize sheet", className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      data-mana-component="drag-handle"
      role="separator"
      aria-orientation="horizontal"
      aria-label={label}
      className={className}
      {...rest}
    >
      <span className="mana-drag-handle-pill" aria-hidden="true" />
    </div>
  );
});

export interface BottomSheetProps {
  open: boolean;
  onClose?: () => void;
  snapPoints?: readonly SnapPoint[];
  snapIndex?: number;
  defaultSnapIndex?: number;
  onSnapChange?: (index: number) => void;
  dismissible?: boolean;
  showHandle?: boolean;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  headerIcon?: React.ReactNode;
  headerCentered?: boolean;
  showCloseButton?: boolean;
  footer?: React.ReactNode;
  contained?: boolean;
  className?: string;
  children?: React.ReactNode;
  "aria-label"?: string;
}

export function BottomSheet({
  open,
  onClose,
  snapPoints,
  snapIndex,
  defaultSnapIndex = 0,
  onSnapChange,
  dismissible = true,
  showHandle = true,
  title,
  subtitle,
  headerIcon,
  headerCentered = true,
  showCloseButton = false,
  footer,
  contained = false,
  className,
  children,
  "aria-label": ariaLabel,
}: BottomSheetProps) {
  const lockId = useId();
  const titleId = useId();
  const { mounted, exiting } = useAnimatedPresence(open, 210);
  const [internalSnap, setInternalSnap] = useState(defaultSnapIndex);
  const [dragOffset, setDragOffset] = useState(0);
  const [dragProgress, setDragProgress] = useState(0);
  const activeSnap = snapIndex ?? internalSnap;

  useEffect(() => {
    if (!mounted) {
      setDragOffset(0);
      setDragProgress(0);
    }
  }, [mounted]);

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const dragZoneRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);

  const handleSnapChange = useCallback(
    (idx: number) => {
      if (snapIndex === undefined) setInternalSnap(idx);
      onSnapChange?.(idx);
    },
    [snapIndex, onSnapChange],
  );

  useEffect(() => {
    if (!open || contained) return;
    const sheet = sheetRef.current;
    let lockEnabled = true;
    focusLockStack.add(lockId, (enabled) => {
      lockEnabled = enabled;
    });
    if (sheet) focusFirstOrContainer(sheet);

    const onKeyDown = (e: KeyboardEvent) => {
      if (!lockEnabled) return;
      if (e.key === "Escape" && dismissible) {
        e.preventDefault();
        onClose?.();
        return;
      }
      if (e.key === "Tab" && sheet) {
        const tabbable = getTabbableElements(sheet);
        if (!tabbable.length) {
          e.preventDefault();
          return;
        }
        const first = tabbable[0];
        const last = tabbable[tabbable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      focusLockStack.remove(lockId);
    };
  }, [open, contained, dismissible, onClose, lockId]);

  useEffect(() => {
    if (!mounted || !open || !dragZoneRef.current || !sheetRef.current) return;
    return attachSheetDragHandle(dragZoneRef.current, sheetRef.current, {
      getContainerHeight: () =>
        backdropRef.current?.clientHeight || (typeof window !== "undefined" ? window.innerHeight : 800),
      getSnapPoints: () => snapPoints ?? ["60%"],
      getCurrentSnapIndex: () => activeSnap,
      isDismissible: () => dismissible,
      onDragOffset: (offset, progress) => {
        setDragOffset(offset);
        setDragProgress(progress);
      },
      onSnapChange: handleSnapChange,
      onDismiss: () => onClose?.(),
    });
  }, [mounted, open, snapPoints, activeSnap, dismissible, handleSnapChange, onClose]);

  if (!mounted) return null;

  const snapHeight =
    snapPoints && snapPoints.length > 0 ? snapPoints[Math.min(activeSnap, snapPoints.length - 1)] : undefined;
  const resolvedHeight =
    typeof snapHeight === "number"
      ? snapHeight <= 1
        ? `${snapHeight * 100}%`
        : `${snapHeight}px`
      : snapHeight;

  const content = (
    <div
      ref={backdropRef}
      className="mana-sheet-backdrop"
      data-contained={contained ? "true" : undefined}
      data-state={exiting ? "exit" : "enter"}
      style={dragProgress > 0 ? { opacity: Math.max(0.15, 1 - dragProgress * 0.85) } : undefined}
      onClick={(e) => {
        if (e.target === e.currentTarget && dismissible && !exiting) onClose?.();
      }}
    >
      <div
        ref={sheetRef}
        data-mana-component="bottom-sheet"
        data-state={exiting ? "exit" : "enter"}
        role="dialog"
        aria-modal={contained ? undefined : true}
        aria-labelledby={title ? titleId : undefined}
        aria-label={!title ? ariaLabel ?? "Bottom sheet" : undefined}
        tabIndex={-1}
        className={className}
        style={{
          height: resolvedHeight,
          transform: dragOffset ? `translateY(${dragOffset}px)` : undefined,
        }}
      >
        <div ref={dragZoneRef} className="mana-sheet-drag-zone">
          {showHandle && <DragHandle />}
          {(title || subtitle || headerIcon || showCloseButton) && (
            <div className="mana-sheet-header" data-centered={headerCentered ? "true" : undefined}>
              {headerIcon && <div className="mana-sheet-header-icon">{headerIcon}</div>}
              <div className="mana-sheet-header-text">
                {title && (
                  <h2 id={titleId} className="mana-sheet-title">
                    {title}
                  </h2>
                )}
                {subtitle && <p className="mana-sheet-subtitle">{subtitle}</p>}
              </div>
              {showCloseButton && onClose && <CloseButton onClick={onClose} />}
            </div>
          )}
        </div>
        <div className="mana-sheet-body">{children}</div>
        {footer && <div className="mana-sheet-footer">{footer}</div>}
      </div>
    </div>
  );

  if (contained || typeof document === "undefined") return content;
  return createPortal(content, document.body);
}

export interface ActionSheetReaction {
  id: string;
  label: string;
  content: React.ReactNode;
  onPress?: () => void;
}

export interface ActionSheetAction {
  id: string;
  label: React.ReactNode;
  sublabel?: React.ReactNode;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
  arrow?: boolean;
  variant?: "default" | "danger";
  disabled?: boolean;
  onPress?: () => void;
}

export interface ActionSheetSection {
  id?: string;
  actions: ActionSheetAction[];
}

export interface ActionSheetProps {
  open: boolean;
  onClose?: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  headerIcon?: React.ReactNode;
  showCloseButton?: boolean;
  reactions?: readonly ActionSheetReaction[];
  reactionCaption?: React.ReactNode;
  actions?: ActionSheetAction[];
  sections?: ActionSheetSection[];
  cancelLabel?: React.ReactNode;
  closeOnAction?: boolean;
  contained?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function ActionSheet({
  open,
  onClose,
  title,
  subtitle,
  headerIcon,
  showCloseButton = false,
  reactions,
  reactionCaption,
  actions,
  sections,
  cancelLabel,
  closeOnAction = true,
  contained = false,
  className,
  children,
}: ActionSheetProps) {
  const normalizedSections: ActionSheetSection[] = sections ?? (actions ? [{ id: "default", actions }] : []);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      headerIcon={headerIcon}
      showCloseButton={showCloseButton}
      contained={contained}
      className={className}
      footer={
        cancelLabel ? (
          <Button variant="secondary" fullWidth text={cancelLabel} onClick={onClose} />
        ) : undefined
      }
    >
      {reactions && reactions.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="mana-action-sheet-reactions">
            {reactions.map((rx) => (
              <button
                key={rx.id}
                type="button"
                className="mana-action-sheet-reaction-btn"
                aria-label={rx.label}
                onClick={() => {
                  rx.onPress?.();
                  if (closeOnAction) onClose?.();
                }}
              >
                {rx.content}
              </button>
            ))}
          </div>
          {reactionCaption && (
            <div style={{ textAlign: "center", fontSize: 13, color: "var(--text-muted)" }}>{reactionCaption}</div>
          )}
        </div>
      )}
      {normalizedSections.map((section, sIdx) => (
        <div key={section.id ?? sIdx} className="mana-action-sheet-section" role="menu">
          {section.actions.map((action) => (
            <button
              key={action.id}
              type="button"
              role="menuitem"
              className="mana-action-sheet-row"
              data-variant={action.variant}
              disabled={action.disabled}
              onClick={() => {
                action.onPress?.();
                if (closeOnAction) onClose?.();
              }}
            >
              {action.icon && <span className="mana-action-sheet-row-icon">{action.icon}</span>}
              <span className="mana-action-sheet-row-content">
                <span>{action.label}</span>
                {action.sublabel && <span className="mana-action-sheet-row-sublabel">{action.sublabel}</span>}
              </span>
              {(action.trailing || action.arrow) && (
                <span className="mana-action-sheet-row-trailing">
                  {action.trailing}
                  {action.arrow && <ChevronSmallRightIcon size="xs" />}
                </span>
              )}
            </button>
          ))}
        </div>
      ))}
      {children}
    </BottomSheet>
  );
}

export interface TableRowGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  helperText?: React.ReactNode;
  headerTrailing?: React.ReactNode;
}

export function TableRowGroup({
  title,
  helperText,
  headerTrailing,
  className,
  children,
  ...rest
}: TableRowGroupProps) {
  return (
    <div data-mana-component="table-row-group" className={className} {...rest}>
      {(title || headerTrailing) && (
        <div className="mana-table-row-group-header">
          <span>{title}</span>
          {headerTrailing}
        </div>
      )}
      <div className="mana-table-row-group-card">{children}</div>
      {helperText && <div className="mana-table-row-group-helper">{helperText}</div>}
    </div>
  );
}

export interface MobileTableRowProps {
  label: React.ReactNode;
  sublabel?: React.ReactNode;
  icon?: React.ReactNode;
  iconTinted?: boolean;
  trailing?: React.ReactNode;
  trailingText?: React.ReactNode;
  arrow?: boolean;
  variant?: "default" | "danger";
  disabled?: boolean;
  onPress?: () => void;
  className?: string;
}

export function MobileTableRow({
  label,
  sublabel,
  icon,
  iconTinted = false,
  trailing,
  trailingText,
  arrow = false,
  variant = "default",
  disabled = false,
  onPress,
  className,
}: MobileTableRowProps) {
  const interactive = Boolean(onPress);
  const Tag: React.ElementType = interactive ? "button" : "div";

  return (
    <Tag
      type={interactive ? "button" : undefined}
      disabled={interactive ? disabled : undefined}
      onClick={interactive && !disabled ? onPress : undefined}
      data-mana-component="table-row"
      data-interactive={interactive ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-variant={variant !== "default" ? variant : undefined}
      data-has-icon={icon ? "true" : undefined}
      className={className}
    >
      {icon && (
        <span className="mana-table-row-icon" data-tinted={iconTinted ? "true" : undefined}>
          {icon}
        </span>
      )}
      <span className="mana-table-row-content">
        <span className="mana-table-row-label">{label}</span>
        {sublabel && <span className="mana-table-row-sublabel">{sublabel}</span>}
      </span>
      {(trailing || trailingText || arrow) && (
        <span className="mana-table-row-trailing">
          {trailingText && <span>{trailingText}</span>}
          {trailing}
          {arrow && (
            <span className="mana-table-row-arrow" aria-hidden="true">
              <ChevronSmallRightIcon size="xs" />
            </span>
          )}
        </span>
      )}
    </Tag>
  );
}

export interface RowButtonProps extends Omit<MobileTableRowProps, "onPress"> {
  onPress?: () => void;
}

export function RowButton({
  label,
  sublabel,
  icon,
  iconTinted = false,
  trailing,
  trailingText,
  arrow = true,
  variant = "default",
  disabled = false,
  onPress,
  className,
}: RowButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onPress}
      data-mana-component="row-button"
      data-variant={variant !== "default" ? variant : undefined}
      className={className}
    >
      {icon && (
        <span className="mana-table-row-icon" data-tinted={iconTinted ? "true" : undefined}>
          {icon}
        </span>
      )}
      <span className="mana-table-row-content">
        <span className="mana-table-row-label">{label}</span>
        {sublabel && <span className="mana-table-row-sublabel">{sublabel}</span>}
      </span>
      {(trailing || trailingText || arrow) && (
        <span className="mana-table-row-trailing">
          {trailingText && <span>{trailingText}</span>}
          {trailing}
          {arrow && (
            <span className="mana-table-row-arrow" aria-hidden="true">
              <ChevronSmallRightIcon size="xs" />
            </span>
          )}
        </span>
      )}
    </button>
  );
}

export interface TableSwitchRowProps {
  label: React.ReactNode;
  sublabel?: React.ReactNode;
  icon?: React.ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export function TableSwitchRow({
  label,
  sublabel,
  icon,
  checked,
  defaultChecked = false,
  onChange,
  disabled = false,
  className,
}: TableSwitchRowProps) {
  const [inner, setInner] = useState(defaultChecked);
  const isChecked = checked ?? inner;
  const toggle = (next: boolean) => {
    if (disabled) return;
    if (checked === undefined) setInner(next);
    onChange?.(next);
  };

  return (
    <MobileTableRow
      label={label}
      sublabel={sublabel}
      icon={icon}
      disabled={disabled}
      className={className}
      trailing={<Switch checked={isChecked} onChange={toggle} disabled={disabled} />}
    />
  );
}

export interface TableCheckboxRowProps {
  label: React.ReactNode;
  sublabel?: React.ReactNode;
  icon?: React.ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export function TableCheckboxRow({
  label,
  sublabel,
  icon,
  checked,
  defaultChecked = false,
  onChange,
  disabled = false,
  className,
}: TableCheckboxRowProps) {
  const [inner, setInner] = useState(defaultChecked);
  const isChecked = checked ?? inner;
  const toggle = (next: boolean) => {
    if (disabled) return;
    if (checked === undefined) setInner(next);
    onChange?.(next);
  };

  return (
    <MobileTableRow
      label={label}
      sublabel={sublabel}
      icon={icon}
      disabled={disabled}
      className={className}
      trailing={<Checkbox checked={isChecked} onChange={toggle} disabled={disabled} />}
    />
  );
}

interface TableRadioContextValue {
  value: string | undefined;
  disabled: boolean;
  onSelect: (val: string) => void;
}

const TableRadioContext = createContext<TableRadioContextValue | null>(null);

export interface TableRadioGroupProps {
  title?: React.ReactNode;
  helperText?: React.ReactNode;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function TableRadioGroup({
  title,
  helperText,
  value,
  defaultValue,
  onChange,
  disabled = false,
  className,
  children,
}: TableRadioGroupProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const onSelect = useCallback(
    (next: string) => {
      if (disabled) return;
      if (value === undefined) setInner(next);
      onChange?.(next);
    },
    [disabled, value, onChange],
  );

  return (
    <TableRadioContext.Provider value={{ value: current, disabled, onSelect }}>
      <TableRowGroup title={title} helperText={helperText} className={className} role="radiogroup">
        {children}
      </TableRowGroup>
    </TableRadioContext.Provider>
  );
}

export interface TableRadioRowProps {
  value: string;
  label: React.ReactNode;
  sublabel?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export function TableRadioRow({
  value,
  label,
  sublabel,
  icon,
  disabled = false,
  className,
}: TableRadioRowProps) {
  const ctx = useContext(TableRadioContext);
  const selected = ctx?.value === value;
  const isDisabled = disabled || Boolean(ctx?.disabled);

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={isDisabled}
      onClick={() => ctx?.onSelect(value)}
      data-mana-component="table-row"
      data-interactive="true"
      data-disabled={isDisabled ? "true" : undefined}
      data-has-icon={icon ? "true" : undefined}
      className={className}
    >
      {icon && <span className="mana-table-row-icon">{icon}</span>}
      <span className="mana-table-row-content">
        <span className="mana-table-row-label">{label}</span>
        {sublabel && <span className="mana-table-row-sublabel">{sublabel}</span>}
      </span>
      <span className="mana-table-row-trailing">
        <span className="mana-mobile-radio-circle" data-checked={selected ? "true" : undefined} aria-hidden="true">
          <span className="mana-mobile-radio-inner" />
        </span>
      </span>
    </button>
  );
}

export interface TableSliderRowProps {
  label: React.ReactNode;
  sublabel?: React.ReactNode;
  icon?: React.ReactNode;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  formatValue?: (value: number) => React.ReactNode;
  onChange?: (value: number) => void;
  disabled?: boolean;
  className?: string;
}

export function TableSliderRow({
  label,
  sublabel,
  icon,
  value,
  defaultValue = 50,
  min = 0,
  max = 100,
  step = 1,
  formatValue = (v) => `${v}%`,
  onChange,
  disabled = false,
  className,
}: TableSliderRowProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const handleChange = (next: number) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  return (
    <div
      data-mana-component="table-row"
      data-disabled={disabled ? "true" : undefined}
      data-has-icon={icon ? "true" : undefined}
      className={className}
    >
      <div className="mana-table-row-slider-wrap">
        <div className="mana-table-row-slider-top">
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            {icon && <span className="mana-table-row-icon">{icon}</span>}
            <span className="mana-table-row-content">
              <span className="mana-table-row-label">{label}</span>
              {sublabel && <span className="mana-table-row-sublabel">{sublabel}</span>}
            </span>
          </div>
          <span className="mana-table-row-trailing">{formatValue(current)}</span>
        </div>
        <Slider value={current} min={min} max={max} step={step} onChange={handleChange} disabled={disabled} />
      </div>
    </div>
  );
}

export interface SegmentedControlItem {
  id: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  items: readonly SegmentedControlItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  variant?: "default" | "pill";
  className?: string;
  "aria-label"?: string;
}

export function SegmentedControl({
  items,
  value,
  defaultValue,
  onChange,
  variant = "default",
  className,
  "aria-label": ariaLabel = "Segmented control",
}: SegmentedControlProps) {
  const [inner, setInner] = useState(defaultValue ?? items[0]?.id ?? "");
  const selectedId = value ?? inner;
  const activeIndex = Math.max(
    0,
    items.findIndex((i) => i.id === selectedId),
  );
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [indicatorStyle, setIndicatorStyle] = useState<{ left: number; width: number } | null>(null);

  const select = (id: string) => {
    if (value === undefined) setInner(id);
    onChange?.(id);
  };

  const measure = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const btn = el.querySelectorAll<HTMLButtonElement>(".mana-segmented-item")[activeIndex];
    if (!btn) return;
    setIndicatorStyle({ left: btn.offsetLeft, width: btn.offsetWidth });
  }, [activeIndex]);

  useLayoutEffect(() => {
    measure();
  }, [measure, items.length]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
    const enabled = items.filter((i) => !i.disabled);
    if (!enabled.length) return;
    e.preventDefault();
    const cur = enabled.findIndex((i) => i.id === selectedId);
    let nextIdx = cur;
    if (e.key === "ArrowRight") nextIdx = (cur + 1) % enabled.length;
    else if (e.key === "ArrowLeft") nextIdx = (cur - 1 + enabled.length) % enabled.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = enabled.length - 1;
    const target = enabled[nextIdx];
    if (target) {
      select(target.id);
      const idx = items.findIndex((i) => i.id === target.id);
      containerRef.current?.querySelectorAll<HTMLButtonElement>(".mana-segmented-item")[idx]?.focus();
    }
  };

  return (
    <div
      ref={containerRef}
      data-mana-component="segmented-control"
      data-variant={variant !== "default" ? variant : undefined}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className={className}
    >
      <span
        className="mana-segmented-indicator"
        aria-hidden="true"
        style={
          indicatorStyle
            ? {
                width: `${indicatorStyle.width}px`,
                transform: `translateX(${indicatorStyle.left - 4}px)`,
              }
            : {
                width: `calc((100% - 8px) / ${Math.max(1, items.length)})`,
                transform: `translateX(${activeIndex * 100}%)`,
              }
        }
      />
      {items.map((item) => {
        const selected = item.id === selectedId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            disabled={item.disabled}
            className="mana-segmented-item"
            onClick={() => select(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export interface FloatingActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  label?: React.ReactNode;
  collapsed?: boolean;
  variant?: "primary" | "secondary" | "critical";
  size?: "sm" | "md";
  position?: "inline" | "bottom-right" | "bottom-center";
}

export function FloatingActionButton({
  icon,
  label,
  collapsed = false,
  variant = "primary",
  size = "md",
  position = "inline",
  className,
  "aria-label": ariaLabel,
  ...rest
}: FloatingActionButtonProps) {
  const isCollapsed = collapsed || !label;
  return (
    <button
      type="button"
      data-mana-component="floating-action-button"
      data-variant={variant}
      data-size={size}
      data-position={position}
      data-collapsed={isCollapsed ? "true" : undefined}
      data-icon-only={!label ? "true" : undefined}
      aria-label={ariaLabel ?? (typeof label === "string" ? label : "Action")}
      className={className}
      {...rest}
    >
      {icon ?? <PlusSmallIcon size="md" />}
      {label && <span className="mana-fab-label">{label}</span>}
    </button>
  );
}

export interface TwinButtonsProps extends React.HTMLAttributes<HTMLDivElement> {
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
}

export function TwinButtons({ leading, trailing, children, className, ...rest }: TwinButtonsProps) {
  return (
    <div data-mana-component="twin-buttons" className={className} {...rest}>
      {children ?? (
        <>
          {leading}
          {trailing}
        </>
      )}
    </div>
  );
}

export interface NavigatorHeaderProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  avatar?: React.ReactNode;
  titleChevron?: boolean;
  statusDot?: boolean;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  leadingAction?: "back" | "close";
  backBadge?: number | string;
  onBack?: () => void;
  backLabel?: string;
  align?: "start" | "center";
  scrolled?: boolean;
  bordered?: boolean;
  translucent?: boolean;
  className?: string;
}

export function NavigatorHeader({
  title,
  subtitle,
  avatar,
  titleChevron = false,
  statusDot = false,
  leading,
  trailing,
  leadingAction = "back",
  backBadge,
  onBack,
  backLabel,
  align = "start",
  scrolled = false,
  bordered = false,
  translucent = false,
  className,
}: NavigatorHeaderProps) {
  const resolvedLabel = backLabel ?? (leadingAction === "close" ? "Close" : "Back");
  return (
    <header
      data-mana-component="navigator-header"
      data-align={align}
      data-scrolled={scrolled ? "true" : undefined}
      data-bordered={bordered ? "true" : undefined}
      data-translucent={translucent ? "true" : undefined}
      className={className}
    >
      <div className="mana-nav-header-side">
        {onBack && (
          <button type="button" className="mana-nav-header-action" aria-label={resolvedLabel} onClick={onBack}>
            {leadingAction === "close" ? <XSmallIcon size="md" /> : <ArrowLeftIcon size="sm" />}
            {backBadge != null && <span className="mana-nav-header-badge">{backBadge}</span>}
          </button>
        )}
        {leading}
      </div>
      <div className="mana-nav-header-center">
        {avatar}
        <div className="mana-nav-header-titles">
          {title && (
            <span className="mana-nav-header-title-row">
              <h1 className="mana-nav-header-title">{title}</h1>
              {titleChevron && <ChevronSmallRightIcon size="xs" color="icon-muted" />}
            </span>
          )}
          {subtitle && (
            <span className="mana-nav-header-subtitle">
              {statusDot && <span className="mana-nav-header-status-dot" aria-hidden="true" />}
              <span>{subtitle}</span>
            </span>
          )}
        </div>
      </div>
      <div className="mana-nav-header-side mana-nav-header-side--end">{trailing}</div>
    </header>
  );
}

export interface BottomTabItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  activeIcon?: React.ReactNode;
  badgeCount?: number;
  unread?: boolean;
  disabled?: boolean;
}

export interface BottomTabBarProps {
  items: readonly BottomTabItem[];
  activeId?: string;
  defaultActiveId?: string;
  onSelect?: (id: string) => void;
  variant?: "floating" | "docked";
  className?: string;
  "aria-label"?: string;
}

export function BottomTabBar({
  items,
  activeId,
  defaultActiveId,
  onSelect,
  variant = "floating",
  className,
  "aria-label": ariaLabel = "Primary navigation",
}: BottomTabBarProps) {
  const [inner, setInner] = useState(defaultActiveId ?? items[0]?.id ?? "");
  const current = activeId ?? inner;

  const handleSelect = (id: string) => {
    if (activeId === undefined) setInner(id);
    onSelect?.(id);
  };

  return (
    <nav
      data-mana-component="bottom-tab-bar"
      data-variant={variant}
      role="tablist"
      aria-label={ariaLabel}
      className={className}
    >
      {items.map((item) => {
        const selected = item.id === current;
        const badgeText = item.badgeCount && item.badgeCount > 99 ? "99+" : item.badgeCount;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={selected}
            disabled={item.disabled}
            className="mana-bottom-tab-item"
            onClick={() => handleSelect(item.id)}
          >
            <span className="mana-bottom-tab-icon-wrap">
              {selected && item.activeIcon ? item.activeIcon : item.icon}
              {item.badgeCount != null && item.badgeCount > 0 ? (
                <span className="mana-bottom-tab-badge" aria-label={`${item.badgeCount} unread`}>
                  {badgeText}
                </span>
              ) : item.unread ? (
                <span className="mana-bottom-tab-dot" aria-label="Unread" />
              ) : null}
            </span>
            <span className="mana-bottom-tab-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export const FloatingTabBar = BottomTabBar;

export interface AlertModalAction {
  id?: string;
  text: React.ReactNode;
  variant?: ButtonVariant;
  onPress?: () => void;
}

export interface AlertModalProps {
  open: boolean;
  onClose?: () => void;
  title: React.ReactNode;
  body?: React.ReactNode;
  align?: "center" | "start";
  actions?: AlertModalAction[];
  actionsDirection?: "column" | "row";
  dismissible?: boolean;
  contained?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function AlertModal({
  open,
  onClose,
  title,
  body,
  align = "center",
  actions = [{ text: "Okay", variant: "primary" }],
  actionsDirection = "column",
  dismissible = true,
  contained = false,
  className,
  children,
}: AlertModalProps) {
  const titleId = useId();
  const { mounted, exiting } = useAnimatedPresence(open, 300);
  if (!mounted) return null;

  const node = (
    <div
      className="mana-sheet-backdrop"
      data-contained={contained ? "true" : undefined}
      data-state={exiting ? "exit" : "enter"}
      style={{ alignItems: "center" }}
      onClick={(e) => {
        if (e.target === e.currentTarget && dismissible && !exiting) onClose?.();
      }}
    >
      <div
        data-mana-component="alert-modal"
        data-align={align !== "center" ? align : undefined}
        data-state={exiting ? "exit" : "enter"}
        role="alertdialog"
        aria-modal={contained ? undefined : true}
        aria-labelledby={titleId}
        className={className}
      >
        <h2 id={titleId} className="mana-alert-modal-title">
          {title}
        </h2>
        {body && <p className="mana-alert-modal-body">{body}</p>}
        {children}
        <div className="mana-alert-modal-actions" data-direction={actionsDirection}>
          {actions.map((act, idx) => (
            <Button
              key={act.id ?? idx}
              variant={act.variant ?? (idx === 0 ? "primary" : "secondary")}
              fullWidth
              text={act.text}
              onClick={() => {
                act.onPress?.();
                onClose?.();
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );

  if (contained || typeof document === "undefined") return node;
  return createPortal(node, document.body);
}

export interface StepModalStep {
  id: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  content: React.ReactNode;
  nextLabel?: React.ReactNode;
  canProceed?: boolean;
}

export interface StepModalProps {
  open: boolean;
  onClose?: () => void;
  onComplete?: () => void;
  steps: readonly StepModalStep[];
  stepIndex?: number;
  defaultStepIndex?: number;
  onStepChange?: (index: number) => void;
  backLabel?: React.ReactNode;
  finishLabel?: React.ReactNode;
  contained?: boolean;
  className?: string;
}

export function StepModal({
  open,
  onClose,
  onComplete,
  steps,
  stepIndex,
  defaultStepIndex = 0,
  onStepChange,
  backLabel = "Back",
  finishLabel = "Done",
  contained = false,
  className,
}: StepModalProps) {
  const { mounted, exiting } = useAnimatedPresence(open, 260);
  const [inner, setInner] = useState(defaultStepIndex);
  const currentIdx = Math.min(Math.max(0, stepIndex ?? inner), Math.max(0, steps.length - 1));
  const step = steps[currentIdx];
  const isFirst = currentIdx === 0;
  const isLast = currentIdx >= steps.length - 1;

  const [direction, setDirection] = useState<"forward" | "back">("forward");
  if (!mounted || !step) return null;

  const setStep = (idx: number) => {
    setDirection(idx > currentIdx ? "forward" : "back");
    if (stepIndex === undefined) setInner(idx);
    onStepChange?.(idx);
  };

  // Mirrors Discord mobile's StepModal: a full-screen modal whose header carries a back/close
  // button and a centered pill step indicator, with the primary action floating at the bottom.
  const node = (
    <div
      data-mana-component="step-modal"
      data-contained={contained ? "true" : undefined}
      data-state={exiting ? "exit" : "enter"}
      role="dialog"
      aria-modal={contained ? undefined : true}
      aria-label={typeof step.title === "string" ? step.title : "Steps"}
      className={className}
    >
      <div className="mana-step-modal-header">
        <button
          type="button"
          className="mana-nav-header-action"
          aria-label={isFirst ? "Close" : typeof backLabel === "string" ? backLabel : "Back"}
          onClick={() => (isFirst ? onClose?.() : setStep(currentIdx - 1))}
        >
          {isFirst ? <XSmallIcon size="md" /> : <ArrowLeftIcon size="md" />}
        </button>
        <div
          className="mana-step-indicator"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={currentIdx + 1}
          aria-label={`Step ${currentIdx + 1} of ${steps.length}`}
        >
          {steps.map((s, i) => (
            <span key={s.id} className="mana-step-pill" data-active={i === currentIdx ? "true" : undefined} />
          ))}
        </div>
      </div>
      <div key={step.id} className="mana-step-modal-content" data-direction={direction}>
        <h2 className="mana-step-modal-title">{step.title}</h2>
        {step.subtitle && <p className="mana-sheet-subtitle">{step.subtitle}</p>}
        {step.content}
      </div>
      <div className="mana-step-modal-floating">
        <Button
          variant="primary"
          fullWidth
          disabled={step.canProceed === false}
          text={step.nextLabel ?? (isLast ? finishLabel : "Next")}
          onClick={() => {
            if (isLast) {
              onComplete?.();
              onClose?.();
            } else {
              setStep(currentIdx + 1);
            }
          }}
        />
      </div>
    </div>
  );

  if (contained || typeof document === "undefined") return node;
  return createPortal(node, document.body);
}

export interface CoachmarkProps {
  title: React.ReactNode;
  body?: React.ReactNode;
  placement?: "top" | "bottom" | "none";
  variant?: "default" | "brand";
  primaryAction?: { label: React.ReactNode; onPress?: () => void };
  secondaryAction?: { label: React.ReactNode; onPress?: () => void };
  onDismiss?: () => void;
  className?: string;
}

export function Coachmark({
  title,
  body,
  placement = "bottom",
  variant = "default",
  primaryAction,
  secondaryAction,
  onDismiss,
  className,
}: CoachmarkProps) {
  return (
    <div
      data-mana-component="coachmark"
      data-placement={placement !== "none" ? placement : undefined}
      data-variant={variant !== "default" ? variant : undefined}
      role="status"
      className={className}
    >
      {placement !== "none" && <span className="mana-coachmark-caret" aria-hidden="true" />}
      <div className="mana-coachmark-header">
        <h3 className="mana-coachmark-title">{title}</h3>
        {onDismiss && (
          <button
            type="button"
            className="mana-nav-header-action"
            style={{ width: 28, height: 28, minWidth: 28, padding: 0, color: "inherit" }}
            aria-label="Dismiss"
            onClick={onDismiss}
          >
            <XSmallIcon size="xs" />
          </button>
        )}
      </div>
      {body && <p className="mana-coachmark-body">{body}</p>}
      {(primaryAction || secondaryAction) && (
        <div className="mana-coachmark-actions">
          {secondaryAction && (
            <Button
              size="sm"
              variant={variant === "brand" ? "overlay-secondary" : "secondary"}
              text={secondaryAction.label}
              onClick={secondaryAction.onPress}
            />
          )}
          {primaryAction && (
            <Button
              size="sm"
              variant={variant === "brand" ? "overlay-primary" : "primary"}
              text={primaryAction.label}
              onClick={primaryAction.onPress}
            />
          )}
        </div>
      )}
    </div>
  );
}

export interface SplitTextInputProps {
  /** Text shown in the leading segment (e.g. a country code), separated from the field by a 1px strong border. */
  leadingText?: React.ReactNode;
  /** Makes the leading segment pressable (e.g. to open a picker). */
  onLeadingPress?: () => void;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  type?: React.HTMLInputTypeAttribute;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  label?: React.ReactNode;
  error?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

/** Discord mobile SplitTextInput: a text field whose leading text segment is split off by a strong border. */
export function SplitTextInput({
  leadingText,
  onLeadingPress,
  value,
  defaultValue = "",
  onChange,
  placeholder,
  type = "text",
  inputMode,
  label,
  error,
  disabled = false,
  className,
  "aria-label": ariaLabel,
}: SplitTextInputProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const Leading = onLeadingPress ? "button" : "span";

  return (
    <div
      data-mana-component="split-text-input"
      data-error={error ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      className={className}
    >
      {label && <span className="mana-table-row-group-header">{label}</span>}
      <div className="mana-split-input-row">
        {leadingText != null && leadingText !== "" && (
          <Leading
            className="mana-split-input-leading"
            {...(onLeadingPress ? { type: "button" as const, onClick: onLeadingPress, disabled } : {})}
          >
            {leadingText}
          </Leading>
        )}
        <input
          className="mana-split-input-field"
          type={type}
          inputMode={inputMode}
          value={current}
          placeholder={placeholder}
          disabled={disabled}
          aria-label={ariaLabel ?? (typeof label === "string" ? label : undefined)}
          aria-invalid={error ? true : undefined}
          onChange={(e) => {
            if (value === undefined) setInner(e.target.value);
            onChange?.(e.target.value);
          }}
        />
      </div>
      {error && <span className="mana-table-row-group-helper">{error}</span>}
    </div>
  );
}

export interface PileItem {
  id: string;
  name: string;
  src?: string;
  color?: string;
}

export interface AvatarPileProps {
  items: readonly PileItem[];
  max?: number;
  size?: number;
  shape?: "circle" | "guild";
  cutoutColor?: string;
  className?: string;
}

export function AvatarPile({
  items,
  max = 4,
  size = 32,
  shape = "circle",
  cutoutColor,
  className,
}: AvatarPileProps) {
  const visible = items.slice(0, max);
  const overflow = Math.max(0, items.length - visible.length);

  return (
    <div
      data-mana-component={shape === "guild" ? "guild-icon-pile" : "avatar-pile"}
      className={className}
      style={
        {
          "--mana-pile-size": `${size}px`,
          "--mana-pile-gap": `${size <= 40 ? 2 : 3}px`,
          "--mana-pile-overflow-pad": `${size >= 32 ? 8 : 4}px`,
          "--mana-pile-overflow-font": `${size <= 16 ? 10 : size <= 24 ? 12 : size <= 30 ? 14 : size <= 48 ? 16 : 18}px`,
          ...(cutoutColor ? { "--mana-pile-cutout": cutoutColor } : {}),
        } as React.CSSProperties
      }
      aria-label={`${items.length} ${shape === "guild" ? "servers" : "users"}`}
    >
      {visible.map((item) => (
        <span
          key={item.id}
          className="mana-pile-item"
          title={item.name}
          style={item.color ? { background: item.color, color: "#fff" } : undefined}
        >
          {item.src ? <img src={item.src} alt={item.name} /> : item.name.slice(0, 2).toUpperCase()}
        </span>
      ))}
      {overflow > 0 && <span className="mana-pile-item mana-pile-overflow">+{overflow}</span>}
    </div>
  );
}

export function GuildIconPile(props: Omit<AvatarPileProps, "shape">) {
  return <AvatarPile {...props} shape="guild" />;
}

export interface MobileChatInputProps {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  replyingTo?: string;
  onCancelReply?: () => void;
  /** Reply mention state; shows the "@ ON/OFF" toggle in the context bar when `onToggleReplyMention` is set. */
  replyMention?: boolean;
  onToggleReplyMention?: () => void;
  /** Floating layout (refresh): input floats over the messages with a scrim gradient behind it. */
  floating?: boolean;
  onChange?: (value: string) => void;
  onSend?: (value: string) => void;
  onAttachPress?: () => void;
  leadingAccessory?: React.ReactNode;
  trailingAccessory?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export function MobileChatInput({
  value,
  defaultValue = "",
  placeholder = "Message #general",
  replyingTo,
  onCancelReply,
  replyMention = true,
  onToggleReplyMention,
  floating = false,
  onChange,
  onSend,
  onAttachPress,
  leadingAccessory,
  trailingAccessory,
  disabled = false,
  className,
}: MobileChatInputProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const hasText = current.trim().length > 0;
  const canSend = !disabled && hasText;

  const setVal = (next: string) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  const submit = () => {
    if (!canSend) return;
    const text = current.trim();
    onSend?.(text);
    if (value === undefined) setInner("");
  };

  return (
    <div data-mana-component="mobile-chat-input" data-floating={floating ? "true" : undefined} className={className}>
      {replyingTo && (
        <div className="mana-mobile-chat-context">
          <span className="mana-mobile-chat-context-text">Replying to {replyingTo}</span>
          <span className="mana-mobile-chat-context-actions">
            {onToggleReplyMention && (
              <button
                type="button"
                className="mana-mobile-chat-mention"
                data-active={replyMention ? "true" : undefined}
                role="checkbox"
                aria-checked={replyMention}
                aria-label="Mention author"
                onClick={onToggleReplyMention}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M12 2a10 10 0 1 0 5.2 18.5 1 1 0 0 0-1-1.7A8 8 0 1 1 20 12v1a2 2 0 0 1-4 0V8a1 1 0 0 0-2 0 4 4 0 1 0 1 5.9A4 4 0 0 0 22 13v-1A10 10 0 0 0 12 2Zm0 12a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z"
                  />
                </svg>
                {replyMention ? "ON" : "OFF"}
              </button>
            )}
            {onToggleReplyMention && onCancelReply && <span className="mana-mobile-chat-context-divider" aria-hidden="true" />}
            {onCancelReply && (
              <button type="button" className="mana-mobile-chat-context-close" aria-label="Cancel reply" onClick={onCancelReply}>
                <XSmallIcon size="xs" />
              </button>
            )}
          </span>
        </div>
      )}
      <div className="mana-mobile-chat-pill">
        {leadingAccessory ?? (
          <button
            type="button"
            className="mana-mobile-chat-icon-btn"
            aria-label="Add attachment"
            disabled={disabled}
            onClick={onAttachPress}
          >
            <PlusSmallIcon size="md" />
          </button>
        )}
        <input
          type="text"
          className="mana-mobile-chat-field"
          placeholder={placeholder}
          value={current}
          disabled={disabled}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
        />
        {hasText ? (
          <button
            type="button"
            className={cx("mana-mobile-chat-icon-btn", "mana-mobile-chat-send-btn")}
            aria-label="Send message"
            disabled={!canSend}
            onClick={submit}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2 .01 7Z" fill="currentColor" />
            </svg>
          </button>
        ) : (
          trailingAccessory ?? (
            <button
              type="button"
              className="mana-mobile-chat-icon-btn"
              aria-label="Send message"
              disabled
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2 .01 7Z" fill="currentColor" />
              </svg>
            </button>
          )
        )}
      </div>
    </div>
  );
}

export interface MobileDrawerProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  drawer: React.ReactNode;
  side?: "left" | "right";
  edgeWidth?: number;
  width?: number | string;
  className?: string;
  children?: React.ReactNode;
}

export function MobileDrawer({
  open,
  onOpenChange,
  drawer,
  side = "left",
  edgeWidth = 40,
  width,
  className,
  children,
}: MobileDrawerProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [dragProgress, setDragProgress] = useState<number | null>(null);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    const surface = rootRef.current;
    if (!surface) return;
    return attachHorizontalDrawerDrag(surface, {
      getDrawerWidth: () => panelRef.current?.getBoundingClientRect().width || 300,
      isOpen: () => openRef.current,
      side,
      edgeWidth,
      onDragStart: () => setDragging(true),
      onDragProgress: (p) => setDragProgress(p),
      onDragEnd: (shouldOpen) => {
        setDragging(false);
        setDragProgress(null);
        if (shouldOpen !== openRef.current) onOpenChange?.(shouldOpen);
      },
    });
  }, [side, edgeWidth, onOpenChange]);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange?.(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const progress = dragProgress ?? (open ? 1 : 0);
  const translatePct = side === "left" ? (progress - 1) * 100 : (1 - progress) * 100;
  const interactiveScrim = progress > 0.01;

  return (
    <div
      ref={rootRef}
      data-mana-component="mobile-drawer"
      className={className}
      style={
        width !== undefined
          ? ({ "--mana-drawer-width": typeof width === "number" ? `${width}px` : width } as React.CSSProperties)
          : undefined
      }
    >
      <div className="mana-mobile-drawer-content">{children}</div>
      <div
        className="mana-mobile-drawer-scrim"
        data-dragging={dragging ? "true" : undefined}
        aria-hidden={!interactiveScrim}
        style={{
          opacity: progress,
          pointerEvents: interactiveScrim ? "auto" : "none",
        }}
        onClick={() => onOpenChange?.(false)}
      />
      <aside
        ref={panelRef}
        className="mana-mobile-drawer-panel"
        data-side={side}
        data-dragging={dragging ? "true" : undefined}
        aria-hidden={!open && !dragging}
        style={{ transform: `translateX(${translatePct}%)` }}
      >
        {drawer}
      </aside>
    </div>
  );
}


export type NavigationPresentation = "card" | "modal" | "fade";

export interface NavigationStackEntry<P = Record<string, unknown>> {
  key: string;
  id: string;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  presentation?: NavigationPresentation;
  params?: P;
}

export interface NavigationScreenConfig<P = Record<string, unknown>> {
  title?: React.ReactNode | ((params: P) => React.ReactNode);
  subtitle?: React.ReactNode | ((params: P) => React.ReactNode);
  presentation?: NavigationPresentation;
  header?: React.ReactNode | null | ((props: { entry: NavigationStackEntry<P>; pop: () => void; canGoBack: boolean }) => React.ReactNode);
  headerAlign?: "start" | "center";
  headerBordered?: boolean;
  headerTrailing?: React.ReactNode | ((params: P) => React.ReactNode);
  render: (params: P, nav: NavigationStackContextValue) => React.ReactNode;
}

export interface NavigationStackContextValue {
  stack: readonly NavigationStackEntry[];
  depth: number;
  canGoBack: boolean;
  push: <P = Record<string, unknown>>(
    id: string,
    params?: P,
    options?: { title?: React.ReactNode; subtitle?: React.ReactNode; presentation?: NavigationPresentation },
  ) => void;
  pop: () => void;
  popToRoot: () => void;
  replace: <P = Record<string, unknown>>(
    id: string,
    params?: P,
    options?: { title?: React.ReactNode; subtitle?: React.ReactNode; presentation?: NavigationPresentation },
  ) => void;
}

const NavigationStackContext = createContext<NavigationStackContextValue | null>(null);

export function useNavigationStack(): NavigationStackContextValue {
  const ctx = useContext(NavigationStackContext);
  if (!ctx) {
    throw new Error("useNavigationStack must be used inside a <NavigationStack>");
  }
  return ctx;
}

export interface NavigatorScreenProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  ref?: React.Ref<HTMLDivElement>;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  presentation?: NavigationPresentation;
  header?: React.ReactNode | null;
  headerAlign?: "start" | "center";
  headerBordered?: boolean;
  headerTrailing?: React.ReactNode;
  onBack?: () => void;
  canGoBack?: boolean;
  children?: React.ReactNode;
}

export function NavigatorScreen({
  title,
  subtitle,
  presentation = "card",
  header,
  headerAlign = "start",
  headerBordered = true,
  headerTrailing,
  onBack,
  canGoBack = false,
  className,
  children,
  ...rest
}: NavigatorScreenProps) {
  const showDefaultHeader = header === undefined && (title != null || subtitle != null || canGoBack);
  return (
    <div
      data-mana-component="navigator-screen"
      data-presentation={presentation}
      className={className}
      {...rest}
    >
      {header !== undefined ? (
        header
      ) : showDefaultHeader ? (
        <NavigatorHeader
          title={title}
          subtitle={subtitle}
          align={headerAlign}
          bordered={headerBordered}
          leadingAction={presentation === "modal" ? "close" : "back"}
          onBack={canGoBack ? onBack : undefined}
          trailing={headerTrailing}
        />
      ) : null}
      <div className="mana-nav-screen-body">{children}</div>
    </div>
  );
}

interface ExitingStackEntry {
  entry: NavigationStackEntry;
  fromSwipeProgress?: number;
  swipeVelocityX?: number;
}

export interface NavigationStackProps {
  screens: Record<string, NavigationScreenConfig<any>>;
  initialScreen: string;
  initialParams?: Record<string, unknown>;
  stack?: readonly NavigationStackEntry[];
  onStackChange?: (next: NavigationStackEntry[]) => void;
  gestureEnabled?: boolean;
  gestureResponseDistance?: number;
  syncHistory?: boolean;
  className?: string;
}

let navEntrySeq = 0;

export function NavigationStack({
  screens,
  initialScreen,
  initialParams,
  stack: controlledStack,
  onStackChange,
  gestureEnabled = true,
  gestureResponseDistance = 50,
  syncHistory = false,
  className,
}: NavigationStackProps) {
  const [innerStack, setInnerStack] = useState<NavigationStackEntry[]>(() => [
    { key: `nav-${++navEntrySeq}`, id: initialScreen, params: initialParams },
  ]);
  const stack = controlledStack ?? innerStack;

  const [enteringKey, setEnteringKey] = useState<string | null>(null);
  const [exiting, setExiting] = useState<ExitingStackEntry | null>(null);
  const [returning, setReturning] = useState<{
    key: string;
    fromProgress: number;
    velocityX: number;
  } | null>(null);
  const [swiping, setSwiping] = useState(false);
  const [swipeProgress, setSwipeProgress] = useState(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const screenNodesRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stackRef = useRef(stack);
  stackRef.current = stack;

  const commitStack = useCallback(
    (next: NavigationStackEntry[]) => {
      if (controlledStack === undefined) setInnerStack(next);
      onStackChange?.(next);
    },
    [controlledStack, onStackChange],
  );

  const clearExit = useCallback((expectedKey?: string) => {
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    setExiting((prev) => {
      if (expectedKey && prev?.entry.key !== expectedKey) return prev;
      return null;
    });
    setReturning(null);
  }, []);

  const scheduleClearExit = useCallback(
    (key: string, ms = NAV_SPRING.duration + 60) => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      exitTimerRef.current = setTimeout(() => {
        clearExit(key);
      }, ms);
    },
    [clearExit],
  );

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  const push = useCallback(
    <P = Record<string, unknown>>(
      id: string,
      params?: P,
      options?: { title?: React.ReactNode; subtitle?: React.ReactNode; presentation?: NavigationPresentation },
    ) => {
      const entry: NavigationStackEntry = {
        key: `nav-${++navEntrySeq}`,
        id,
        params: params as Record<string, unknown> | undefined,
        title: options?.title,
        subtitle: options?.subtitle,
        presentation: options?.presentation,
      };
      clearExit();
      setEnteringKey(entry.key);
      commitStack([...stackRef.current, entry]);
      if (syncHistory && typeof window !== "undefined") {
        window.history.pushState({ manaNavKey: entry.key }, "");
      }
    },
    [clearExit, commitStack, syncHistory],
  );

  const popInternal = useCallback(
    (swipeMeta?: { progress: number; velocityX: number }) => {
      const curr = stackRef.current;
      if (curr.length <= 1) return;
      const popped = curr[curr.length - 1];
      const nextTop = curr[curr.length - 2];
      setEnteringKey(null);
      setExiting({
        entry: popped,
        fromSwipeProgress: swipeMeta?.progress,
        swipeVelocityX: swipeMeta?.velocityX,
      });
      setReturning(
        swipeMeta && nextTop
          ? { key: nextTop.key, fromProgress: swipeMeta.progress, velocityX: swipeMeta.velocityX }
          : null,
      );
      commitStack(curr.slice(0, -1));
      scheduleClearExit(popped.key);
    },
    [commitStack, scheduleClearExit],
  );

  const pop = useCallback(() => {
    popInternal();
  }, [popInternal]);

  const popToRoot = useCallback(() => {
    const curr = stackRef.current;
    if (curr.length <= 1) return;
    const popped = curr[curr.length - 1];
    setEnteringKey(null);
    setReturning(null);
    setExiting({ entry: popped });
    commitStack([curr[0]]);
    scheduleClearExit(popped.key);
  }, [commitStack, scheduleClearExit]);

  const replace = useCallback(
    <P = Record<string, unknown>>(
      id: string,
      params?: P,
      options?: { title?: React.ReactNode; subtitle?: React.ReactNode; presentation?: NavigationPresentation },
    ) => {
      const curr = stackRef.current;
      const entry: NavigationStackEntry = {
        key: `nav-${++navEntrySeq}`,
        id,
        params: params as Record<string, unknown> | undefined,
        title: options?.title,
        subtitle: options?.subtitle,
        presentation: options?.presentation,
      };
      setEnteringKey(entry.key);
      commitStack([...curr.slice(0, -1), entry]);
    },
    [commitStack],
  );

  useEffect(() => {
    if (!syncHistory || typeof window === "undefined") return;
    const onPopState = () => {
      if (stackRef.current.length > 1) popInternal();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [syncHistory, popInternal]);

  const topEntry = stack[stack.length - 1];
  const topConfig = topEntry ? screens[topEntry.id] : undefined;
  const topPresentation: NavigationPresentation = topEntry?.presentation ?? topConfig?.presentation ?? "card";

  useEffect(() => {
    const surface = rootRef.current;
    if (!surface || !gestureEnabled) return;
    return attachStackSwipeBack(surface, {
      getWidth: () => surface.getBoundingClientRect().width || 390,
      canSwipeBack: () => {
        const curr = stackRef.current;
        if (curr.length <= 1) return false;
        const top = curr[curr.length - 1];
        const pres = top.presentation ?? screens[top.id]?.presentation ?? "card";
        return pres === "card";
      },
      edgeWidth: gestureResponseDistance,
      onSwipeStart: () => {
        setEnteringKey(null);
        setReturning(null);
        setSwiping(true);
      },
      onSwipeProgress: (p) => setSwipeProgress(p),
      onSwipeEnd: (shouldPop, velocityX, progress) => {
        setSwiping(false);
        setSwipeProgress(0);
        if (shouldPop) {
          popInternal({ progress, velocityX });
        }
      },
    });
  }, [gestureEnabled, gestureResponseDistance, screens, popInternal]);

  useLayoutEffect(() => {
    if (!exiting) return;
    const el = screenNodesRef.current.get(exiting.entry.key);
    if (!el) return;
    const key = exiting.entry.key;
    const rtl =
      rootRef.current && typeof getComputedStyle !== "undefined"
        ? getComputedStyle(rootRef.current).direction === "rtl"
        : false;
    if (exiting.fromSwipeProgress !== undefined) {
      return settleStackExit(el, {
        fromProgress: exiting.fromSwipeProgress,
        velocityX: exiting.swipeVelocityX,
        width: rootRef.current?.getBoundingClientRect().width,
        rtl,
        onDone: () => clearExit(key),
      });
    }
    const onAnimEnd = (e: AnimationEvent) => {
      if (e.target === el) clearExit(key);
    };
    el.addEventListener("animationend", onAnimEnd);
    return () => el.removeEventListener("animationend", onAnimEnd);
  }, [exiting, clearExit]);

  useLayoutEffect(() => {
    if (!returning) return;
    const el = screenNodesRef.current.get(returning.key);
    if (!el) return;
    const rtl =
      rootRef.current && typeof getComputedStyle !== "undefined"
        ? getComputedStyle(rootRef.current).direction === "rtl"
        : false;
    return settleStackReturn(el, {
      fromProgress: returning.fromProgress,
      velocityX: returning.velocityX,
      width: rootRef.current?.getBoundingClientRect().width,
      rtl,
    });
  }, [returning]);

  const ctxValue: NavigationStackContextValue = {
    stack,
    depth: stack.length,
    canGoBack: stack.length > 1,
    push,
    pop,
    popToRoot,
    replace,
  };

  const renderScreenEntry = (
    entry: NavigationStackEntry,
    layer: "top" | "under" | "hidden" | "exiting",
    index: number,
  ) => {
    const cfg = screens[entry.id];
    if (!cfg) return null;
    const params = entry.params ?? {};
    const presentation: NavigationPresentation = entry.presentation ?? cfg.presentation ?? "card";
    const resolvedTitle = entry.title ?? (typeof cfg.title === "function" ? cfg.title(params) : cfg.title);
    const resolvedSubtitle = entry.subtitle ?? (typeof cfg.subtitle === "function" ? cfg.subtitle(params) : cfg.subtitle);
    const resolvedTrailing = typeof cfg.headerTrailing === "function" ? cfg.headerTrailing(params) : cfg.headerTrailing;
    const canGoBack = layer === "exiting" || index > 0;
    const customHeader =
      typeof cfg.header === "function" ? cfg.header({ entry, pop, canGoBack }) : cfg.header;

    const isSwipingTop = swiping && layer === "top";
    const isSwipingUnder = swiping && layer === "under";

    let screenStyle: React.CSSProperties | undefined;
    let scrimStyle: React.CSSProperties | undefined;

    if (isSwipingTop) {
      screenStyle = { transform: `translateX(${swipeProgress * 100}%)` };
    } else if (isSwipingUnder) {
      screenStyle = { transform: `translateX(${-30 * (1 - swipeProgress)}%)` };
      scrimStyle = { opacity: Math.max(0, (1 - swipeProgress) * NAV_SCRIM_OPACITY) };
    }

    const isEntering = layer === "top" && enteringKey === entry.key && index > 0;
    const inertProps = layer !== "top" ? ({ "aria-hidden": true } as const) : undefined;

    return (
      <NavigatorScreen
        key={entry.key}
        title={resolvedTitle}
        subtitle={resolvedSubtitle}
        presentation={presentation}
        header={customHeader}
        headerAlign={cfg.headerAlign}
        headerBordered={cfg.headerBordered}
        headerTrailing={resolvedTrailing}
        canGoBack={canGoBack}
        onBack={layer === "exiting" ? undefined : pop}
        ref={(el: HTMLDivElement | null) => {
          if (el) screenNodesRef.current.set(entry.key, el);
          else screenNodesRef.current.delete(entry.key);
        }}
        data-layer={layer}
        data-entering={isEntering ? "true" : undefined}
        data-has-shadow={(index > 0 || layer === "exiting") && presentation === "card" ? "true" : undefined}
        data-under-presentation={layer === "under" ? topPresentation : undefined}
        data-swiping={isSwipingTop || isSwipingUnder ? "true" : undefined}
        style={screenStyle}
        {...inertProps}
      >
        {cfg.render(params, ctxValue)}
        {layer === "under" && <div className="mana-nav-screen-scrim" style={scrimStyle} aria-hidden="true" />}
      </NavigatorScreen>
    );
  };

  // Keep the exiting screen in the same keyed list so React preserves the DOM subtree
  // (no frame flash or scroll reset on finger lift).
  const renderedEntries = exiting ? [...stack, exiting.entry] : stack;

  return (
    <NavigationStackContext.Provider value={ctxValue}>
      <div
        ref={rootRef}
        data-mana-component="navigation-stack"
        data-swiping={swiping ? "true" : undefined}
        className={className}
      >
        {renderedEntries.map((entry, idx) => {
          const isExiting = exiting !== null && entry.key === exiting.entry.key;
          const layer = isExiting
            ? "exiting"
            : idx === stack.length - 1
              ? "top"
              : idx === stack.length - 2
                ? "under"
                : "hidden";
          return renderScreenEntry(entry, layer, idx);
        })}
      </div>
    </NavigationStackContext.Provider>
  );
}
