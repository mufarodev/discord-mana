<script lang="ts">
  import type { Snippet } from "svelte";
  import { attachStackSwipeBack, cx, NAV_SPRING, springEasing } from "@mana/core";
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
  let exiting = $state<{ entry: NavigationStackEntry; fromSwipe?: boolean; velocityX?: number } | null>(null);
  let swiping = $state(false);
  let swipeProgress = $state(0);
  let rootEl = $state<HTMLDivElement | null>(null);
  let exitTimer: ReturnType<typeof setTimeout> | null = null;

  function scheduleClearExit() {
    if (exitTimer) clearTimeout(exitTimer);
    exitTimer = setTimeout(() => {
      exiting = null;
      exitTimer = null;
    }, NAV_SPRING.duration);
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
    exiting = null;
    enteringKey = entry.key;
    stack = [...stack, entry];
    if (syncHistory && typeof window !== "undefined") {
      window.history.pushState({ manaNavKey: entry.key }, "");
    }
  }

  function popInternal(fromSwipe = false, velocityX = 0) {
    if (stack.length <= 1) return;
    const popped = stack[stack.length - 1];
    enteringKey = null;
    exiting = { entry: popped, fromSwipe, velocityX };
    stack = stack.slice(0, -1);
    scheduleClearExit();
  }

  function pop() {
    popInternal(false, 0);
  }

  function popToRoot() {
    if (stack.length <= 1) return;
    const popped = stack[stack.length - 1];
    enteringKey = null;
    exiting = { entry: popped };
    stack = [stack[0]];
    scheduleClearExit();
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

  $effect(() => {
    if (!rootEl || !gestureEnabled) return;
    return attachStackSwipeBack(rootEl, {
      getWidth: () => rootEl?.getBoundingClientRect().width || 390,
      canSwipeBack: () => stack.length > 1 && (stack[stack.length - 1]?.presentation ?? "card") === "card",
      edgeWidth: gestureResponseDistance,
      onSwipeStart: () => {
        enteringKey = null;
        swiping = true;
      },
      onSwipeProgress: (p) => {
        swipeProgress = p;
      },
      onSwipeEnd: (shouldPop, velocityX) => {
        swiping = false;
        swipeProgress = 0;
        if (shouldPop) popInternal(true, velocityX);
      },
    });
  });

  $effect(() => {
    if (!syncHistory || typeof window === "undefined") return;
    const onPop = () => {
      if (stack.length > 1) popInternal(false, 0);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  });

  function isRtl(): boolean {
    if (!rootEl || typeof getComputedStyle === "undefined") return false;
    return getComputedStyle(rootEl).direction === "rtl";
  }

  function getExitingStyle(item: { fromSwipe?: boolean; velocityX?: number }): string | undefined {
    if (!item.fromSwipe) return undefined;
    const width = rootEl?.getBoundingClientRect().width || 390;
    const distVelocity = ((item.velocityX ?? 0) * 1000) / Math.max(1, width);
    const easing = springEasing({ ...NAV_SPRING, velocity: distVelocity });
    const dirSign = isRtl() ? -1 : 1;
    return `animation: none; transform: translateX(${dirSign * 100}%); transition: transform ${NAV_SPRING.duration}ms ${easing};`;
  }
</script>

<div
  bind:this={rootEl}
  data-mana-component="navigation-stack"
  data-swiping={swiping ? "true" : undefined}
  class={cx(className)}
>
  {#each stack as entry, idx (entry.key)}
    {@const layer = idx === stack.length - 1 ? "top" : idx === stack.length - 2 ? "under" : "hidden"}
    {@const pres = entry.presentation ?? "card"}
    {@const isSwipingTop = swiping && layer === "top"}
    {@const isSwipingUnder = swiping && layer === "under"}
    <div
      data-mana-component="navigator-screen"
      data-presentation={pres}
      data-layer={layer}
      data-entering={layer === "top" && enteringKey === entry.key && idx > 0 ? "true" : undefined}
      data-has-shadow={idx > 0 && pres === "card" ? "true" : undefined}
      data-under-presentation={layer === "under" ? topPresentation : undefined}
      data-swiping={isSwipingTop || isSwipingUnder ? "true" : undefined}
      aria-hidden={layer !== "top" ? "true" : undefined}
      style:transform={isSwipingTop
        ? `translateX(${(isRtl() ? -1 : 1) * swipeProgress * 100}%)`
        : isSwipingUnder
          ? `translateX(${(isRtl() ? 30 : -30) * (1 - swipeProgress)}%)`
          : undefined}
    >
      {#if entry.title || entry.subtitle || idx > 0}
        <NavigatorHeader
          title={entry.title}
          subtitle={entry.subtitle}
          bordered
          leadingAction={pres === "modal" ? "close" : "back"}
          onback={idx > 0 ? pop : undefined}
        />
      {/if}
      <div class="mana-nav-screen-body">
        {@render screen(entry, ctx)}
      </div>
      {#if layer === "under"}
        <div
          class="mana-nav-screen-scrim"
          style:opacity={isSwipingUnder ? Math.max(0, (1 - swipeProgress) * 0.32) : undefined}
          aria-hidden="true"
        ></div>
      {/if}
    </div>
  {/each}

  {#if exiting}
    {@const pres = exiting.entry.presentation ?? "card"}
    <div
      data-mana-component="navigator-screen"
      data-presentation={pres}
      data-layer="exiting"
      aria-hidden="true"
      style={getExitingStyle(exiting)}
    >
      {#if exiting.entry.title || exiting.entry.subtitle}
        <NavigatorHeader
          title={exiting.entry.title}
          subtitle={exiting.entry.subtitle}
          bordered
          leadingAction={pres === "modal" ? "close" : "back"}
        />
      {/if}
      <div class="mana-nav-screen-body">
        {@render screen(exiting.entry, ctx)}
      </div>
    </div>
  {/if}
</div>
