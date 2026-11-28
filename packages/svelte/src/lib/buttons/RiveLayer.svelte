<script module lang="ts">
  export interface RiveLayerHandle {
    play: () => void;
    pause: () => void;
  }
</script>

<script lang="ts">
  /** Port of React `RiveLayer`: a canvas driven by `@rive-app/canvas-single` (optional peer dependency). */
  import { EXPRESSIVE_BUTTON_RIV_BASE64 } from "@mana/core";

  interface Props {
    artboard: string;
    stateMachine: string;
    class: string;
    startPaused?: boolean | undefined;
    handle?: RiveLayerHandle | undefined;
  }

  let { artboard, stateMachine, class: className, startPaused = false, handle = $bindable(undefined) }: Props = $props();

  let canvas = $state<HTMLCanvasElement | null>(null);
  let rive: any = null;
  let pausedByUs = startPaused;

  handle = {
    play: () => {
      pausedByUs = false;
      rive?.play();
    },
    pause: () => {
      pausedByUs = true;
      rive?.pause();
    },
  };

  function decodeRiv(b64: string): ArrayBuffer {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  $effect(() => {
    const el = canvas;
    if (!el) return;
    const ab = artboard;
    const sm = stateMachine;
    let cancelled = false;
    let ro: ResizeObserver | undefined;
    // Optional peer dependency (same as React): install `@rive-app/canvas-single` to enable expressive buttons.
    // @ts-ignore -- types only exist when the optional peer is installed
    import("@rive-app/canvas-single")
      .then((mod: any) => {
        if (cancelled) return;
        const { Rive, Layout, Fit } = mod;
        Rive.suppressDeprecationWarnings = ["state-machines-param"];
        const instance = new Rive({
          canvas: el,
          buffer: decodeRiv(EXPRESSIVE_BUTTON_RIV_BASE64),
          artboard: ab,
          stateMachines: sm,
          autoplay: true,
          autoBind: ab.startsWith("Hover"),
          layout: new Layout({ fit: Fit.Layout }),
          onLoad: () => {
            instance.resizeDrawingSurfaceToCanvas();
            if (pausedByUs) instance.pause();
          },
        });
        rive = instance;
        ro = new ResizeObserver(() => instance.resizeDrawingSurfaceToCanvas());
        ro.observe(el);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      ro?.disconnect();
      rive?.cleanup();
      rive = null;
    };
  });
</script>

<canvas bind:this={canvas} class={className} aria-hidden="true"></canvas>
