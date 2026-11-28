<script lang="ts">
  /**
   * Svelte port of the React `FloatingLayer` primitive. Handles positioning
   * (flip / shift / size / hide), reference-width matching, enter/exit
   * transitions, Escape + outside-pointer dismissal and portalling.
   */
  import type { Snippet } from "svelte";
  import { untrack } from "svelte";
  import { computeFloatingPosition, cx, floatingAutoUpdate, type Placement } from "@mana/core";
  import { portal as portalAction } from "../actions.js";

  export interface FloatingLayerInfo {
    placement: Placement;
    update: () => void;
    hidden: boolean;
  }

  interface Props {
    open: boolean;
    onOpenChange?: ((open: boolean) => void) | undefined;
    /** The reference element the layer is positioned against. */
    anchor: HTMLElement | null;
    placement?: Placement | undefined;
    spacing?: number | undefined;
    autoFlip?: boolean | undefined;
    autoShift?: boolean | undefined;
    strategy?: "fixed" | "absolute" | undefined;
    portal?: boolean | undefined;
    maxHeight?: number | undefined;
    matchReferenceWidth?: boolean | undefined;
    transition?: "none" | "dropdown" | "popover" | "tooltip" | undefined;
    dismissOnEscapeKey?: boolean | undefined;
    dismissOnClickOutside?: boolean | undefined;
    class?: string | undefined;
    layer: Snippet<[FloatingLayerInfo]>;
  }

  let {
    open,
    onOpenChange,
    anchor,
    placement = "bottom",
    spacing = 8,
    autoFlip = true,
    autoShift = true,
    strategy = "fixed",
    portal = true,
    maxHeight,
    matchReferenceWidth = false,
    transition = "none",
    dismissOnEscapeKey = true,
    dismissOnClickOutside = true,
    class: className,
    layer,
  }: Props = $props();

  let floatingEl = $state<HTMLDivElement | null>(null);
  let mounted = $state(untrack(() => open));
  let phase = $state<"initial" | "open" | "close">(untrack(() => (open ? "open" : "initial")));
  let pos = $state({
    x: 0,
    y: 0,
    placement: untrack(() => placement) as Placement,
    hidden: false,
    ready: false,
    maxH: undefined as number | undefined,
    refW: undefined as number | undefined,
  });

  const durationMs = $derived(
    transition === "dropdown" ? 100 : transition === "tooltip" ? 120 : transition === "popover" ? 160 : 0,
  );

  $effect(() => {
    const isOpen = open;
    const duration = durationMs;
    if (isOpen) {
      mounted = true;
      phase = "initial";
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => (phase = "open"));
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }
    if (untrack(() => mounted)) {
      if (duration === 0) {
        mounted = false;
        phase = "initial";
        return;
      }
      phase = "close";
      const timer = setTimeout(() => {
        mounted = false;
        phase = "initial";
      }, duration);
      return () => clearTimeout(timer);
    }
  });

  function update() {
    if (!anchor || !floatingEl) return;
    if (matchReferenceWidth) {
      const w = anchor.getBoundingClientRect().width;
      if (w > 0) {
        floatingEl.style.minWidth = `${w}px`;
        floatingEl.style.width = `${w}px`;
      }
    }
    void computeFloatingPosition(anchor, floatingEl, {
      placement,
      strategy,
      spacing,
      autoFlip,
      autoShift,
      ...(maxHeight != null ? { maxHeight } : {}),
      matchReferenceWidth,
    }).then((res) => {
      pos = {
        x: res.x,
        y: res.y,
        placement: res.placement,
        hidden: res.referenceHidden,
        ready: true,
        maxH: res.availableHeight,
        refW: res.referenceWidth,
      };
    });
  }

  $effect(() => {
    // re-run whenever the inputs that affect positioning change
    void [placement, spacing, strategy, autoFlip, autoShift, maxHeight, matchReferenceWidth];
    if (!mounted || !anchor || !floatingEl) return;
    update();
    return floatingAutoUpdate(anchor, floatingEl, update);
  });

  $effect(() => {
    if (!open || !dismissOnEscapeKey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange?.(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  $effect(() => {
    if (!open || !dismissOnClickOutside) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (anchor?.contains(target)) return;
      if (floatingEl?.contains(target)) return;
      onOpenChange?.(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  });

  const baseSide = $derived(pos.placement.split("-")[0]);
  const origin = $derived(
    baseSide === "top" ? "50% 100%" : baseSide === "bottom" ? "50% 0%" : baseSide === "left" ? "100% 50%" : "0% 50%",
  );
  const transitionStyle = $derived.by(() => {
    const visible = phase === "open";
    if (transition === "dropdown") {
      return `transform-origin:${baseSide === "top" ? "bottom center" : "top center"};opacity:${visible ? 1 : 0};transform:${visible ? "scaleY(1)" : "scaleY(0.96)"};transition:opacity 100ms ease-out, transform 100ms ease-out;`;
    }
    if (transition === "popover") {
      return `transform-origin:${origin};opacity:${visible ? 1 : 0};transform:${visible ? "scale(1)" : "scale(0.95)"};transition:opacity 160ms ease-out, transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1);`;
    }
    if (transition === "tooltip") {
      return `transform-origin:${origin};opacity:${visible ? 1 : 0};transform:${visible ? "scale(1)" : "scale(0.95)"};transition:opacity 120ms ease-out, transform 120ms ease-out;`;
    }
    return "";
  });
  const layerStyle = $derived(
    `position:${strategy};top:${pos.y}px;left:${pos.x}px;visibility:${pos.hidden || !pos.ready ? "hidden" : "visible"};` +
      (matchReferenceWidth && pos.refW ? `min-width:${pos.refW}px;width:${pos.refW}px;` : "") +
      (pos.maxH != null ? `--custom-floating-layer-max-height:${pos.maxH}px;` : ""),
  );
</script>

{#if mounted}
  <div
    bind:this={floatingEl}
    use:portalAction={portal}
    data-popover-layer="true"
    data-placement={pos.placement}
    class={cx("mana-floating-layer", className)}
    style={layerStyle}
  >
    {#if transition !== "none"}
      <div style={`width:100%;${transitionStyle}`}>
        {@render layer({ placement: pos.placement, update, hidden: pos.hidden })}
      </div>
    {:else}
      {@render layer({ placement: pos.placement, update, hidden: pos.hidden })}
    {/if}
  </div>
{/if}
