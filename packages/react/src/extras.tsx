import React, { cloneElement, createContext, useContext, useEffect, useRef, useState } from "react";
import { cx, type Placement } from "@mana/core";
import { FloatingLayer, Text } from "./primitives";
import { Checkbox } from "./inputs";
import { CheckmarkSmallBoldIcon, ChevronSmallDownIcon, ChevronSmallUpIcon } from "./icons";

export const SpinnerTypes = {
  WANDERING_CUBES: "wanderingCubes",
  CHASING_DOTS: "chasingDots",
  PULSING_ELLIPSIS: "pulsingEllipsis",
  SPINNING_CIRCLE: "spinningCircle",
  SPINNING_CIRCLE_SIMPLE: "spinningCircleSimple",
  LOW_MOTION: "lowMotion",
} as const;
export type SpinnerType = (typeof SpinnerTypes)[keyof typeof SpinnerTypes];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof matchMedia === "undefined") return;
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(q.matches);
    const onChange = () => setReduced(q.matches);
    q.addEventListener("change", onChange);
    return () => q.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: SpinnerType;
  animated?: boolean;
  itemClassName?: string;
}

export function Spinner({
  type = "wanderingCubes",
  animated = true,
  className,
  itemClassName,
  "aria-label": ariaLabel = "Loading",
  ...props
}: SpinnerProps) {
  const reduced = usePrefersReducedMotion();
  const t: SpinnerType = reduced && (type === "wanderingCubes" || type === "chasingDots") ? "lowMotion" : type;
  const common = {
    className: cx("mana-spinner", className),
    "data-type": t,
    "data-static": animated ? undefined : "",
    role: "img",
    "aria-label": ariaLabel,
    ...props,
  };
  if (t === "spinningCircle" || t === "spinningCircleSimple") {
    const path = (n: string) => <circle className={cx("mana-spinner-path", n, itemClassName)} cx="50" cy="50" r="20" />;
    return (
      <div {...common}>
        <div className="mana-spinner-inner">
          <svg className="mana-spinner-circular" viewBox="25 25 50 50">
            {t === "spinningCircle" && (
              <>
                {path("mana-spinner-path-3")}
                {path("mana-spinner-path-2")}
              </>
            )}
            {path("")}
          </svg>
        </div>
      </div>
    );
  }
  const item = cx("mana-spinner-item", itemClassName);
  const threeDots = t === "pulsingEllipsis" || t === "lowMotion";
  return (
    <div {...common}>
      <span className="mana-spinner-inner">
        <span className={item} />
        <span className={item} />
        {threeDots && <span className={item} />}
      </span>
    </div>
  );
}

export function Divider({ className, gap }: { className?: string; gap?: number | string }) {
  return <hr className={cx("mana-divider", className)} style={{ marginTop: gap, marginBottom: gap }} />;
}

export const CardTypes = {
  PRIMARY: "primary",
  DANGER: "danger",
  WARNING: "warning",
  SUCCESS: "success",
  BRAND: "brand",
  CUSTOM: "custom",
} as const;
export type CardType = (typeof CardTypes)[keyof typeof CardTypes];
type CardPadding =
  | number
  | string
  | { top?: number | string; right?: number | string; bottom?: number | string; left?: number | string };

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: CardType;
  outline?: boolean;
  padding?: CardPadding;
}

const sp = (v: number | string | undefined) => (v != null ? `var(--space-${v})` : undefined);

export function Card({ type = "primary", outline = false, padding, className, style, ...rest }: CardProps) {
  const pad: React.CSSProperties | undefined =
    padding == null
      ? undefined
      : typeof padding === "object"
        ? {
            paddingTop: sp(padding.top),
            paddingRight: sp(padding.right),
            paddingBottom: sp(padding.bottom),
            paddingLeft: sp(padding.left),
          }
        : { padding: sp(padding) };
  return (
    <div
      className={cx("mana-card", className)}
      data-type={type}
      data-outline={outline ? "" : undefined}
      style={{ ...pad, ...style }}
      {...rest}
    />
  );
}

export function isInternalHref(href: string): boolean {
  // eslint-disable-next-line no-control-regex
  const url = href.replace(/[\t\n\r]/g, "").replace(/^[\u0000- ]+/, "");
  const first = url.charAt(0);
  if (first === "#" || first === "?" || first === ".") return true;
  if (first === "/" || first === "\\") {
    const second = url.charAt(1);
    return second !== "/" && second !== "\\";
  }
  return false;
}

export interface AnchorProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  underlineOnHover?: boolean;
}

export function Anchor({ underlineOnHover = true, href, rel, target, className, ...props }: AnchorProps) {
  const external = href != null && !isInternalHref(href);
  return (
    <a
      {...props}
      href={href}
      rel={external ? (rel ?? "noreferrer noopener") : rel}
      target={external ? (target ?? "_blank") : target}
      className={cx("mana-anchor", !underlineOnHover && "mana-anchor-underline", className)}
    />
  );
}

export const BadgeShapes = {
  ROUND: "round",
  ROUND_LEFT: "round-left",
  ROUND_RIGHT: "round-right",
  SQUARE: "square",
} as const;
export type BadgeShape = (typeof BadgeShapes)[keyof typeof BadgeShapes];

export const getBadgeWidthForValue = (value: number) => (value < 10 ? 16 : value < 100 ? 22 : 30);
export const getBadgeCountString = (count: number) => (count < 1000 ? `${count}` : `${Math.min(Math.floor(count / 1000), 9)}k+`);

export interface NumberBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  count: number;
  color?: string;
  disableColor?: boolean;
  shape?: BadgeShape;
  renderBadgeCount?: (count: number) => string;
}

export function NumberBadge({
  count,
  color = "var(--badge-notification-background)",
  disableColor = false,
  shape = "round",
  renderBadgeCount = getBadgeCountString,
  className,
  style,
  ...props
}: NumberBadgeProps) {
  return (
    <Text
      variant="body-xs/semibold"
      tag="span"
      color="none"
      className={cx("mana-number-badge", className)}
      data-shape={shape}
      style={{ backgroundColor: disableColor ? undefined : color, width: getBadgeWidthForValue(count), ...style }}
      {...props}
    >
      {renderBadgeCount(count)}
    </Text>
  );
}

export const ProgressCircleStrokeSizes = { XSMALL: 0.8, SMALL: 1, MEDIUM: 2, LARGE: 4 } as const;

export interface ProgressCircleProps {
  percent: number;
  strokeSize?: number;
  colorOverride?: string;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  "aria-label"?: string;
}

export function ProgressCircle({
  percent,
  strokeSize = 2,
  colorOverride,
  children,
  className,
  style,
  "aria-label": ariaLabel,
}: ProgressCircleProps) {
  const SIZE = 20;
  const pct = Math.min(Math.max(percent, 0), 100);
  const r = (SIZE - strokeSize) / 2;
  const c = r * Math.PI * 2;
  return (
    <div
      className={cx("mana-progress-circle", className)}
      style={style}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label={ariaLabel}
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="mana-progress-circle-svg">
        <circle className="mana-progress-circle-background" cx={SIZE / 2} cy={SIZE / 2} r={(SIZE - strokeSize * 2) / 2} />
        <circle
          className="mana-progress-circle-progress"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={r}
          strokeWidth={`${strokeSize}px`}
          strokeLinecap="round"
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          stroke={colorOverride ?? "currentColor"}
          style={{ strokeDasharray: c, strokeDashoffset: (1 - pct / 100) * c }}
        />
      </svg>
      {children != null && <div className="mana-progress-circle-overlay">{children}</div>}
    </div>
  );
}

export interface ScrollerProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "vertical" | "horizontal" | "auto";
  variant?: "thin" | "auto" | "none";
  fade?: boolean;
  ref?: React.Ref<HTMLDivElement>;
}

export function Scroller({ orientation = "vertical", variant = "thin", fade = false, className, ...props }: ScrollerProps) {
  return (
    <div
      className={cx("mana-scroller", className)}
      data-orientation={orientation}
      data-variant={variant}
      data-fade={fade ? "" : undefined}
      {...props}
    />
  );
}

export interface SortDescriptor {
  column: string;
  direction: "ascending" | "descending";
}
const TableSortContext = createContext<{
  sortDescriptor: SortDescriptor | null;
  onSortChange: ((d: SortDescriptor) => void) | null;
}>({ sortDescriptor: null, onSortChange: null });

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  sortDescriptor?: SortDescriptor | null;
  onSortChange?: (d: SortDescriptor) => void;
  stickyHeader?: boolean;
  containerClassName?: string;
}

export function Table({ sortDescriptor, onSortChange, stickyHeader = false, containerClassName, className, children, ...rest }: TableProps) {
  return (
    <div className={cx("mana-table-container", containerClassName)} data-sticky-header={stickyHeader ? "" : undefined}>
      <table {...rest} className={cx("mana-table", className)}>
        <TableSortContext.Provider value={{ sortDescriptor: sortDescriptor ?? null, onSortChange: onSortChange ?? null }}>
          {children}
        </TableSortContext.Provider>
      </table>
    </div>
  );
}

export function TableHeader({ className, ...rest }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <thead {...rest} className={cx("mana-table-header", className)} />;
}

export function TableBody({ className, ...rest }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody {...rest} className={cx("mana-table-body", className)} />;
}

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean;
}

export function TableRow({ selected = false, className, onClick, ...rest }: TableRowProps) {
  return (
    <tr
      {...rest}
      onClick={onClick}
      className={cx("mana-table-row", className)}
      aria-selected={selected || undefined}
      data-selected={selected ? "" : undefined}
      data-interactive={onClick != null ? "" : undefined}
    />
  );
}

export interface TableColumnProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  sortKey?: string;
}

export function TableColumn({ sortKey, children, className, ...rest }: TableColumnProps) {
  const { sortDescriptor, onSortChange } = useContext(TableSortContext);
  const sortable = sortKey != null && onSortChange != null;
  const sorted = sortable && sortDescriptor?.column === sortKey;
  const direction = sorted ? sortDescriptor!.direction : undefined;
  return (
    <th
      {...rest}
      scope="col"
      className={cx("mana-table-column", className)}
      aria-sort={sortable ? (direction ?? "none") : undefined}
      data-sortable={sortable ? "" : undefined}
      data-sorted={sorted ? "" : undefined}
    >
      {sortable ? (
        <button
          type="button"
          className="mana-table-sort-button"
          onClick={() => onSortChange!({ column: sortKey!, direction: direction === "ascending" ? "descending" : "ascending" })}
        >
          <span className="mana-table-column-label">{children}</span>
          {direction === "ascending" && <ChevronSmallUpIcon size="xxs" className="mana-table-sort-icon" />}
          {direction === "descending" && <ChevronSmallDownIcon size="xxs" className="mana-table-sort-icon" />}
        </button>
      ) : (
        <span className="mana-table-column-label">{children}</span>
      )}
    </th>
  );
}

export function TableCell({ className, ...rest }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return <td {...rest} className={cx("mana-table-cell", className)} />;
}

const MenuContext = createContext<{ close: (restoreFocus: boolean) => void } | null>(null);
const ITEM_SELECTOR = '[role^="menuitem"]:not([aria-disabled="true"])';

export interface MenuProps {
  trigger: React.ReactElement<any>;
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Placement;
  "aria-label"?: string;
  className?: string;
}

export function Menu({
  trigger,
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom-start",
  "aria-label": ariaLabel,
  className,
}: MenuProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const triggerEl = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const close = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) triggerEl.current?.focus();
  };
  const items = () => Array.from(panel.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => items()[0]?.focus()));
    return () => cancelAnimationFrame(raf);
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => {
      e.preventDefault();
      list[(n + list.length) % list.length]?.focus();
    };
    switch (e.key) {
      case "ArrowDown": return go(i < 0 ? 0 : i + 1);
      case "ArrowUp": return go(i < 0 ? -1 : i - 1);
      case "Home": return go(0);
      case "End": return go(-1);
      case "Enter":
      case " ":
        e.preventDefault();
        return (document.activeElement as HTMLElement | null)?.click();
      case "Escape":
        e.preventDefault();
        return close(true);
      case "Tab":
        return close(false);
    }
  };

  return (
    <FloatingLayer
      open={open}
      onOpenChange={setOpen}
      placement={placement}
      spacing={8}
      transition="dropdown"
      dismissOnEscapeKey={false}
      renderLayer={({ placement: p }) => (
        <div
          ref={panel}
          role="menu"
          aria-label={ariaLabel}
          tabIndex={-1}
          className={cx("mana-menu", className)}
          data-placement={p}
          onKeyDown={onKeyDown}
        >
          <MenuContext.Provider value={{ close }}>{children}</MenuContext.Provider>
        </div>
      )}
    >
      {({ ref }) =>
        cloneElement(trigger, {
          "aria-haspopup": "menu",
          "aria-expanded": open,
          onClick: (e: React.MouseEvent) => {
            trigger.props.onClick?.(e);
            setOpen(!open);
          },
          ref: (node: HTMLElement | null) => {
            triggerEl.current = node;
            ref(node);
          },
        })
      }
    </FloatingLayer>
  );
}

interface MenuRowProps {
  label: React.ReactNode;
  icon?: React.ReactNode;
  subtext?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

function MenuRowBody({ label, icon, subtext }: MenuRowProps) {
  return (
    <>
      {icon != null && <span className="mana-menu-item-icon">{icon}</span>}
      <span className="mana-menu-item-label">
        <span className="mana-menu-item-label-text">{label}</span>
        {subtext != null && <span className="mana-text-body-xs-normal mana-menu-item-subtext">{subtext}</span>}
      </span>
    </>
  );
}

export interface MenuItemProps extends MenuRowProps {
  trailing?: React.ReactNode;
  onAction?: () => void;
  danger?: boolean;
}

export function MenuItem({ trailing, onAction, danger = false, disabled = false, className, ...row }: MenuItemProps) {
  const ctx = useContext(MenuContext);
  return (
    <div
      role="menuitem"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-variant={danger ? "danger" : undefined}
      className={cx("mana-menu-item", "mana-text-body-sm-medium", className)}
      onClick={disabled ? undefined : () => { ctx?.close(true); onAction?.(); }}
      onMouseEnter={disabled ? undefined : (e) => e.currentTarget.focus()}
    >
      <MenuRowBody {...row} />
      {trailing != null && <span className="mana-menu-item-trailing">{trailing}</span>}
    </div>
  );
}

export interface MenuCheckboxItemProps extends MenuRowProps {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export function MenuCheckboxItem({ checked, onCheckedChange, disabled = false, className, ...row }: MenuCheckboxItemProps) {
  return (
    <div
      role="menuitemcheckbox"
      tabIndex={-1}
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      className={cx("mana-menu-item", "mana-text-body-sm-medium", className)}
      onClick={disabled ? undefined : () => onCheckedChange?.(!checked)}
      onMouseEnter={disabled ? undefined : (e) => e.currentTarget.focus()}
    >
      <MenuRowBody {...row} />
      <span className="mana-menu-checkbox" data-checked={checked || undefined} aria-hidden="true">
        <Checkbox displayOnly usageVariant="indicator" checked={checked} />
      </span>
    </div>
  );
}

export function MenuGroup({ label, children, className }: { label?: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="group" aria-label={label} className={className}>
      {label != null && <div className="mana-menu-group-label" aria-hidden="true">{label}</div>}
      {children}
    </div>
  );
}

export function MenuSeparator({ className }: { className?: string }) {
  return <div role="separator" className={cx("mana-menu-separator", className)} />;
}

export interface CollapsibleProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  disabled?: boolean;
  variant?: "default" | "card" | "flush";
  renderTrigger?: (state: { open: boolean; toggle: () => void; disabled: boolean }) => React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function Collapsible({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  title,
  subtitle,
  trailing,
  disabled = false,
  variant = "default",
  renderTrigger,
  children,
  className,
}: CollapsibleProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = controlledOpen ?? internalOpen;
  const contentId = React.useId();
  // Keep the body mounted while the grid-rows transition plays out so closing animates instead of snapping.
  const [bodyMounted, setBodyMounted] = useState(isOpen);
  useEffect(() => {
    if (isOpen) {
      setBodyMounted(true);
      return;
    }
    const timer = setTimeout(() => setBodyMounted(false), 200);
    return () => clearTimeout(timer);
  }, [isOpen]);

  const toggle = () => {
    if (disabled) return;
    const next = !isOpen;
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div
      data-mana-component="collapsible"
      data-variant={variant}
      data-open={isOpen ? "true" : "false"}
      data-disabled={disabled ? "true" : undefined}
      className={className}
    >
      {renderTrigger ? (
        renderTrigger({ open: isOpen, toggle, disabled })
      ) : (
        <button
          type="button"
          className="mana-collapsible-trigger"
          aria-expanded={isOpen}
          aria-controls={contentId}
          disabled={disabled}
          onClick={toggle}
        >
          <span className="mana-collapsible-header">
            {title != null && <span className="mana-collapsible-title mana-text-body-md-semibold">{title}</span>}
            {subtitle != null && <span className="mana-collapsible-subtitle mana-text-body-xs-normal">{subtitle}</span>}
          </span>
          <span className="mana-collapsible-trailing">
            {trailing}
            <span className="mana-collapsible-chevron" aria-hidden="true">
              <ChevronSmallDownIcon size="sm" />
            </span>
          </span>
        </button>
      )}
      <div id={contentId} className="mana-collapsible-content" aria-hidden={isOpen ? undefined : true}>
        <div className="mana-collapsible-inner">
          {(isOpen || bodyMounted) && <div className="mana-collapsible-body">{children}</div>}
        </div>
      </div>
    </div>
  );
}

export interface AccordionItemSpec {
  id: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  content?: React.ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items?: AccordionItemSpec[];
  value?: string | string[];
  defaultValue?: string | string[];
  multiple?: boolean;
  collapsible?: boolean;
  variant?: "default" | "card" | "flush";
  onChange?: (value: string | string[]) => void;
  children?: React.ReactNode;
  className?: string;
}

export function Accordion({
  items = [],
  value: controlledValue,
  defaultValue,
  multiple = false,
  collapsible = true,
  variant = "default",
  onChange,
  children,
  className,
}: AccordionProps) {
  const [internal, setInternal] = useState<string | string[]>(() => defaultValue ?? (multiple ? [] : ""));
  const current = controlledValue ?? internal;

  const isItemOpen = (id: string) => (Array.isArray(current) ? current.includes(id) : current === id);

  const handleChange = (id: string, nextOpen: boolean) => {
    let next: string | string[];
    if (multiple) {
      const arr = Array.isArray(current) ? current : current ? [current] : [];
      next = nextOpen ? (arr.includes(id) ? arr : [...arr, id]) : arr.filter((v) => v !== id);
    } else if (nextOpen) {
      next = id;
    } else if (collapsible) {
      next = "";
    } else {
      return;
    }
    if (controlledValue === undefined) setInternal(next);
    onChange?.(next);
  };

  return (
    <div data-mana-component="accordion" data-variant={variant} className={className}>
      {items.length > 0
        ? items.map((item) => (
            <Collapsible
              key={item.id}
              open={isItemOpen(item.id)}
              title={item.title}
              subtitle={item.subtitle}
              trailing={item.trailing}
              disabled={item.disabled}
              variant={variant}
              onOpenChange={(nextOpen) => handleChange(item.id, nextOpen)}
            >
              {item.content}
            </Collapsible>
          ))
        : children}
    </div>
  );
}
