<script lang="ts">
  import type { Snippet } from "svelte";
  import type { Placement } from "@mana/core";
  import FloatingLayer from "../primitives/FloatingLayer.svelte";
  import PopoverCaret from "../primitives/PopoverCaret.svelte";

  interface Props {
    text: string;
    shortcut?: string | undefined;
    position?: Placement | undefined;
    forceOpen?: boolean | undefined;
    delay?: number | undefined;
    closeDelay?: number | undefined;
    touchMode?: "tap" | "none" | undefined;
    /** Replaces the plain `text` content (used by RichTooltip). */
    content?: Snippet | undefined;
    maxWidth?: number | string | undefined;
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
    content,
    maxWidth,
    children,
  }: Props = $props();

  let hovered = $state(false);
  let anchorEl = $state<HTMLSpanElement | null>(null);
  let openTimer: ReturnType<typeof setTimeout> | null = null;
  let closeTimer: ReturnType<typeof setTimeout> | null = null;
  let open = $derived((hovered || forceOpen) && Boolean(text || content));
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
      hovered = true;
    } else {
      openTimer = setTimeout(() => { hovered = true; openTimer = null; }, delay);
    }
  }

  function scheduleClose(immediate = false) {
    clearTimers();
    if (immediate || closeDelay <= 0) {
      hovered = false;
    } else {
      closeTimer = setTimeout(() => { hovered = false; closeTimer = null; }, closeDelay);
    }
  }

  $effect(() => () => clearTimers());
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
      hovered = !hovered;
    }
  }}
>
  {@render children?.()}
</span>

<FloatingLayer
  {open}
  onOpenChange={(v) => { if (!v) scheduleClose(true); }}
  anchor={anchorEl}
  placement={position}
  spacing={8}
  transition="tooltip"
  dismissOnClickOutside={touchMode === "tap"}
>
  {#snippet layer({ placement })}
    <div
      data-mana-component="tooltip"
      data-position={placement.split("-")[0]}
      role="tooltip"
      style:max-width={maxWidthStyle}
    >
      <PopoverCaret {placement} />
      <span class="mana-text-body-xs-medium" data-text-variant="body-xs/medium" style="color: var(--text-default);">
        {#if content}{@render content()}{:else}{text}{/if}
      </span>
      {#if shortcut && !content}
        <kbd class="mana-tooltip-shortcut">{shortcut}</kbd>
      {/if}
    </div>
  {/snippet}
</FloatingLayer>
