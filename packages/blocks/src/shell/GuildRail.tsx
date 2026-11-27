import React, { useState, type ReactNode } from "react";
import { cx } from "@mana/core";
import { FolderIcon, NumberBadge, Tooltip } from "@mana/react";

export interface GuildRailItem {
  type?: "item";
  id: string;
  name: string;
  iconSrc?: string;
  icon?: ReactNode;
  acronym?: string;
  color?: string;
  unread?: boolean;
  mentions?: number;
  action?: boolean;
  onClick?: () => void;
}

export interface GuildRailFolder {
  type: "folder";
  id: string;
  name: string;
  color?: string;
  defaultExpanded?: boolean;
  items: GuildRailItem[];
}

export type GuildRailEntry = GuildRailItem | GuildRailFolder;

export interface GuildRailProps {
  homeItem?: GuildRailItem;
  items: GuildRailEntry[];
  footerItems?: GuildRailItem[];
  activeId?: string;
  onSelect?: (id: string) => void;
  hasDock?: boolean;
  dockClearance?: number;
  "aria-label"?: string;
  className?: string;
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function RailItemRow({
  item,
  active,
  onSelect,
}: {
  item: GuildRailItem;
  active: boolean;
  onSelect?: (id: string) => void;
}) {
  const handleClick = () => {
    item.onClick?.();
    if (!item.action) onSelect?.(item.id);
  };

  return (
    <div
      className="mana-guild-item"
      data-active={active ? "true" : undefined}
      data-unread={!active && (item.unread || (item.mentions ?? 0) > 0) ? "true" : undefined}
    >
      {!item.action && (
        <span className="mana-guild-pill" aria-hidden="true">
          <span className="mana-guild-pill-bar" />
        </span>
      )}
      <Tooltip text={item.name} position="right">
        <button
          type="button"
          className="mana-guild-btn"
          aria-label={item.name}
          aria-current={active ? "page" : undefined}
          data-active={active ? "true" : undefined}
          data-action={item.action ? "true" : undefined}
          style={item.color && !active ? { backgroundColor: item.color, color: "var(--white)" } : undefined}
          onClick={handleClick}
        >
          {item.iconSrc ? (
            <img src={item.iconSrc} alt="" />
          ) : item.icon != null ? (
            item.icon
          ) : (
            <span>{item.acronym ?? getInitials(item.name)}</span>
          )}
        </button>
      </Tooltip>
      {item.mentions != null && item.mentions > 0 && (
        <span className="mana-guild-badge" aria-label={`${item.mentions} mentions`}>
          <NumberBadge count={item.mentions} />
        </span>
      )}
    </div>
  );
}

function RailFolderGroup({
  folder,
  activeId,
  onSelect,
}: {
  folder: GuildRailFolder;
  activeId?: string;
  onSelect?: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(folder.defaultExpanded ?? false);
  const containsActive = folder.items.some((it) => it.id === activeId);
  const totalMentions = folder.items.reduce((sum, it) => sum + (it.mentions ?? 0), 0);
  const hasUnread = folder.items.some((it) => it.unread || (it.mentions ?? 0) > 0);

  return (
    <div
      className="mana-guild-folder"
      data-expanded={expanded ? "true" : undefined}
      style={folder.color ? ({ ["--mana-folder-color" as string]: folder.color } as React.CSSProperties) : undefined}
    >
      <div className="mana-guild-folder-bg" aria-hidden="true" />
      <div
        className="mana-guild-item"
        data-active={!expanded && containsActive ? "true" : undefined}
        data-unread={!expanded && !containsActive && hasUnread ? "true" : undefined}
      >
        {!expanded && (
          <span className="mana-guild-pill" aria-hidden="true">
            <span className="mana-guild-pill-bar" />
          </span>
        )}
        <Tooltip text={folder.name} position="right">
          <button
            type="button"
            className="mana-guild-folder-btn"
            aria-label={folder.name}
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? (
              <FolderIcon size="sm" color="currentColor" />
            ) : (
              <span className="mana-guild-folder-preview" aria-hidden="true">
                {folder.items.slice(0, 4).map((it) => (
                  <span
                    key={it.id}
                    className="mana-guild-folder-mini"
                    style={it.color ? { backgroundColor: it.color, color: "var(--white)" } : undefined}
                  >
                    {it.iconSrc ? (
                      <img src={it.iconSrc} alt="" />
                    ) : (
                      (it.acronym ?? getInitials(it.name)).slice(0, 2)
                    )}
                  </span>
                ))}
              </span>
            )}
          </button>
        </Tooltip>
        {!expanded && totalMentions > 0 && (
          <span className="mana-guild-badge" aria-label={`${totalMentions} mentions`}>
            <NumberBadge count={totalMentions} />
          </span>
        )}
      </div>

      {expanded && (
        <div className="mana-guild-folder-items" role="group" aria-label={folder.name}>
          {folder.items.map((it) => (
            <RailItemRow key={it.id} item={it} active={it.id === activeId} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  );
}

export function GuildRail({
  homeItem,
  items,
  footerItems,
  activeId,
  onSelect,
  hasDock = false,
  dockClearance = 76,
  "aria-label": ariaLabel = "Workspaces",
  className,
}: GuildRailProps) {
  return (
    <nav
      aria-label={ariaLabel}
      data-has-dock={hasDock ? "true" : undefined}
      className={cx("mana-guild-rail", className)}
    >
      <div
        className="mana-guild-rail-scroller"
        style={hasDock ? { paddingBottom: `${dockClearance}px` } : undefined}
      >
        {homeItem && (
          <>
            <RailItemRow item={homeItem} active={homeItem.id === activeId} onSelect={onSelect} />
            <div className="mana-guild-rail-separator" role="separator" />
          </>
        )}

        {items.map((entry) =>
          entry.type === "folder" ? (
            <RailFolderGroup key={entry.id} folder={entry} activeId={activeId} onSelect={onSelect} />
          ) : (
            <RailItemRow key={entry.id} item={entry} active={entry.id === activeId} onSelect={onSelect} />
          ),
        )}

        {footerItems && footerItems.length > 0 && (
          <>
            <div className="mana-guild-rail-separator" role="separator" />
            {footerItems.map((it) => (
              <RailItemRow
                key={it.id}
                item={{ ...it, action: it.action ?? true }}
                active={it.id === activeId}
                onSelect={onSelect}
              />
            ))}
          </>
        )}
      </div>
    </nav>
  );
}
