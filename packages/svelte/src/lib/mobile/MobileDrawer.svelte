<script lang="ts">
  import type { Snippet } from "svelte";
  import { attachHorizontalDrawerDrag, cx } from "@mana/core";

  interface Props {
    open?: boolean | undefined;
    side?: "left" | "right" | undefined;
    edgeWidth?: number | undefined;
    width?: number | string | undefined;
    onopenchange?: ((open: boolean) => void ) | undefined;
    drawer?: Snippet | undefined;
    children?: Snippet | undefined;
    class?: string | undefined;
  }

  let {
    open = $bindable(false),
    side = "left",
    edgeWidth = 40,
    width,
    onopenchange,
    drawer,
    children,
    class: className = "",
  }: Props = $props();

  let rootEl = $state<HTMLDivElement | null>(null);
  let panelEl = $state<HTMLElement | null>(null);
  let dragging = $state(false);
  let dragProgress = $state<number | null>(null);

  let progress = $derived(dragProgress ?? (open ? 1 : 0));
  let translatePct = $derived(side === "left" ? (progress - 1) * 100 : (1 - progress) * 100);
  let interactiveScrim = $derived(progress > 0.01);

  function setOpen(next: boolean) {
    if (next === open) return;
    open = next;
    onopenchange?.(next);
  }

  $effect(() => {
    if (!rootEl) return;
    return attachHorizontalDrawerDrag(rootEl, {
      getDrawerWidth: () => panelEl?.getBoundingClientRect().width || 300,
      isOpen: () => open,
      side,
      edgeWidth,
      onDragStart: () => {
        dragging = true;
      },
      onDragProgress: (p) => {
        dragProgress = p;
      },
      onDragEnd: (shouldOpen) => {
        dragging = false;
        dragProgress = null;
        setOpen(shouldOpen);
      },
    });
  });
</script>

<div
  bind:this={rootEl}
  data-mana-component="mobile-drawer"
  class={cx(className)}
  style:--mana-drawer-width={width !== undefined ? (typeof width === "number" ? `${width}px` : width) : undefined}
>
  <div class="mana-mobile-drawer-content">
    {@render children?.()}
  </div>
  <div
    class="mana-mobile-drawer-scrim"
    data-dragging={dragging ? "true" : undefined}
    aria-hidden={!interactiveScrim}
    style:opacity={progress}
    style:pointer-events={interactiveScrim ? "auto" : "none"}
    role="presentation"
    onclick={() => setOpen(false)}
  ></div>
  <aside
    bind:this={panelEl}
    class="mana-mobile-drawer-panel"
    data-side={side}
    data-dragging={dragging ? "true" : undefined}
    aria-hidden={!open && !dragging}
    style:transform="translateX({translatePct}%)"
  >
    {@render drawer?.()}
  </aside>
</div>
