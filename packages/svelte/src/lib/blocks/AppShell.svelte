<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface AppShellTitleBar {
    leading?: Snippet | undefined;
    icon?: Snippet | undefined;
    title?: string | undefined;
    trailing?: Snippet | undefined;
  }

  export type AppShellSurfaceStyle = "inset" | "docked";
</script>

<script lang="ts">
  /** Port of the React `AppShell` block (title bar, rail / sidebar / dock, resizable edges, aside, status bar). */
  import { cx } from "@mana/core";
  import Text from "../primitives/Text.svelte";

  interface Props {
    topBar?: Snippet | undefined;
    titleBar?: AppShellTitleBar | undefined;
    rail?: Snippet | undefined;
    sidebar?: Snippet | undefined;
    sidebarStyle?: "outer" | "surface" | undefined;
    dock?: Snippet | undefined;
    surfaceStyle?: AppShellSurfaceStyle | undefined;
    header?: Snippet | undefined;
    aside?: Snippet | undefined;
    asideOpen?: boolean | undefined;
    statusBar?: Snippet | undefined;
    resizableSidebar?: boolean | undefined;
    resizableAside?: boolean | undefined;
    defaultSidebarWidth?: number | undefined;
    minSidebarWidth?: number | undefined;
    maxSidebarWidth?: number | undefined;
    defaultAsideWidth?: number | undefined;
    minAsideWidth?: number | undefined;
    maxAsideWidth?: number | undefined;
    framed?: boolean | undefined;
    height?: number | string | undefined;
    class?: string | undefined;
    children?: Snippet | undefined;
  }

  let {
    topBar,
    titleBar,
    rail,
    sidebar,
    sidebarStyle = "outer",
    dock,
    surfaceStyle = "inset",
    header,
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
    class: className,
    children,
  }: Props = $props();

  let sidebarWidth = $state(defaultSidebarWidth);
  let asideWidth = $state(defaultAsideWidth);
  let draggingEdge = $state<"sidebar" | "aside" | null>(null);
  let dragStart: { x: number; width: number } | null = null;

  function startDrag(edge: "sidebar" | "aside", e: PointerEvent) {
    e.preventDefault();
    dragStart = { x: e.clientX, width: edge === "sidebar" ? sidebarWidth : asideWidth };
    draggingEdge = edge;
  }

  $effect(() => {
    const edge = draggingEdge;
    if (!edge) return;
    const onMove = (e: PointerEvent) => {
      if (!dragStart) return;
      const dx = e.clientX - dragStart.x;
      if (edge === "sidebar") sidebarWidth = Math.min(maxSidebarWidth, Math.max(minSidebarWidth, dragStart.width + dx));
      else asideWidth = Math.min(maxAsideWidth, Math.max(minAsideWidth, dragStart.width - dx));
    };
    const onUp = () => {
      draggingEdge = null;
      dragStart = null;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  });

  const style = $derived(
    [
      `--mana-sidebar-width: ${sidebarWidth}px`,
      `--mana-aside-width: ${asideWidth}px`,
      height != null ? `height: ${typeof height === "number" ? `${height}px` : height}` : "",
    ]
      .filter(Boolean)
      .join("; "),
  );
  const hasNav = $derived(Boolean(rail || sidebar || dock));
</script>

<div
  class={cx("mana-app-shell", className)}
  data-framed={framed ? "true" : undefined}
  data-surface-style={surfaceStyle}
  data-has-statusbar={statusBar ? "true" : undefined}
  data-dragging={draggingEdge != null ? "true" : undefined}
  {style}
>
  {#if titleBar}
    <div class="mana-shell-titlebar">
      <div class="mana-shell-titlebar-leading">{#if titleBar.leading}{@render titleBar.leading()}{/if}</div>
      <div class="mana-shell-titlebar-center">
        {#if titleBar.icon}{@render titleBar.icon()}{/if}
        {#if titleBar.title != null}
          <Text tag="span" variant="body-sm/medium" color="currentColor">{titleBar.title}</Text>
        {/if}
      </div>
      <div class="mana-shell-titlebar-trailing">{#if titleBar.trailing}{@render titleBar.trailing()}{/if}</div>
    </div>
  {:else if topBar}
    {@render topBar()}
  {/if}

  <div class="mana-shell-body">
    {#if hasNav}
      <div class="mana-shell-nav" data-has-rail={rail ? "true" : "false"} data-sidebar-style={sidebarStyle}>
        {#if rail}<div class="mana-shell-nav-rail">{@render rail()}</div>{/if}
        {#if sidebar}<div class="mana-shell-nav-sidebar">{@render sidebar()}</div>{/if}
        {#if dock}<div class="mana-shell-dock-slot">{@render dock()}</div>{/if}
        {#if resizableSidebar && sidebar}
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize sidebar"
            class="mana-shell-resize-handle mana-shell-resize-handle--right"
            data-dragging={draggingEdge === "sidebar" ? "true" : undefined}
            onpointerdown={(e) => startDrag("sidebar", e)}
          ></div>
        {/if}
      </div>
    {/if}

    <div class="mana-shell-surface-wrap">
      <div class="mana-shell-surface">
        <div class="mana-shell-primary">
          {#if header}{@render header()}{/if}
          <main class="mana-shell-content">{@render children?.()}</main>
        </div>

        {#if aside && asideOpen}
          <aside class="mana-shell-aside">
            {#if resizableAside}
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize inspector"
                class="mana-shell-resize-handle mana-shell-resize-handle--left"
                data-dragging={draggingEdge === "aside" ? "true" : undefined}
                onpointerdown={(e) => startDrag("aside", e)}
              ></div>
            {/if}
            {@render aside()}
          </aside>
        {/if}
      </div>
    </div>
  </div>

  {#if statusBar}{@render statusBar()}{/if}
</div>
