import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "@mana/core";
import {
  ArrowSmallLeftIcon,
  Badge,
  Button,
  ChevronSmallRightIcon,
  Dialog,
  Divider,
  Heading,
  IconButton,
  PencilIcon,
  Scroller,
  SearchBar,
  Switch,
  Text,
  TextButton,
  XLargeIcon,
  type BadgeType,
  type BadgeVariant,
} from "@mana/react";

export interface SettingsSubItem {
  id: string;
  label: string;
  badge?: ReactNode;
  keywords?: string[];
}

export interface SettingsNavItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ size?: any; color?: string; className?: string }> | ReactNode;
  badge?: ReactNode;
  variant?: "default" | "destructive";
  keywords?: string[];
  subItems?: SettingsSubItem[];
  onClick?: () => void;
  render?: (api: SettingsPanelApi) => ReactNode;
}

export interface SettingsSection {
  id: string;
  title?: string;
  hideTitle?: boolean;
  items: SettingsNavItem[];
}

export interface SettingsSubPanel {
  id: string;
  title: string;
  render: (api: SettingsPanelApi) => ReactNode;
}

export interface SettingsPanelApi {
  activeItemId: string;
  activeCategoryId: string | null;
  navigate: (itemId: string, categoryId?: string) => void;
  pushSubPanel: (subPanel: SettingsSubPanel) => void;
  popSubPanel: () => void;
}

export interface SettingsSaveNoticeConfig {
  visible: boolean;
  message?: ReactNode;
  errorMessage?: ReactNode;
  submitting?: boolean;
  disabled?: boolean;
  saveText?: ReactNode;
  resetText?: ReactNode;
  onSave?: () => void;
  onReset?: () => void;
}

export interface SettingsModalProps {
  open?: boolean;
  inline?: boolean;
  onClose?: () => void;
  "aria-label"?: string;
  sections: SettingsSection[];
  activeItemId?: string;
  defaultActiveItemId?: string;
  onActiveItemChange?: (itemId: string) => void;
  sidebarHeader?: ReactNode;
  sidebarFooter?: ReactNode;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptySearchTitle?: ReactNode;
  emptySearchDescription?: ReactNode;
  saveNotice?: SettingsSaveNoticeConfig;
  portal?: boolean;
  className?: string;
}

interface SettingsInternalContextValue {
  flashCategoryId: string | null;
  panelScrollerRef: React.RefObject<HTMLDivElement | null>;
}
const SettingsInternalContext = createContext<SettingsInternalContextValue>({
  flashCategoryId: null,
  panelScrollerRef: { current: null },
});

export interface SettingsProfileHeaderProps {
  name: string;
  subtitle?: string;
  avatarSrc?: string;
  avatarFallback?: string;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}

export function SettingsProfileHeader({
  name,
  subtitle = "Edit Profiles",
  avatarSrc,
  avatarFallback,
  active = false,
  onClick,
  className,
}: SettingsProfileHeaderProps) {
  const initials = (avatarFallback ?? name).slice(0, 2).toUpperCase();
  return (
    <button
      type="button"
      className={cx("mana-settings-profile-btn", className)}
      data-active={active ? "true" : undefined}
      onClick={onClick}
    >
      <div className="mana-settings-profile-avatar" aria-hidden="true">
        {avatarSrc ? <img src={avatarSrc} alt="" /> : initials}
      </div>
      <div className="mana-settings-profile-text">
        <Text variant="heading-sm/semibold" color="text-strong" lineClamp={1}>
          {name}
        </Text>
        <div className="mana-settings-profile-sub">
          <Text tag="span" variant="body-xs/medium" color="currentColor" lineClamp={1}>
            {subtitle}
          </Text>
          <PencilIcon size="xxs" color="currentColor" />
        </div>
      </div>
    </button>
  );
}

export interface SettingCategoryProps {
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  showDivider?: boolean;
  children?: ReactNode;
  className?: string;
}

export function SettingCategory({
  id,
  title,
  description,
  showDivider = false,
  children,
  className,
}: SettingCategoryProps) {
  const { flashCategoryId } = useContext(SettingsInternalContext);
  const isFlashing = id != null && flashCategoryId === id;
  return (
    <>
      <section
        data-settings-category-key={id}
        data-flash={isFlashing ? "true" : undefined}
        className={cx("mana-settings-category", className)}
      >
        {(title != null || description != null) && (
          <div className="mana-settings-category-header">
            {title != null && (
              <Heading variant="heading-lg/semibold" color="text-strong">
                {title}
              </Heading>
            )}
            {description != null && (
              <Text variant="body-sm/normal" color="text-subtle">
                {description}
              </Text>
            )}
          </div>
        )}
        <div className="mana-settings-category-content">{children}</div>
      </section>
      {showDivider && <Divider className="mana-settings-category-divider" />}
    </>
  );
}

export interface SettingIconTileProps {
  icon: ReactNode;
  backgroundColor?: string;
  color?: string;
  className?: string;
}

export function SettingIconTile({ icon, backgroundColor, color, className }: SettingIconTileProps) {
  return (
    <div
      className={cx("mana-setting-icon-tile", className)}
      style={{
        ...(backgroundColor ? { backgroundColor } : {}),
        ...(color ? { color } : {}),
      }}
      aria-hidden="true"
    >
      {icon}
    </div>
  );
}

export interface SettingRowProps {
  title: ReactNode;
  description?: ReactNode;
  badge?: BadgeType;
  badgeVariant?: BadgeVariant;
  leading?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
  className?: string;
  "aria-label"?: string;
}

export function SettingRow({
  title,
  description,
  badge,
  badgeVariant = "primary",
  leading,
  trailing,
  onClick,
  className,
  "aria-label": ariaLabel,
}: SettingRowProps) {
  const clickable = onClick != null;
  const content = (
    <>
      {leading != null && <div className="mana-setting-row-leading">{leading}</div>}
      <div className="mana-setting-row-content">
        <div className="mana-setting-row-title">
          <Text tag="div" variant="heading-sm/medium" color="text-strong">
            {title}
          </Text>
          {badge != null && <Badge type={badge} variant={badgeVariant} />}
        </div>
        {description != null && (
          <Text variant="body-sm/normal" color="text-subtle">
            {description}
          </Text>
        )}
      </div>
      {trailing != null && <div className="mana-setting-row-trailing">{trailing}</div>}
    </>
  );

  if (clickable) {
    return (
      <button
        type="button"
        className={cx("mana-setting-row", className)}
        data-clickable="true"
        aria-label={ariaLabel}
        onClick={onClick}
      >
        {content}
      </button>
    );
  }
  return <div className={cx("mana-setting-row", className)}>{content}</div>;
}

export interface SettingDisclosureRowProps extends Omit<SettingRowProps, "trailing"> {
  value?: ReactNode;
  onClick: () => void;
}

export function SettingDisclosureRow({ value, ...rest }: SettingDisclosureRowProps) {
  return (
    <SettingRow
      {...rest}
      trailing={
        <>
          {value != null && (
            <Text tag="span" variant="body-md/medium" color="text-default">
              {value}
            </Text>
          )}
          <ChevronSmallRightIcon size="sm" color="var(--icon-muted)" />
        </>
      }
    />
  );
}

export interface SettingToggleRowProps extends Omit<SettingRowProps, "trailing" | "onClick"> {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function SettingToggleRow({ checked, onChange, disabled, title, ...rest }: SettingToggleRowProps) {
  return (
    <SettingRow
      {...rest}
      title={title}
      trailing={
        <Switch
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          aria-label={typeof title === "string" ? title : "Toggle setting"}
        />
      }
    />
  );
}

export function SettingSplit({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("mana-setting-split", className)}>{children}</div>;
}

export interface SettingSaveNoticeProps extends Omit<SettingsSaveNoticeConfig, "visible"> {
  emphasized?: boolean;
  className?: string;
}

export function SettingSaveNotice({
  message = "Careful — you have unsaved changes!",
  errorMessage,
  submitting = false,
  disabled = false,
  saveText = "Save Changes",
  resetText = "Reset",
  onSave,
  onReset,
  emphasized = false,
  className,
}: SettingSaveNoticeProps) {
  return (
    <div
      className={cx("mana-settings-save-notice", className)}
      data-emphasized={emphasized ? "true" : undefined}
      role="status"
      aria-live="polite"
    >
      <div className="mana-settings-save-flex">
        <Text tag="div" variant="body-md/medium" color="none" className="mana-settings-save-message">
          {errorMessage ?? message}
        </Text>
        <div className="mana-settings-save-actions">
          {onReset != null && (
            <TextButton
              variant={emphasized ? "always-white" : "secondary"}
              text={resetText}
              onClick={onReset}
              disabled={submitting}
            />
          )}
          {onSave != null && (
            <Button
              variant="active"
              size="sm"
              text={saveText}
              loading={submitting}
              disabled={disabled}
              onClick={onSave}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function SettingsSubnav({
  open,
  subItems,
  activeCategoryId,
  onSelectCategory,
}: {
  open: boolean;
  subItems: SettingsSubItem[];
  activeCategoryId: string | null;
  onSelectCategory: (id: string) => void;
}) {
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [thumb, setThumb] = useState<{ top: number; height: number }>({ top: 0, height: 20 });

  const activeIdx = useMemo(() => {
    if (!activeCategoryId) return 0;
    const idx = subItems.findIndex((s) => s.id === activeCategoryId);
    return idx >= 0 ? idx : 0;
  }, [subItems, activeCategoryId]);

  useLayoutEffect(() => {
    if (!open) return;
    const track = trackRef.current;
    const btn = itemRefs.current[activeIdx];
    if (!track || !btn) return;
    const trackRect = track.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    if (trackRect.height > 0 && btnRect.height > 0) {
      setThumb({ top: Math.max(0, btnRect.top - trackRect.top), height: btnRect.height });
    }
  }, [open, activeIdx, subItems.length]);

  return (
    <div className="mana-settings-subnav-wrap" data-open={open ? "true" : undefined} aria-hidden={!open}>
      <div className="mana-settings-subnav-inner">
        <div
          className="mana-settings-subnav"
          role="list"
          style={{ ["--custom-nav-count" as string]: subItems.length }}
        >
          <div ref={trackRef} className="mana-settings-subnav-track" aria-hidden="true">
            <div
              className="mana-settings-subnav-thumb"
              style={{
                height: `${thumb.height}px`,
                transform: `translateY(${thumb.top}px)`,
              }}
            />
          </div>
          {subItems.map((sub, idx) => {
            const isActive = open && idx === activeIdx;
            return (
              <button
                key={sub.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                type="button"
                role="listitem"
                tabIndex={open ? 0 : -1}
                aria-current={isActive ? "location" : undefined}
                data-active={isActive ? "true" : undefined}
                className="mana-settings-subnav-item"
                onClick={() => onSelectCategory(sub.id)}
              >
                <Text tag="span" variant="body-md/normal" color="none">
                  {sub.label}
                </Text>
                {sub.badge}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function renderNavIcon(icon: SettingsNavItem["icon"]) {
  if (icon == null) return null;
  if (typeof icon === "function") {
    const Icon = icon;
    return <Icon size="sm" color="currentColor" />;
  }
  return icon;
}

export function SettingsModal({
  open = true,
  inline = false,
  onClose,
  "aria-label": ariaLabel = "Settings",
  sections,
  activeItemId: controlledItemId,
  defaultActiveItemId,
  onActiveItemChange,
  sidebarHeader,
  sidebarFooter,
  searchable = true,
  searchPlaceholder = "Search",
  emptySearchTitle = "No search results found",
  emptySearchDescription = "We tried, but came up empty.",
  saveNotice,
  portal = true,
  className,
}: SettingsModalProps) {
  const sidebarHeadingId = useId();
  const allItems = useMemo(() => sections.flatMap((s) => s.items), [sections]);
  const firstRenderableId = useMemo(
    () => defaultActiveItemId ?? allItems.find((i) => i.render != null)?.id ?? allItems[0]?.id ?? "",
    [defaultActiveItemId, allItems],
  );

  const [internalItemId, setInternalItemId] = useState(firstRenderableId);
  const activeItemId = controlledItemId ?? internalItemId;
  const activeItem = useMemo(
    () => allItems.find((i) => i.id === activeItemId) ?? allItems[0] ?? null,
    [allItems, activeItemId],
  );

  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(
    activeItem?.subItems?.[0]?.id ?? null,
  );
  const [flashCategoryId, setFlashCategoryId] = useState<string | null>(null);
  const [subPanelStack, setSubPanelStack] = useState<SettingsSubPanel[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarScrolled, setSidebarScrolled] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [mounted, setMounted] = useState(inline || open);
  const [phase, setPhase] = useState<"enter" | "exit">(open ? "enter" : "exit");

  useEffect(() => {
    if (inline) {
      setMounted(true);
      setPhase("enter");
      return;
    }
    if (open) {
      setMounted(true);
      setPhase("enter");
    } else if (mounted) {
      setPhase("exit");
      const timer = window.setTimeout(() => setMounted(false), 300);
      return () => window.clearTimeout(timer);
    }
  }, [inline, open, mounted]);

  const panelScrollerRef = useRef<HTMLDivElement | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const suppressSpyRef = useRef(false);

  const triggerUnsavedEmphasis = useCallback(() => {
    setShaking(true);
    if (shakeTimerRef.current != null) window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => setShaking(false), 1000);
  }, []);

  const guardUnsaved = useCallback(
    (action: () => void) => {
      if (saveNotice?.visible) {
        triggerUnsavedEmphasis();
        return;
      }
      action();
    },
    [saveNotice?.visible, triggerUnsavedEmphasis],
  );

  const handleClose = useCallback(() => {
    guardUnsaved(() => onClose?.());
  }, [guardUnsaved, onClose]);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current != null) window.clearTimeout(shakeTimerRef.current);
      if (flashTimerRef.current != null) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open || inline) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, inline, handleClose]);

  const scrollToCategory = useCallback((categoryId: string, flash = false) => {
    setActiveCategoryId(categoryId);
    const scroller = panelScrollerRef.current;
    if (!scroller) return;
    const target = scroller.querySelector<HTMLElement>(`[data-settings-category-key="${CSS.escape(categoryId)}"]`);
    if (target) {
      suppressSpyRef.current = true;
      if (typeof target.scrollIntoView === "function") {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      window.setTimeout(() => {
        suppressSpyRef.current = false;
      }, 450);
    }
    if (flash) {
      setFlashCategoryId(categoryId);
      if (flashTimerRef.current != null) window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = window.setTimeout(() => setFlashCategoryId(null), 2250);
    }
  }, []);

  const navigate = useCallback(
    (itemId: string, categoryId?: string) => {
      guardUnsaved(() => {
        const target = allItems.find((i) => i.id === itemId);
        if (!target) return;
        if (target.onClick && !target.render) {
          target.onClick();
          return;
        }
        const switchingPanel = itemId !== activeItemId || subPanelStack.length > 0;
        if (controlledItemId === undefined) setInternalItemId(itemId);
        onActiveItemChange?.(itemId);
        setSubPanelStack([]);
        if (categoryId) {
          if (switchingPanel) {
            setActiveCategoryId(categoryId);
            requestAnimationFrame(() => scrollToCategory(categoryId, false));
          } else {
            scrollToCategory(categoryId, false);
          }
        } else {
          setActiveCategoryId(target.subItems?.[0]?.id ?? null);
          if (panelScrollerRef.current) panelScrollerRef.current.scrollTop = 0;
        }
      });
    },
    [guardUnsaved, allItems, activeItemId, subPanelStack.length, controlledItemId, onActiveItemChange, scrollToCategory],
  );

  const pushSubPanel = useCallback(
    (subPanel: SettingsSubPanel) => {
      guardUnsaved(() => {
        setSubPanelStack((prev) => [...prev, subPanel]);
        if (panelScrollerRef.current) panelScrollerRef.current.scrollTop = 0;
      });
    },
    [guardUnsaved],
  );

  const popSubPanel = useCallback(() => {
    guardUnsaved(() => {
      setSubPanelStack((prev) => prev.slice(0, -1));
      if (panelScrollerRef.current) panelScrollerRef.current.scrollTop = 0;
    });
  }, [guardUnsaved]);

  useEffect(() => {
    const scroller = panelScrollerRef.current;
    const subItems = activeItem?.subItems;
    if (!scroller || !subItems || subItems.length <= 1 || subPanelStack.length > 0) return;
    if (typeof IntersectionObserver === "undefined") return;

    const validKeys = new Set(subItems.map((s) => s.id));
    const nodes = Array.from(scroller.querySelectorAll<HTMLElement>("[data-settings-category-key]")).filter((el) =>
      validKeys.has(el.getAttribute("data-settings-category-key") ?? ""),
    );
    if (nodes.length === 0) return;

    const visible = new Set<string>();
    const order = nodes.map((n) => n.getAttribute("data-settings-category-key")!);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const key = entry.target.getAttribute("data-settings-category-key");
          if (!key) continue;
          if (entry.isIntersecting) visible.add(key);
          else visible.delete(key);
        }
        if (suppressSpyRef.current) return;
        const firstVisible = order.find((k) => visible.has(k));
        if (firstVisible) setActiveCategoryId(firstVisible);
      },
      { root: scroller, threshold: 0.35 },
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [activeItem, subPanelStack.length]);

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sections;
    return sections
      .map((sec) => {
        const secMatch = sec.title?.toLowerCase().includes(q) ?? false;
        const matchedItems = sec.items.filter((item) => {
          if (secMatch) return true;
          if (item.label.toLowerCase().includes(q)) return true;
          if (item.keywords?.some((kw) => kw.toLowerCase().includes(q))) return true;
          if (
            item.subItems?.some(
              (sub) =>
                sub.label.toLowerCase().includes(q) ||
                sub.keywords?.some((kw) => kw.toLowerCase().includes(q)),
            )
          ) {
            return true;
          }
          return false;
        });
        return { ...sec, items: matchedItems };
      })
      .filter((sec) => sec.items.length > 0);
  }, [sections, searchQuery]);

  const panelApi = useMemo<SettingsPanelApi>(
    () => ({
      activeItemId,
      activeCategoryId,
      navigate,
      pushSubPanel,
      popSubPanel,
    }),
    [activeItemId, activeCategoryId, navigate, pushSubPanel, popSubPanel],
  );

  const internalCtx = useMemo<SettingsInternalContextValue>(
    () => ({ flashCategoryId, panelScrollerRef }),
    [flashCategoryId],
  );

  if (!inline && !mounted) return null;

  const currentSubPanel = subPanelStack.at(-1) ?? null;
  const breadcrumbs: Array<{ id: string; title: string; onClick?: () => void }> = [];
  if (activeItem) {
    breadcrumbs.push({
      id: activeItem.id,
      title: activeItem.label,
      onClick: subPanelStack.length > 0 ? () => guardUnsaved(() => setSubPanelStack([])) : undefined,
    });
  }
  subPanelStack.forEach((sp, idx) => {
    const isLast = idx === subPanelStack.length - 1;
    breadcrumbs.push({
      id: sp.id,
      title: sp.title,
      onClick: isLast ? undefined : () => guardUnsaved(() => setSubPanelStack((prev) => prev.slice(0, idx + 1))),
    });
  });

  const shellInner = (
    <div className="mana-settings-shell">
        <aside className="mana-settings-sidebar" aria-labelledby={sidebarHeadingId}>
          <span id={sidebarHeadingId} className="mana-hidden-visually">
            Settings sidebar
          </span>

          {(sidebarHeader != null || searchable) && (
            <div className="mana-settings-fixed-header" data-scrolled={sidebarScrolled ? "true" : undefined}>
              {sidebarHeader}
              {searchable && (
                <SearchBar
                  size="sm"
                  placeholder={searchPlaceholder}
                  aria-label="Search settings"
                  value={searchQuery}
                  onChange={(v) => setSearchQuery(v)}
                  onClear={() => setSearchQuery("")}
                />
              )}
            </div>
          )}

          <nav className="mana-settings-nav" aria-label="Settings pages">
            <Scroller
              fade
              className="mana-settings-nav-scroller"
              onScroll={(e) => setSidebarScrolled(e.currentTarget.scrollTop > 12)}
            >
              {filteredSections.length === 0 ? (
                <div className="mana-settings-empty-search">
                  <Text variant="body-sm/semibold" color="text-strong">
                    {emptySearchTitle}
                  </Text>
                  <Text variant="body-sm/normal" color="text-subtle">
                    {emptySearchDescription}
                  </Text>
                </div>
              ) : (
                <ul className="mana-settings-sublist">
                  {filteredSections.map((section) => (
                    <li key={section.id} className="mana-settings-section">
                      {section.title && !section.hideTitle && (
                        <Heading
                          variant="heading-xs/medium"
                          color="text-muted"
                          className="mana-settings-section-label"
                        >
                          {section.title}
                        </Heading>
                      )}
                      <ul className="mana-settings-section-list">
                        {section.items.map((item) => {
                          const isActive = item.id === activeItemId;
                          const hasSubItems = Boolean(item.subItems && item.subItems.length > 1);
                          return (
                            <li key={item.id} className="mana-settings-item-container">
                              <button
                                type="button"
                                className="mana-settings-item"
                                data-active={isActive ? "true" : undefined}
                                data-variant={item.variant ?? "default"}
                                aria-current={isActive ? "page" : undefined}
                                aria-expanded={hasSubItems ? isActive : undefined}
                                onClick={() => navigate(item.id)}
                              >
                                <span className="mana-settings-item-content">
                                  {item.icon != null && (
                                    <span className="mana-settings-item-icon">{renderNavIcon(item.icon)}</span>
                                  )}
                                  <Text
                                    tag="span"
                                    variant="body-md/medium"
                                    color="currentColor"
                                    className="mana-settings-item-label"
                                  >
                                    {item.label}
                                  </Text>
                                </span>
                                {item.badge}
                              </button>

                              {hasSubItems && item.subItems && (
                                <SettingsSubnav
                                  open={isActive && subPanelStack.length === 0}
                                  subItems={item.subItems}
                                  activeCategoryId={activeCategoryId}
                                  onSelectCategory={(catId) => navigate(item.id, catId)}
                                />
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  ))}
                </ul>
              )}
              {sidebarFooter && <div className="mana-settings-sidebar-footer">{sidebarFooter}</div>}
            </Scroller>
          </nav>
        </aside>

        <div className="mana-settings-content">
          <header className="mana-settings-header" data-has-back={subPanelStack.length > 0 ? "true" : undefined}>
            <div className="mana-settings-header-left">
              {subPanelStack.length > 0 && (
                <IconButton
                  size="sm"
                  variant="icon-only"
                  icon={<ArrowSmallLeftIcon size="sm" />}
                  aria-label="Back"
                  onClick={popSubPanel}
                />
              )}
              <nav aria-label="Breadcrumb">
                <ol className="mana-settings-breadcrumbs">
                  {breadcrumbs.map((crumb, idx) => {
                    const isLast = idx === breadcrumbs.length - 1;
                    return (
                      <li key={crumb.id} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        {isLast || !crumb.onClick ? (
                          <Text tag="span" variant="body-md/medium" color="text-default">
                            {crumb.title}
                          </Text>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="mana-settings-breadcrumb-btn"
                              onClick={crumb.onClick}
                            >
                              <Text tag="span" variant="body-md/normal" color="currentColor">
                                {crumb.title}
                              </Text>
                            </button>
                            <Text tag="span" variant="body-md/normal" color="text-muted" aria-hidden="true">
                              /
                            </Text>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </div>
            {onClose && (
              <IconButton
                size="sm"
                variant="icon-only"
                icon={<XLargeIcon size="sm" />}
                aria-label="Close"
                onClick={handleClose}
              />
            )}
          </header>

          <div className="mana-settings-body">
            <SettingsInternalContext.Provider value={internalCtx}>
              <Scroller ref={panelScrollerRef} className="mana-settings-panel-scroller">
                <div className="mana-settings-panel">
                  {currentSubPanel
                    ? currentSubPanel.render(panelApi)
                    : activeItem?.render?.(panelApi) ?? null}
                </div>
              </Scroller>
            </SettingsInternalContext.Provider>

            {saveNotice?.visible && (
              <div className="mana-settings-notice-dock">
                <SettingSaveNotice
                  message={saveNotice.message}
                  errorMessage={saveNotice.errorMessage}
                  submitting={saveNotice.submitting}
                  disabled={saveNotice.disabled}
                  saveText={saveNotice.saveText}
                  resetText={saveNotice.resetText}
                  onSave={saveNotice.onSave}
                  onReset={saveNotice.onReset}
                  emphasized={shaking}
                />
              </div>
            )}
          </div>
        </div>
      </div>
  );

  if (inline) {
    return (
      <div
        data-mana-component="layer-modal"
        data-inline="true"
        data-shaking={shaking ? "true" : undefined}
        className={cx("mana-settings-modal", className)}
      >
        {shellInner}
      </div>
    );
  }

  const modalNode = (
    <div
      className="mana-settings-backdrop"
      data-state={phase}
      onClick={(e) => {
        if (e.target === e.currentTarget && phase === "enter") handleClose();
      }}
    >
      <Dialog
        aria-label={ariaLabel}
        data-mana-component="layer-modal"
        data-state={phase}
        data-shaking={shaking ? "true" : undefined}
        className={cx("mana-settings-modal", className)}
      >
        {shellInner}
      </Dialog>
    </div>
  );

  return portal && typeof document !== "undefined" ? createPortal(modalNode, document.body) : modalNode;
}
