<script lang="ts">
  import type { Snippet } from "svelte";
  import { attachStackSwipeBack, cx } from "@mana/core";
  import { focusLock, lockBodyScroll, portal } from "../actions.js";
  import NavigatorHeader from "./NavigatorHeader.svelte";
  import type { NavigationPresentation } from "./navigationStack.js";

  interface Props {
    open?: boolean | undefined;
    title?: string | undefined;
    subtitle?: string | undefined;
    presentation?: NavigationPresentation | undefined;
    leadingAction?: "back" | "close" | "none" | undefined;
    dismissible?: boolean | undefined;
    gestureEnabled?: boolean | undefined;
    gestureResponseDistance?: number | undefined;
    bordered?: boolean | undefined;
    "aria-label"?: string | undefined;
    class?: string | undefined;
    onclose?: ((() => void) ) | undefined;
    headerAvatar?: Snippet | undefined;
    headerLeading?: Snippet | undefined;
    headerTrailing?: Snippet | undefined;
    children?: Snippet | undefined;
    footer?: Snippet | undefined;
  }

  let {
    open = $bindable(false),
    title,
    subtitle,
    presentation = "card",
    leadingAction,
    dismissible = true,
    gestureEnabled = true,
    gestureResponseDistance = 50,
    bordered = true,
    "aria-label": ariaLabel,
    class: className = "",
    onclose,
    headerAvatar,
    headerLeading,
    headerTrailing,
    children,
    footer,
  }: Props = $props();

  let mounted = $state(false);
  let exiting = $state(false);
  let swiping = $state(false);
  let swipeProgress = $state(0);
  let pageEl = $state<HTMLDivElement | null>(null);

  let resolvedLeadingAction = $derived(
    leadingAction ?? (presentation === "modal" ? "close" : "back"),
  );

  function isRtl(): boolean {
    if (!pageEl || typeof getComputedStyle === "undefined") return false;
    return getComputedStyle(pageEl).direction === "rtl";
  }

  function close() {
    if (!open) return;
    open = false;
    onclose?.();
  }

  $effect(() => {
    if (open) {
      mounted = true;
      exiting = false;
      return;
    }
    if (!mounted) return;
    exiting = true;
    const t = setTimeout(() => {
      mounted = false;
      exiting = false;
      swiping = false;
      swipeProgress = 0;
    }, 250);
    return () => clearTimeout(t);
  });

  $effect(() => {
    if (!open || typeof document === "undefined") return;
    const unlock = lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (dismissible && e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
    };
  });

  $effect(() => {
    if (!mounted || !open || !pageEl || !gestureEnabled || !dismissible || presentation !== "card") return;
    return attachStackSwipeBack(pageEl, {
      getWidth: () => pageEl?.getBoundingClientRect().width || 390,
      canSwipeBack: () => open && dismissible,
      edgeWidth: gestureResponseDistance,
      onSwipeStart: () => {
        swiping = true;
      },
      onSwipeProgress: (p) => {
        swipeProgress = p;
      },
      onSwipeEnd: (shouldPop) => {
        swiping = false;
        swipeProgress = 0;
        if (shouldPop) close();
      },
    });
  });
</script>

{#if mounted}
  <div
    use:portal
    class="mana-mobile-page-backdrop"
    data-state={exiting ? "exit" : "enter"}
    style:opacity={swiping ? Math.max(0, 1 - swipeProgress) : undefined}
    role="presentation"
  >
    <div
      bind:this={pageEl}
      use:focusLock={{ enabled: true }}
      data-mana-component="mobile-page"
      data-presentation={presentation}
      data-state={exiting ? "exit" : "enter"}
      role="dialog"
      aria-modal="true"
      aria-label={title ?? ariaLabel ?? "Page"}
      tabindex="-1"
      class={cx(className)}
      style:transform={swiping ? `translateX(${(isRtl() ? -1 : 1) * swipeProgress * 100}%)` : undefined}
      style:animation={swiping ? "none" : undefined}
    >
      {#if title || subtitle || headerAvatar || headerLeading || headerTrailing || resolvedLeadingAction !== "none"}
        <NavigatorHeader
          {title}
          {subtitle}
          {bordered}
          leadingAction={resolvedLeadingAction === "none" ? undefined : resolvedLeadingAction}
          onback={dismissible && resolvedLeadingAction !== "none" ? close : undefined}
          avatar={headerAvatar}
          leading={headerLeading}
          trailing={headerTrailing}
        />
      {/if}

      <div class="mana-mobile-page-body">
        {@render children?.()}
      </div>

      {#if footer}
        <div class="mana-mobile-page-footer">
          {@render footer()}
        </div>
      {/if}
    </div>
  </div>
{/if}
