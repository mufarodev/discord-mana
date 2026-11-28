<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    surfaceStyle?: "inset" | "flush" | undefined;
    sidebarStyle?: "outer" | "inner" | undefined;
    framed?: boolean | undefined;
    height?: number | string | undefined;
    sidebarWidth?: number | undefined;
    asideWidth?: number | undefined;
    asideOpen?: boolean | undefined;
    topBar?: Snippet | undefined;
    rail?: Snippet | undefined;
    sidebar?: Snippet | undefined;
    dock?: Snippet | undefined;
    header?: Snippet | undefined;
    aside?: Snippet | undefined;
    statusBar?: Snippet | undefined;
    children?: Snippet | undefined;
  }

  let {
    surfaceStyle = "inset",
    sidebarStyle = "outer",
    framed = false,
    height,
    sidebarWidth = 220,
    asideWidth = 320,
    asideOpen = true,
    class: className = "",
    style = "",
    topBar,
    rail,
    sidebar,
    dock,
    header,
    aside,
    statusBar,
    children,
    ...rest
  }: Props = $props();

  let hasNav = $derived(Boolean(rail || sidebar || dock));
  let inlineStyle = $derived(
    [
      `--mana-sidebar-width: ${sidebarWidth}px`,
      `--mana-aside-width: ${asideWidth}px`,
      height != null ? `height: ${typeof height === "number" ? `${height}px` : height}` : "",
      typeof style === "string" ? style : "",
    ]
      .filter(Boolean)
      .join("; "),
  );
</script>

<div
  class={cx("mana-app-shell", className)}
  data-framed={framed ? "true" : undefined}
  data-surface-style={surfaceStyle}
  data-has-statusbar={statusBar ? "true" : undefined}
  style={inlineStyle}
  {...rest}
>
  {@render topBar?.()}
  <div class="mana-shell-body">
    {#if hasNav}
      <div
        class="mana-shell-nav"
        data-has-rail={rail ? "true" : "false"}
        data-sidebar-style={sidebarStyle}
      >
        {#if rail}
          <div class="mana-shell-nav-rail">{@render rail()}</div>
        {/if}
        {#if sidebar}
          <div class="mana-shell-nav-sidebar">{@render sidebar()}</div>
        {/if}
        {#if dock}
          <div class="mana-shell-dock-slot">{@render dock()}</div>
        {/if}
      </div>
    {/if}
    <div class="mana-shell-surface-wrap">
      <div class="mana-shell-surface">
        <div class="mana-shell-primary">
          {@render header?.()}
          <main class="mana-shell-content">
            {@render children?.()}
          </main>
        </div>
        {#if aside && asideOpen}
          <aside class="mana-shell-aside">{@render aside()}</aside>
        {/if}
      </div>
    </div>
  </div>
  {@render statusBar?.()}
</div>
