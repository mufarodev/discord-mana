import React, { type ReactNode } from "react";
import { cx } from "@mana/core";
import { Text } from "@mana/react";

export interface AppTopBarProps {
  leading?: ReactNode;
  center?: ReactNode;
  trailing?: ReactNode;
  centerAlign?: "start" | "center";
  height?: number;
  className?: string;
}

export function AppTopBar({
  leading,
  center,
  trailing,
  centerAlign = "start",
  height,
  className,
}: AppTopBarProps) {
  return (
    <header
      className={cx("mana-app-topbar", className)}
      data-center-align={centerAlign}
      style={height != null ? { height: `${height}px` } : undefined}
    >
      <div className="mana-app-topbar-leading">{leading}</div>
      {center != null && <div className="mana-app-topbar-center">{center}</div>}
      <div className="mana-app-topbar-trailing">{trailing}</div>
    </header>
  );
}

export interface AppStatusHintProps {
  keys: string;
  label: string;
}

export function AppStatusHint({ keys, label }: AppStatusHintProps) {
  return (
    <span className="mana-app-status-hint">
      <kbd className="mana-app-status-kbd">{keys}</kbd>
      <Text tag="span" variant="body-xs/normal" color="text-muted">
        {label}
      </Text>
    </span>
  );
}

export interface AppStatusBarProps {
  leading?: ReactNode;
  trailing?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function AppStatusBar({ leading, trailing, children, className }: AppStatusBarProps) {
  return (
    <footer className={cx("mana-app-statusbar", className)}>
      <div className="mana-app-statusbar-leading">
        {leading}
        {children}
      </div>
      {trailing != null && <div className="mana-app-statusbar-trailing">{trailing}</div>}
    </footer>
  );
}
