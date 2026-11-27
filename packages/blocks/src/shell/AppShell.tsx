import React, { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@mana/core";
import { Text } from "@mana/react";

export interface AppShellTitleBar {
  leading?: ReactNode;
  icon?: ReactNode;
  title?: ReactNode;
  trailing?: ReactNode;
}

export type AppShellSurfaceStyle = "inset" | "docked";

export interface AppShellProps {
  topBar?: AppShellTitleBar | ReactNode;
  titleBar?: AppShellTitleBar | ReactNode;
  rail?: ReactNode;
  sidebar?: ReactNode;
  sidebarStyle?: "outer" | "surface";
  dock?: ReactNode;
  surfaceStyle?: AppShellSurfaceStyle;
  header?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  asideOpen?: boolean;
  statusBar?: ReactNode;
  resizableSidebar?: boolean;
  resizableAside?: boolean;
  defaultSidebarWidth?: number;
  minSidebarWidth?: number;
  maxSidebarWidth?: number;
  defaultAsideWidth?: number;
  minAsideWidth?: number;
  maxAsideWidth?: number;
  framed?: boolean;
  height?: number | string;
  className?: string;
}

function isTitleBarConfig(tb: AppShellTitleBar | ReactNode): tb is AppShellTitleBar {
  return (
    tb != null &&
    typeof tb === "object" &&
    !React.isValidElement(tb) &&
    ("title" in tb || "icon" in tb || "leading" in tb || "trailing" in tb)
  );
}

export function AppShell({
  topBar,
  titleBar,
  rail,
  sidebar,
  sidebarStyle = "outer",
  dock,
  surfaceStyle = "inset",
  header,
  children,
  aside,
  asideOpen = true,
  statusBar,
  resizableSidebar = true,
  resizableAside = false,
  defaultSidebarWidth = 220,
  minSidebarWidth = 176,
  maxSidebarWidth = 340,
  defaultAsideWidth = 320,
  minAsideWidth = 220,
  maxAsideWidth = 520,
  framed = false,
  height,
  className,
}: AppShellProps) {
  const [sidebarWidth, setSidebarWidth] = useState(defaultSidebarWidth);
  const [asideWidth, setAsideWidth] = useState(defaultAsideWidth);
  const [draggingEdge, setDraggingEdge] = useState<"sidebar" | "aside" | null>(null);
  const dragStartRef = useRef<{ x: number; width: number } | null>(null);

  const startDrag = useCallback(
    (edge: "sidebar" | "aside") => (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      dragStartRef.current = {
        x: e.clientX,
        width: edge === "sidebar" ? sidebarWidth : asideWidth,
      };
      setDraggingEdge(edge);
    },
    [sidebarWidth, asideWidth],
  );

  useEffect(() => {
    if (!draggingEdge) return;
    const onMove = (e: PointerEvent) => {
      const start = dragStartRef.current;
      if (!start) return;
      const dx = e.clientX - start.x;
      if (draggingEdge === "sidebar") {
        setSidebarWidth(Math.min(maxSidebarWidth, Math.max(minSidebarWidth, start.width + dx)));
      } else {
        setAsideWidth(Math.min(maxAsideWidth, Math.max(minAsideWidth, start.width - dx)));
      }
    };
    const onUp = () => {
      setDraggingEdge(null);
      dragStartRef.current = null;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [draggingEdge, minSidebarWidth, maxSidebarWidth, minAsideWidth, maxAsideWidth]);

  const resolvedTopBar = topBar ?? titleBar;
  const style: React.CSSProperties = {
    ["--mana-sidebar-width" as string]: `${sidebarWidth}px`,
    ["--mana-aside-width" as string]: `${asideWidth}px`,
    ...(height != null ? { height: typeof height === "number" ? `${height}px` : height } : {}),
  };

  return (
    <div
      className={cx("mana-app-shell", className)}
      data-framed={framed ? "true" : undefined}
      data-surface-style={surfaceStyle}
      data-has-statusbar={statusBar != null ? "true" : undefined}
      data-dragging={draggingEdge != null ? "true" : undefined}
      style={style}
    >
      {resolvedTopBar != null &&
        (isTitleBarConfig(resolvedTopBar) ? (
          <div className="mana-shell-titlebar">
            <div className="mana-shell-titlebar-leading">{resolvedTopBar.leading}</div>
            <div className="mana-shell-titlebar-center">
              {resolvedTopBar.icon}
              {resolvedTopBar.title != null && (
                <Text tag="span" variant="body-sm/medium" color="currentColor">
                  {resolvedTopBar.title}
                </Text>
              )}
            </div>
            <div className="mana-shell-titlebar-trailing">{resolvedTopBar.trailing}</div>
          </div>
        ) : (
          resolvedTopBar
        ))}

      <div className="mana-shell-body">
        {(rail != null || sidebar != null || dock != null) && (
          <div
            className="mana-shell-nav"
            data-has-rail={rail != null ? "true" : "false"}
            data-sidebar-style={sidebarStyle}
          >
            {rail != null && <div className="mana-shell-nav-rail">{rail}</div>}
            {sidebar != null && <div className="mana-shell-nav-sidebar">{sidebar}</div>}
            {dock != null && <div className="mana-shell-dock-slot">{dock}</div>}
            {resizableSidebar && sidebar != null && (
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize sidebar"
                className="mana-shell-resize-handle mana-shell-resize-handle--right"
                data-dragging={draggingEdge === "sidebar" ? "true" : undefined}
                onPointerDown={startDrag("sidebar")}
              />
            )}
          </div>
        )}

        <div className="mana-shell-surface-wrap">
          <div className="mana-shell-surface">
            <div className="mana-shell-primary">
              {header}
              <main className="mana-shell-content">{children}</main>
            </div>

            {aside != null && asideOpen && (
              <aside className="mana-shell-aside">
                {resizableAside && (
                  <div
                    role="separator"
                    aria-orientation="vertical"
                    aria-label="Resize inspector"
                    className="mana-shell-resize-handle mana-shell-resize-handle--left"
                    data-dragging={draggingEdge === "aside" ? "true" : undefined}
                    onPointerDown={startDrag("aside")}
                  />
                )}
                {aside}
              </aside>
            )}
          </div>
        </div>
      </div>

      {statusBar}
    </div>
  );
}
