<script lang="ts">
  import type { Snippet } from "svelte";
  import { attachStackSwipeBack, cx, NAV_SPRING, springEasing } from "@mana/core";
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
  // "enter" plays the slide-in; afterwards the page is "idle" so removing inline swipe styles can't replay it.
  let entered = $state(false);
  // After a swipe release the page springs on from where the finger left it.
  let settle = $state<null | { kind: "cancel" | "leave-start" | "leave"; from: number; easing: string }>(null);
  let settleTimer: ReturnType<typeof setTimeout> | null = null;
  let swiping = $state(false);
  let swipeProgress = $state(0);
  let pageEl = $state<HTMLDivElement | null>(null);

  const dir = $derived(isRtl() ? -1 : 1);
  const pageStyle = $derived.by(() => {
    if (swiping) return `transform: translateX(${dir * swipeProgress * 100}%); animation: none; transition: none;`;
    if (!settle) return undefined;
    const t = `transition: transform ${NAV_SPRING.duration}ms ${settle.easing};`;
    if (settle.kind === "cancel") return `transform: translateX(0); animation: none; ${t}`;
    if (settle.kind === "leave-start") return `transform: translateX(${dir * settle.from * 100}%); animation: none; transition: none;`;
    return `transform: translateX(${dir * 100}%); animation: none; ${t}`;
  });
  const backdropStyle = $derived.by(() => {
    if (swiping) return `opacity: ${Math.max(0, 1 - swipeProgress)}; transition: none;`;
    if (!settle) return undefined;
    const t = `transition: opacity ${NAV_SPRING.duration}ms ease;`;
    if (settle.kind === "cancel") return `opacity: 1; ${t}`;
    if (settle.kind === "leave-start") return `opacity: ${Math.max(0, 1 - settle.from)}; transition: none;`;
    return `opacity: 0; ${t}`;
  });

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
      entered = false;
      // animationend can be skipped (reduced motion, hidden tab), so also settle on a timer
      const t = setTimeout(() => (entered = true), 450);
      return () => clearTimeout(t);
    }
    if (!mounted) return;
    if (settle?.kind === "leave" || settle?.kind === "leave-start") {
      // swiped away: the page is already travelling off-screen, so skip the exit animation
      const t = setTimeout(() => {
        mounted = false;
        settle = null;
        swiping = false;
        swipeProgress = 0;
      }, NAV_SPRING.duration);
      return () => clearTimeout(t);
    }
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
        entered = true;
        swiping = true;
      },
      onSwipeProgress: (p) => {
        swipeProgress = p;
      },
      onSwipeEnd: (shouldPop, velocityX, progress) => {
        const width = pageEl?.getBoundingClientRect().width || 390;
        const easing = springEasing({ ...NAV_SPRING, velocity: (velocityX * 1000) / Math.max(1, width) });
        swiping = false;
        swipeProgress = 0;
        if (settleTimer) clearTimeout(settleTimer);
        if (shouldPop) {
          settle = { kind: "leave-start", from: progress, easing };
          // let the start position paint, then spring off-screen
          requestAnimationFrame(() => requestAnimationFrame(() => {
            if (settle) settle = { ...settle, kind: "leave" };
          }));
          close();
        } else {
          settle = { kind: "cancel", from: progress, easing };
          settleTimer = setTimeout(() => (settle = null), NAV_SPRING.duration);
        }
      },
    });
  });
</script>

{#if mounted}
  <div
    use:portal
    class="mana-mobile-page-backdrop"
    data-state={exiting ? "exit" : "enter"}
    style={backdropStyle}
    role="presentation"
  >
    <div
      bind:this={pageEl}
      use:focusLock={{ enabled: true }}
      data-mana-component="mobile-page"
      data-presentation={presentation}
      data-state={exiting ? "exit" : entered ? "idle" : "enter"}
      onanimationend={(e) => {
        if (e.target === e.currentTarget && !exiting) entered = true;
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title ?? ariaLabel ?? "Page"}
      tabindex="-1"
      class={cx(className)}
      style={pageStyle}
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
