import React, { type ReactNode } from "react";
import { cx } from "@mana/core";
import { Text } from "@mana/react";
import type { UserPresenceStatus } from "./UserDock";

export interface MemberListItem {
  id: string;
  name: string;
  nameColor?: string;
  avatarSrc?: string;
  avatarFallback?: string;
  avatarColor?: string;
  status?: UserPresenceStatus;
  subtitle?: ReactNode;
  badge?: ReactNode;
  onClick?: () => void;
}

export interface MemberListGroup {
  id: string;
  label: string;
  count?: number;
  items: MemberListItem[];
}

export interface MemberListProps {
  groups: MemberListGroup[];
  onSelectMember?: (member: MemberListItem) => void;
  "aria-label"?: string;
  className?: string;
}

export function MemberList({
  groups,
  onSelectMember,
  "aria-label": ariaLabel = "Members",
  className,
}: MemberListProps) {
  return (
    <div className={cx("mana-member-list", className)} role="region" aria-label={ariaLabel}>
      {groups.map((group) => (
        <section key={group.id} className="mana-member-group" aria-label={group.label}>
          <div className="mana-member-group-header">
            {group.label} — {group.count ?? group.items.length}
          </div>
          <ul className="mana-member-group-items">
            {group.items.map((member) => {
              const status = member.status ?? "online";
              const isOffline = status === "offline";
              const initials = (member.avatarFallback ?? member.name).slice(0, 2).toUpperCase();
              return (
                <li key={member.id}>
                  <button
                    type="button"
                    className="mana-member-row"
                    data-offline={isOffline ? "true" : undefined}
                    onClick={() => {
                      member.onClick?.();
                      onSelectMember?.(member);
                    }}
                  >
                    <span className="mana-user-dock-avatar-wrap">
                      <span
                        className="mana-user-dock-avatar"
                        style={member.avatarColor ? { backgroundColor: member.avatarColor } : undefined}
                        aria-hidden="true"
                      >
                        {member.avatarSrc ? <img src={member.avatarSrc} alt="" /> : initials}
                      </span>
                      {!isOffline && (
                        <span className="mana-user-dock-status-dot" data-status={status} aria-hidden="true" />
                      )}
                    </span>

                    <span className="mana-member-info">
                      <span className="mana-member-name-row">
                        <Text
                          tag="span"
                          variant="body-sm/medium"
                          color={member.nameColor ? "none" : "text-default"}
                          className="mana-member-name"
                          style={member.nameColor ? { color: member.nameColor } : undefined}
                        >
                          {member.name}
                        </Text>
                        {member.badge}
                      </span>
                      {member.subtitle != null && (
                        <Text tag="span" variant="body-xs/normal" color="text-muted" className="mana-member-subtext">
                          {member.subtitle}
                        </Text>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
