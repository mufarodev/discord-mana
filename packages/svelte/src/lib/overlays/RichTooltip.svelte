<script lang="ts">
  import type { Snippet } from "svelte";
  import { getBasePlacement, type Placement } from "@mana/core";
  import { floating, portal } from "../actions.js";

  interface Props {
    title: string;
    body?: string | undefined;
    position?: Placement | undefined;
    forceOpen?: boolean | undefined;
    delay?: number | undefined;
    closeDelay?: number | undefined;
    touchMode?: "tap" | "none" | undefined;
    maxWidth?: number | string | undefined;
    graphic?: Snippet | undefined;
    content?: Snippet | undefined;
    children?: Snippet | undefined;
  }

  let {
    title,
    body,
    position = "top",
    forceOpen = false,
    delay = 0,
    closeDelay = 0,
    touchMode = "tap",
    maxWidth,
    graphic,
    content,
    children,
  }: Props = $props();

  let open = $state(false);
  let anchorEl = $state<HTMLSpanElement | null>(null);
  let openTimer: ReturnType<typeof setTimeout> | null = null;
  let closeTimer: ReturnType<typeof setTimeout> | null = null;
  let visible = $derived((open || forceOpen) && Boolean(title || body || content));
  let maxWidthStyle = $derived(
    maxWidth == null ? undefined : typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth,
  );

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
    data-rich="true"
    data-position={getBasePlacement(position)}
    role="tooltip"
    style:max-width={maxWidthStyle}
  >
    {#if graphic}
      <div class="mana-rich-tooltip-graphic">
        {@render graphic()}
      </div>
    {/if}
    <div class="mana-rich-tooltip-body">
      {#if title}
        <span class="mana-text-body-sm-semibold" style="color: var(--text-strong);">{title}</span>
      {/if}
      {#if content}
        <div class="mana-text-body-xs-normal" style="color: var(--text-subtle);">
          {@render content()}
        </div>
      {:else if body}
        <span class="mana-text-body-xs-normal" style="color: var(--text-subtle);">{body}</span>
      {/if}
    </div>
  </div>
{/if}
