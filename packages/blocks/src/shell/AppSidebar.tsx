import React, { useState, type ReactNode } from "react";
import { cx } from "@mana/core";
import { ChevronSmallDownIcon, Scroller, SearchBar, Text } from "@mana/react";

export interface AppSidebarItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
  variant?: "default" | "destructive";
  onClick?: () => void;
}

export interface AppSidebarGroup {
  id: string;
  label?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  trailing?: ReactNode;
  items: AppSidebarItem[];
}

export interface AppSidebarProps {
  header?: ReactNode;
  searchable?: boolean;
  searchPlaceholder?: string;
  groups: AppSidebarGroup[];
  activeId?: string;
  onSelect?: (id: string, item: AppSidebarItem) => void;
  footer?: ReactNode;
  bottomPadding?: number;
  "aria-label"?: string;
  className?: string;
}

export function AppSidebar({
  header,
  searchable = false,
  searchPlaceholder = "Filter…",
  groups,
  activeId,
  onSelect,
  footer,
  bottomPadding,
  "aria-label": ariaLabel = "Navigation",
  className,
}: AppSidebarProps) {
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const g of groups) {
      if (g.defaultCollapsed) map[g.id] = true;
    }
    return map;
  });

  const q = query.trim().toLowerCase();
  const filteredGroups = q
    ? groups
        .map((g) => ({
          ...g,
          items: g.items.filter((it) => it.label.toLowerCase().includes(q)),
        }))
        .filter((g) => g.items.length > 0)
    : groups;

  return (
    <nav className={cx("mana-app-sidebar", className)} aria-label={ariaLabel}>
      {header != null && <div className="mana-app-sidebar-header">{header}</div>}

      {searchable && (
        <div className="mana-app-sidebar-search">
          <SearchBar
            size="sm"
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            value={query}
            onQueryChange={setQuery}
            onClear={() => setQuery("")}
          />
        </div>
      )}

      <Scroller
        fade
        className="mana-app-sidebar-scroller"
        style={bottomPadding != null ? { paddingBottom: `${bottomPadding}px` } : undefined}
      >
        {filteredGroups.map((group) => {
          const isCollapsed = Boolean(group.collapsible && collapsed[group.id] && !q);
          return (
            <section
              key={group.id}
              className="mana-app-sidebar-group"
              data-collapsed={isCollapsed ? "true" : undefined}
            >
              {group.label != null && (
                <div className="mana-app-sidebar-group-header">
                  {group.collapsible ? (
                    <button
                      type="button"
                      className="mana-app-sidebar-group-toggle"
                      aria-expanded={!isCollapsed}
                      onClick={() => setCollapsed((prev) => ({ ...prev, [group.id]: !prev[group.id] }))}
                    >
                      <span className="mana-app-sidebar-group-caret" aria-hidden="true">
                        <ChevronSmallDownIcon size="xxs" color="currentColor" />
                      </span>
                      <Text tag="span" variant="body-xs/medium" color="currentColor">
                        {group.label}
                      </Text>
                    </button>
                  ) : (
                    <Text tag="span" variant="body-xs/medium" color="text-muted" className="mana-app-sidebar-group-label">
                      {group.label}
                    </Text>
                  )}
                  {group.trailing}
                </div>
              )}

              {!isCollapsed && (
                <ul className="mana-app-sidebar-list">
                  {group.items.map((item) => {
                    const isActive = item.id === activeId;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          disabled={item.disabled}
                          className="mana-app-sidebar-item"
                          data-active={isActive ? "true" : undefined}
                          data-variant={item.variant ?? "default"}
                          aria-current={isActive ? "page" : undefined}
                          onClick={() => {
                            if (item.disabled) return;
                            item.onClick?.();
                            onSelect?.(item.id, item);
                          }}
                        >
                          {item.icon != null && (
                            <span className="mana-app-sidebar-item-icon" aria-hidden="true">
                              {item.icon}
                            </span>
                          )}
                          <Text
                            tag="span"
                            variant="body-sm/medium"
                            color="currentColor"
                            className="mana-app-sidebar-item-label"
                          >
                            {item.label}
                          </Text>
                          {item.badge != null && (
                            <span className="mana-app-sidebar-item-badge">{item.badge}</span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </Scroller>

      {footer != null && <div className="mana-app-sidebar-footer">{footer}</div>}
    </nav>
  );
}
