<script lang="ts">
  import type { Snippet } from "svelte";
  import { getBasePlacement, type Placement } from "@mana/core";
  import { floating, portal } from "../actions.js";

  interface Props {
    text: string;
    shortcut?: string | undefined;
    position?: Placement | undefined;
    forceOpen?: boolean | undefined;
    delay?: number | undefined;
    closeDelay?: number | undefined;
    touchMode?: "tap" | "none" | undefined;
    children?: Snippet | undefined;
  }

  let {
    text,
    shortcut,
    position = "top",
    forceOpen = false,
    delay = 0,
    closeDelay = 0,
    touchMode = "tap",
    children,
  }: Props = $props();

  let open = $state(false);
  let anchorEl = $state<HTMLSpanElement | null>(null);
  let openTimer: ReturnType<typeof setTimeout> | null = null;
  let closeTimer: ReturnType<typeof setTimeout> | null = null;
  let visible = $derived((open || forceOpen) && Boolean(text));

  function clearTimers() {
    if (openTimer) { clearTimeout(openTimer); openTimer = null; }
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
  }

  function scheduleOpen(immediate = false) {
    clearTimers();
    if (immediate || delay <= 0) {
      open = true;
    } else {
      openTimer = setTimeout(() => {
        open = true;
        openTimer = null;
      }, delay);
    }
  }

  function scheduleClose(immediate = false) {
    clearTimers();
    if (immediate || closeDelay <= 0) {
      open = false;
    } else {
      closeTimer = setTimeout(() => {
        open = false;
        closeTimer = null;
      }, closeDelay);
    }
  }

  $effect(() => {
    return () => clearTimers();
  });

  $effect(() => {
    if (!open || typeof document === "undefined") return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (target && anchorEl?.contains(target)) return;
      scheduleClose(true);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") scheduleClose(true);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  });
</script>

<span
  bind:this={anchorEl}
  style="display: inline-flex;"
  onmouseenter={() => scheduleOpen(false)}
  onmouseleave={() => scheduleClose(false)}
  onfocusin={() => scheduleOpen(true)}
  onfocusout={() => scheduleClose(true)}
  onpointerdown={(e) => {
    if (touchMode === "tap" && e.pointerType === "touch") {
      clearTimers();
      open = !open;
    }
  }}
>
  {@render children?.()}
</span>

{#if visible}
  <div
    use:portal
    use:floating={{ anchor: anchorEl, placement: position, spacing: 8 }}
    data-mana-component="tooltip"
    data-position={getBasePlacement(position)}
    role="tooltip"
  >
    <span class="mana-text-body-sm-medium">{text}</span>
    {#if shortcut}
      <kbd class="mana-tooltip-shortcut mana-text-body-xs-semibold">{shortcut}</kbd>
    {/if}
  </div>
{/if}
