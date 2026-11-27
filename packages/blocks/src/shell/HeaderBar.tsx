import React, { type ReactNode } from "react";
import { cx } from "@mana/core";
import { SearchBar, Text, Tooltip } from "@mana/react";

export interface HeaderBarAction {
  id: string;
  label: string;
  icon: ReactNode;
  active?: boolean;
  dot?: boolean;
  onClick?: () => void;
}

export interface HeaderBarProps {
  icon?: ReactNode;
  title: ReactNode;
  badge?: ReactNode;
  topic?: ReactNode;
  onTopicClick?: () => void;
  actions?: HeaderBarAction[];
  searchable?: boolean;
  searchValue?: string;
  searchPlaceholder?: string;
  onSearchChange?: (query: string) => void;
  trailing?: ReactNode;
  className?: string;
}

export function HeaderBar({
  icon,
  title,
  badge,
  topic,
  onTopicClick,
  actions,
  searchable = false,
  searchValue,
  searchPlaceholder = "Search",
  onSearchChange,
  trailing,
  className,
}: HeaderBarProps) {
  const TopicTag = onTopicClick ? "button" : "span";

  return (
    <header className={cx("mana-header-bar", className)}>
      <div className="mana-header-bar-leading">
        {icon != null && (
          <span className="mana-header-bar-icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <Text tag="h1" variant="heading-sm/semibold" color="text-strong" className="mana-header-bar-title">
          {title}
        </Text>
        {badge}
        {topic != null && (
          <>
            <span className="mana-header-bar-divider" aria-hidden="true" />
            <TopicTag
              {...(onTopicClick ? { type: "button" as const, onClick: onTopicClick } : {})}
              className="mana-header-bar-topic"
              data-clickable={onTopicClick ? "true" : undefined}
            >
              <Text tag="span" variant="body-sm/normal" color="currentColor">
                {topic}
              </Text>
            </TopicTag>
          </>
        )}
      </div>

      <div className="mana-header-bar-trailing">
        {actions?.map((act) => (
          <Tooltip key={act.id} text={act.label} position="bottom">
            <button
              type="button"
              className="mana-header-bar-action"
              aria-label={act.label}
              aria-pressed={act.active}
              data-active={act.active ? "true" : undefined}
              onClick={act.onClick}
            >
              {act.icon}
              {act.dot && <span className="mana-header-bar-action-dot" aria-hidden="true" />}
            </button>
          </Tooltip>
        ))}

        {searchable && (
          <div className="mana-header-bar-search">
            <SearchBar
              size="sm"
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              value={searchValue}
              onQueryChange={onSearchChange}
              onClear={() => onSearchChange?.("")}
            />
          </div>
        )}

        {trailing}
      </div>
    </header>
  );
}
