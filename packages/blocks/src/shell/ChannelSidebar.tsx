import React, { useState, type ReactNode } from "react";
import { cx } from "@mana/core";
import {
  AnnouncementsIcon,
  ChevronSmallDownIcon,
  ForumIcon,
  HashmarkIcon,
  LockIcon,
  NumberBadge,
  PlusSmallIcon,
  Scroller,
  StageIcon,
  Text,
  Tooltip,
  VoiceLockIcon,
  VoiceLowIcon,
} from "@mana/react";

export type SidebarChannelKind = "text" | "voice" | "announcement" | "forum" | "stage" | "custom";

export interface SidebarVoiceParticipant {
  id: string;
  name: string;
  avatarSrc?: string;
  speaking?: boolean;
  muted?: boolean;
}

export interface SidebarChannelAction {
  id: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
}

export interface SidebarChannel {
  id: string;
  name: string;
  kind?: SidebarChannelKind;
  icon?: ReactNode;
  locked?: boolean;
  unread?: boolean;
  muted?: boolean;
  mentions?: number;
  badge?: ReactNode;
  actions?: SidebarChannelAction[];
  participants?: SidebarVoiceParticipant[];
}

export interface SidebarCategory {
  id: string;
  label: string;
  defaultCollapsed?: boolean;
  onAddClick?: () => void;
  addLabel?: string;
  channels: SidebarChannel[];
}

export interface SidebarTopItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
  active?: boolean;
  onClick?: () => void;
}

export interface ChannelSidebarProps {
  title: ReactNode;
  headerBadge?: ReactNode;
  headerTrailing?: ReactNode;
  onHeaderClick?: () => void;
  topItems?: SidebarTopItem[];
  categories: SidebarCategory[];
  activeChannelId?: string;
  onSelectChannel?: (channelId: string, channel: SidebarChannel) => void;
  dockClearance?: number;
  "aria-label"?: string;
  className?: string;
}

function renderChannelIcon(ch: SidebarChannel): ReactNode {
  if (ch.icon != null) return ch.icon;
  switch (ch.kind ?? "text") {
    case "voice":
      return ch.locked ? <VoiceLockIcon size="xs" color="currentColor" /> : <VoiceLowIcon size="xs" color="currentColor" />;
    case "announcement":
      return <AnnouncementsIcon size="xs" color="currentColor" />;
    case "forum":
      return <ForumIcon size="xs" color="currentColor" />;
    case "stage":
      return <StageIcon size="xs" color="currentColor" />;
    case "text":
    default:
      return ch.locked ? <LockIcon size="xs" color="currentColor" /> : <HashmarkIcon size="xs" color="currentColor" />;
  }
}

export function ChannelSidebar({
  title,
  headerBadge,
  headerTrailing,
  onHeaderClick,
  topItems,
  categories,
  activeChannelId,
  onSelectChannel,
  dockClearance = 76,
  "aria-label": ariaLabel = "Channels",
  className,
}: ChannelSidebarProps) {
  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const cat of categories) {
      if (cat.defaultCollapsed) initial[cat.id] = true;
    }
    return initial;
  });

  const toggleCategory = (id: string) => {
    setCollapsedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const HeaderTag = onHeaderClick ? "button" : "div";

  return (
    <aside className={cx("mana-channel-sidebar", className)} aria-label={ariaLabel}>
      <HeaderTag
        {...(onHeaderClick ? { type: "button" as const, onClick: onHeaderClick } : {})}
        className="mana-channel-sidebar-header"
        data-clickable={onHeaderClick ? "true" : undefined}
      >
        <span className="mana-channel-sidebar-title-wrap">
          {headerBadge}
          <Text tag="span" variant="heading-sm/semibold" color="currentColor" className="mana-channel-sidebar-title">
            {title}
          </Text>
        </span>
        {headerTrailing !== undefined ? (
          headerTrailing
        ) : onHeaderClick ? (
          <ChevronSmallDownIcon size="xs" color="var(--icon-subtle)" />
        ) : null}
      </HeaderTag>

      <Scroller
        fade
        className="mana-channel-sidebar-scroller"
        style={{ paddingBottom: `${dockClearance}px` }}
      >
        {topItems && topItems.length > 0 && (
          <>
            <div className="mana-channel-sidebar-top">
              {topItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="mana-sidebar-channel"
                  data-active={item.active ? "true" : undefined}
                  onClick={item.onClick}
                >
                  {item.icon != null && <span className="mana-sidebar-channel-icon">{item.icon}</span>}
                  <Text tag="span" variant="body-md/medium" color="currentColor" className="mana-sidebar-channel-name">
                    {item.label}
                  </Text>
                  {item.badge}
                </button>
              ))}
            </div>
            <div className="mana-channel-sidebar-divider" role="separator" />
          </>
        )}

        {categories.map((cat) => {
          const isCollapsed = Boolean(collapsedMap[cat.id]);
          const visibleChannels = isCollapsed
            ? cat.channels.filter(
                (ch) =>
                  ch.id === activeChannelId ||
                  ch.unread ||
                  (ch.mentions ?? 0) > 0 ||
                  (ch.participants && ch.participants.length > 0),
              )
            : cat.channels;

          return (
            <section
              key={cat.id}
              className="mana-sidebar-category"
              data-collapsed={isCollapsed ? "true" : undefined}
              aria-label={cat.label}
            >
              <div className="mana-sidebar-category-header">
                <button
                  type="button"
                  className="mana-sidebar-category-toggle"
                  aria-expanded={!isCollapsed}
                  onClick={() => toggleCategory(cat.id)}
                >
                  <Text
                    tag="span"
                    variant="footnote/semibold"
                    color="currentColor"
                    className="mana-sidebar-category-name"
                  >
                    {cat.label}
                  </Text>
                  <span className="mana-sidebar-category-caret" aria-hidden="true">
                    <ChevronSmallDownIcon size="xxs" color="currentColor" />
                  </span>
                </button>
                {cat.onAddClick && (
                  <Tooltip text={cat.addLabel ?? `Create Channel in ${cat.label}`} position="top">
                    <button
                      type="button"
                      className="mana-sidebar-category-add"
                      aria-label={cat.addLabel ?? `Create Channel in ${cat.label}`}
                      onClick={cat.onAddClick}
                    >
                      <PlusSmallIcon size="xs" color="currentColor" />
                    </button>
                  </Tooltip>
                )}
              </div>

              {visibleChannels.length > 0 && (
                <ul className="mana-sidebar-category-list">
                  {visibleChannels.map((ch) => {
                    const isActive = ch.id === activeChannelId;
                    const isUnread = Boolean(ch.unread && !isActive && !ch.muted);
                    return (
                      <li key={ch.id} className="mana-sidebar-channel-wrap">
                        {isUnread && <span className="mana-sidebar-channel-unread-pip" aria-hidden="true" />}
                        <div
                          role="button"
                          tabIndex={0}
                          className="mana-sidebar-channel"
                          data-active={isActive ? "true" : undefined}
                          data-unread={isUnread ? "true" : undefined}
                          data-muted={ch.muted ? "true" : undefined}
                          aria-current={isActive ? "page" : undefined}
                          onClick={() => onSelectChannel?.(ch.id, ch)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              onSelectChannel?.(ch.id, ch);
                            }
                          }}
                        >
                          <span className="mana-sidebar-channel-icon" aria-hidden="true">
                            {renderChannelIcon(ch)}
                          </span>
                          <Text
                            tag="span"
                            variant={isUnread || isActive ? "body-md/semibold" : "body-md/medium"}
                            color="currentColor"
                            className="mana-sidebar-channel-name"
                          >
                            {ch.name}
                          </Text>
                          <span className="mana-sidebar-channel-trailing">
                            {ch.actions && ch.actions.length > 0 && (
                              <span className="mana-sidebar-channel-actions">
                                {ch.actions.map((act) => (
                                  <Tooltip key={act.id} text={act.label} position="top">
                                    <button
                                      type="button"
                                      className="mana-sidebar-channel-action-btn"
                                      aria-label={act.label}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        act.onClick();
                                      }}
                                    >
                                      {act.icon}
                                    </button>
                                  </Tooltip>
                                ))}
                              </span>
                            )}
                            {ch.mentions != null && ch.mentions > 0 && <NumberBadge count={ch.mentions} />}
                            {ch.badge}
                          </span>
                        </div>

                        {ch.participants && ch.participants.length > 0 && (
                          <ul className="mana-sidebar-voice-users" aria-label={`Users in ${ch.name}`}>
                            {ch.participants.map((u) => (
                              <li key={u.id} className="mana-sidebar-voice-user">
                                <span
                                  className="mana-sidebar-voice-avatar"
                                  data-speaking={u.speaking ? "true" : undefined}
                                  aria-hidden="true"
                                >
                                  {u.avatarSrc ? <img src={u.avatarSrc} alt="" /> : u.name.slice(0, 1).toUpperCase()}
                                </span>
                                <Text tag="span" variant="body-sm/medium" color="currentColor" className="mana-sidebar-channel-name">
                                  {u.name}
                                </Text>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </Scroller>
    </aside>
  );
}
