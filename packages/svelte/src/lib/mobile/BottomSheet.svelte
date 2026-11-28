<script lang="ts">
  import type { Snippet } from "svelte";
  import { attachSheetDragHandle, cx, type SnapPoint } from "@mana/core";
  import { focusLock, lockBodyScroll, portal } from "../actions.js";
  import CloseButton from "../buttons/CloseButton.svelte";
  import DragHandle from "./DragHandle.svelte";

  interface Props {
    open?: boolean | undefined;
    snapPoints?: readonly SnapPoint[] | undefined;
    snapIndex?: number | undefined;
    dismissible?: boolean | undefined;
    showHandle?: boolean | undefined;
    title?: string | undefined;
    subtitle?: string | undefined;
    headerCentered?: boolean | undefined;
    showCloseButton?: boolean | undefined;
    contained?: boolean | undefined;
    "aria-label"?: string | undefined;
    class?: string | undefined;
    onclose?: (() => void ) | undefined;
    onsnapchange?: ((index: number) => void ) | undefined;
    headerIcon?: Snippet | undefined;
    children?: Snippet | undefined;
    footer?: Snippet | undefined;
  }

  let {
    open = $bindable(false),
    snapPoints,
    snapIndex = $bindable(0),
    dismissible = true,
    showHandle = true,
    title,
    subtitle,
    headerCentered = true,
    showCloseButton = false,
    contained = false,
    "aria-label": ariaLabel,
    class: className = "",
    onclose,
    onsnapchange,
    headerIcon,
    children,
    footer,
  }: Props = $props();

  let mounted = $state(false);
  let exiting = $state(false);
  let backdropEl = $state<HTMLDivElement | null>(null);
  let sheetEl = $state<HTMLDivElement | null>(null);
  let dragZoneEl = $state<HTMLDivElement | null>(null);
  let dragOffset = $state(0);
  let dragProgress = $state(0);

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
      dragOffset = 0;
      dragProgress = 0;
    }, 210);
    return () => clearTimeout(t);
  });

  function close() {
    open = false;
    onclose?.();
  }

  let resolvedHeight = $derived.by(() => {
    if (!snapPoints || snapPoints.length === 0) return undefined;
    const snap = snapPoints[Math.min(snapIndex, snapPoints.length - 1)];
    if (typeof snap === "number") return snap <= 1 ? `${snap * 100}%` : `${snap}px`;
    return snap;
  });

  $effect(() => {
    if (!open || contained || typeof document === "undefined") return;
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
    if (!mounted || !open || !dragZoneEl || !sheetEl) return;
    return attachSheetDragHandle(dragZoneEl, sheetEl, {
      getContainerHeight: () =>
        backdropEl?.clientHeight || (typeof window !== "undefined" ? window.innerHeight : 800),
      getSnapPoints: () => snapPoints ?? ["60%"],
      getCurrentSnapIndex: () => snapIndex,
      isDismissible: () => dismissible,
      onDragOffset: (offset, progress) => {
        dragOffset = offset;
        dragProgress = progress;
      },
      onSnapChange: (idx) => {
        snapIndex = idx;
        onsnapchange?.(idx);
      },
      onDismiss: close,
    });
  });
</script>

{#snippet sheetContent()}
  <div
    bind:this={backdropEl}
    class="mana-sheet-backdrop"
    data-contained={contained ? "true" : undefined}
    data-state={exiting ? "exit" : "enter"}
    style:opacity={dragProgress > 0 ? Math.max(0.15, 1 - dragProgress * 0.85) : undefined}
    role="presentation"
    onclick={(e) => {
      if (dismissible && !exiting && e.target === e.currentTarget) close();
    }}
  >
    <div
      bind:this={sheetEl}
      use:focusLock={{ enabled: !contained }}
      data-mana-component="bottom-sheet"
      data-state={exiting ? "exit" : "enter"}
      role="dialog"
      aria-modal={contained ? undefined : "true"}
      aria-label={title ?? ariaLabel ?? "Bottom sheet"}
      tabindex="-1"
      class={cx(className)}
      style:height={resolvedHeight}
      style:transform={dragOffset ? `translateY(${dragOffset}px)` : undefined}
    >
      <div bind:this={dragZoneEl} class="mana-sheet-drag-zone">
        {#if showHandle}
          <DragHandle />
        {/if}
        {#if title || subtitle || headerIcon || showCloseButton}
          <div class="mana-sheet-header" data-centered={headerCentered ? "true" : undefined}>
            {#if headerIcon}
              <div class="mana-sheet-header-icon">{@render headerIcon()}</div>
            {/if}
            <div class="mana-sheet-header-text">
              {#if title}
                <h2 class="mana-sheet-title">{title}</h2>
              {/if}
              {#if subtitle}
                <p class="mana-sheet-subtitle">{subtitle}</p>
              {/if}
            </div>
            {#if showCloseButton}
              <CloseButton onclick={close} />
            {/if}
          </div>
        {/if}
      </div>
      <div class="mana-sheet-body">
        {@render children?.()}
      </div>
      {#if footer}
        <div class="mana-sheet-footer">
          {@render footer()}
        </div>
      {/if}
    </div>
  </div>
{/snippet}

{#if mounted}
  {#if contained}
    {@render sheetContent()}
  {:else}
    <div use:portal>
      {@render sheetContent()}
    </div>
  {/if}
{/if}
