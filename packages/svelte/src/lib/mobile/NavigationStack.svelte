<script lang="ts">
  import type { Snippet } from "svelte";
  import {
    attachStackSwipeBack,
    cx,
    NAV_SCRIM_OPACITY,
    NAV_SPRING,
    settleStackExit,
    settleStackReturn,
  } from "@mana/core";
  import NavigatorHeader from "./NavigatorHeader.svelte";
  import {
    setNavigationStackContext,
    type NavigationPresentation,
    type NavigationStackContext,
    type NavigationStackEntry,
  } from "./navigationStack.js";

  interface Props {
    initialScreen: string;
    initialTitle?: string | undefined;
    initialSubtitle?: string | undefined;
    initialParams?: Record<string, unknown> | undefined;
    gestureEnabled?: boolean | undefined;
    gestureResponseDistance?: number | undefined;
    syncHistory?: boolean | undefined;
    screen: Snippet<[NavigationStackEntry, NavigationStackContext]>;
    class?: string | undefined;
  }

  let {
    initialScreen,
    initialTitle,
    initialSubtitle,
    initialParams,
    gestureEnabled = true,
    gestureResponseDistance = 50,
    syncHistory = false,
    screen,
    class: className = "",
  }: Props = $props();

  let seq = 0;
  let stack = $state<NavigationStackEntry[]>([
    {
      key: `nav-${++seq}`,
      id: initialScreen,
      title: initialTitle,
      subtitle: initialSubtitle,
      params: initialParams,
    },
  ]);

  let enteringKey = $state<string | null>(null);
  let exiting = $state<{
    entry: NavigationStackEntry;
    fromProgress?: number | undefined;
    velocityX?: number | undefined;
  } | null>(null);
  let returning = $state<{
    key: string;
    fromProgress: number;
    velocityX: number;
  } | null>(null);
  let swiping = $state(false);
  let swipeProgress = $state(0);
  let rootEl = $state<HTMLDivElement | null>(null);
  let exitTimer: ReturnType<typeof setTimeout> | null = null;

  function clearExit(expectedKey?: string) {
    if (expectedKey && exiting?.entry.key !== expectedKey) return;
    if (exitTimer) {
      clearTimeout(exitTimer);
      exitTimer = null;
    }
    exiting = null;
    returning = null;
  }

  function scheduleClearExit(key: string) {
    if (exitTimer) clearTimeout(exitTimer);
    exitTimer = setTimeout(() => {
      clearExit(key);
    }, NAV_SPRING.duration + 60);
  }

  function push<P = Record<string, unknown>>(
    id: string,
    params?: P,
    options?: { title?: string; subtitle?: string; presentation?: NavigationPresentation },
  ) {
    const entry: NavigationStackEntry = {
      key: `nav-${++seq}`,
      id,
      params: params as Record<string, unknown> | undefined,
      title: options?.title,
      subtitle: options?.subtitle,
      presentation: options?.presentation,
    };
    clearExit();
    enteringKey = entry.key;
    stack = [...stack, entry];
    if (syncHistory && typeof window !== "undefined") {
      window.history.pushState({ manaNavKey: entry.key }, "");
    }
  }

  function popInternal(swipe?: { progress: number; velocityX: number }) {
    if (stack.length <= 1) return;
    const popped = stack[stack.length - 1];
    const nextTop = stack[stack.length - 2];
    enteringKey = null;
    exiting = { entry: popped, fromProgress: swipe?.progress, velocityX: swipe?.velocityX };
    returning =
      swipe && nextTop
        ? { key: nextTop.key, fromProgress: swipe.progress, velocityX: swipe.velocityX }
        : null;
    stack = stack.slice(0, -1);
    scheduleClearExit(popped.key);
  }

  function pop() {
    popInternal();
  }

  function popToRoot() {
    if (stack.length <= 1) return;
    const popped = stack[stack.length - 1];
    enteringKey = null;
    returning = null;
    exiting = { entry: popped };
    stack = [stack[0]];
    scheduleClearExit(popped.key);
  }

  function replace<P = Record<string, unknown>>(
    id: string,
    params?: P,
    options?: { title?: string; subtitle?: string; presentation?: NavigationPresentation },
  ) {
    const entry: NavigationStackEntry = {
      key: `nav-${++seq}`,
      id,
      params: params as Record<string, unknown> | undefined,
      title: options?.title,
      subtitle: options?.subtitle,
      presentation: options?.presentation,
    };
    enteringKey = entry.key;
    stack = [...stack.slice(0, -1), entry];
  }

  const ctx: NavigationStackContext = {
    get stack() {
      return stack;
    },
    get depth() {
      return stack.length;
    },
    get canGoBack() {
      return stack.length > 1;
    },
    push,
    pop,
    popToRoot,
    replace,
  };
  setNavigationStackContext(ctx);

  let topPresentation = $derived<NavigationPresentation>(
    stack[stack.length - 1]?.presentation ?? "card",
  );

  // Keep the exiting screen in the same keyed #each list so Svelte preserves the DOM subtree
  // (no frame flash or scroll reset on finger lift).
  let renderedEntries = $derived(exiting ? [...stack, exiting.entry] : stack);

  $effect(() => {
    if (!rootEl || !gestureEnabled) return;
    return attachStackSwipeBack(rootEl, {
      getWidth: () => rootEl?.getBoundingClientRect().width || 390,
      canSwipeBack: () => stack.length > 1 && (stack[stack.length - 1]?.presentation ?? "card") === "card",
      edgeWidth: gestureResponseDistance,
      onSwipeStart: () => {
        enteringKey = null;
        returning = null;
        swiping = true;
      },
      onSwipeProgress: (p) => {
        swipeProgress = p;
      },
      onSwipeEnd: (shouldPop, velocityX, progress) => {
        swiping = false;
        swipeProgress = 0;
        if (shouldPop) popInternal({ progress, velocityX });
      },
    });
  });

  $effect(() => {
    if (!syncHistory || typeof window === "undefined") return;
    const onPop = () => {
      if (stack.length > 1) popInternal();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  });

  function isRtl(): boolean {
    if (!rootEl || typeof getComputedStyle === "undefined") return false;
    return getComputedStyle(rootEl).direction === "rtl";
  }

  interface TransitionParams {
    swipingTop: boolean;
    swipingUnder: boolean;
    swipeProgress: number;
    exiting: { entry: NavigationStackEntry; fromProgress?: number | undefined; velocityX?: number | undefined } | null;
    returning: { key: string; fromProgress: number; velocityX: number } | null;
  }

  /**
   * Exclusively owns inline `transform` / `transition` on each screen node so Svelte's `style:transform`
   * never clears `transform` after `settleStackExit` / `settleStackReturn` starts a release transition.
   */
  function manageScreenTransition(node: HTMLElement, initial: TransitionParams) {
    let cleanupExit: (() => void) | null = null;
    let cleanupReturn: (() => void) | null = null;
    let activeExitKey: string | null = null;
    let activeReturnKey: string | null = null;
    let wasSwiping = false;

    function apply(params: TransitionParams) {
      if (params.exiting) {
        wasSwiping = false;
        const key = params.exiting.entry.key;
        if (activeExitKey !== key) {
          activeExitKey = key;
          cleanupExit?.();
          if (params.exiting.fromProgress !== undefined) {
            cleanupExit = settleStackExit(node, {
              fromProgress: params.exiting.fromProgress,
              velocityX: params.exiting.velocityX ?? 0,
              width: rootEl?.getBoundingClientRect().width,
              rtl: isRtl(),
              onDone: () => clearExit(key),
            });
          } else {
            const onAnimEnd = (e: AnimationEvent) => {
              if (e.target === node) clearExit(key);
            };
            node.addEventListener("animationend", onAnimEnd);
            cleanupExit = () => node.removeEventListener("animationend", onAnimEnd);
          }
        }
        return;
      }

      if (params.returning) {
        wasSwiping = false;
        if (activeReturnKey !== params.returning.key) {
          activeReturnKey = params.returning.key;
          cleanupReturn?.();
          cleanupReturn = settleStackReturn(node, {
            fromProgress: params.returning.fromProgress,
            velocityX: params.returning.velocityX,
            width: rootEl?.getBoundingClientRect().width,
            rtl: isRtl(),
          });
        }
        return;
      }

      if (activeReturnKey !== null) {
        activeReturnKey = null;
        cleanupReturn?.();
        cleanupReturn = null;
      }

      if (params.swipingTop) {
        wasSwiping = true;
        node.style.transform = `translateX(${(isRtl() ? -1 : 1) * params.swipeProgress * 100}%)`;
      } else if (params.swipingUnder) {
        wasSwiping = true;
        node.style.transform = `translateX(${(isRtl() ? 30 : -30) * (1 - params.swipeProgress)}%)`;
      } else if (wasSwiping) {
        wasSwiping = false;
        node.style.transform = "";
      }
    }

    apply(initial);
    return {
      update(next: TransitionParams) {
        apply(next);
      },
      destroy() {
        cleanupExit?.();
        cleanupReturn?.();
      },
    };
  }
</script>

<div
  bind:this={rootEl}
  data-mana-component="navigation-stack"
  data-swiping={swiping ? "true" : undefined}
  class={cx(className)}
>
  {#each renderedEntries as entry, idx (entry.key)}
    {@const isExiting = exiting !== null && entry.key === exiting.entry.key}
    {@const layer = isExiting
      ? "exiting"
      : idx === stack.length - 1
        ? "top"
        : idx === stack.length - 2
          ? "under"
          : "hidden"}
    {@const pres = entry.presentation ?? "card"}
    {@const isSwipingTop = swiping && layer === "top"}
    {@const isSwipingUnder = swiping && layer === "under"}
    {@const showHeader = Boolean(entry.title || entry.subtitle || idx > 0 || isExiting)}
    <div
      data-mana-component="navigator-screen"
      data-presentation={pres}
      data-layer={layer}
      data-entering={layer === "top" && enteringKey === entry.key && idx > 0 ? "true" : undefined}
      data-has-shadow={(idx > 0 || isExiting) && pres === "card" ? "true" : undefined}
      data-under-presentation={layer === "under" ? topPresentation : undefined}
      data-swiping={isSwipingTop || isSwipingUnder ? "true" : undefined}
      aria-hidden={layer !== "top" ? "true" : undefined}
      use:manageScreenTransition={{
        swipingTop: isSwipingTop,
        swipingUnder: isSwipingUnder,
        swipeProgress,
        exiting: isExiting ? exiting : null,
        returning: !isExiting && returning?.key === entry.key ? returning : null,
      }}
    >
      {#if showHeader}
        <NavigatorHeader
          title={entry.title}
          subtitle={entry.subtitle}
          bordered
          leadingAction={pres === "modal" ? "close" : "back"}
          onback={idx > 0 || isExiting ? pop : undefined}
        />
      {/if}
      <div class="mana-nav-screen-body">
        {@render screen(entry, ctx)}
      </div>
      {#if layer === "under"}
        <div
          class="mana-nav-screen-scrim"
          style:opacity={isSwipingUnder ? Math.max(0, (1 - swipeProgress) * NAV_SCRIM_OPACITY) : undefined}
          aria-hidden="true"
        ></div>
      {/if}
    </div>
  {/each}
</div>
