<script lang="ts">
  /** Port of React `Popout`: an unstyled floating layer anchored to a trigger. */
  import type { Snippet } from "svelte";
  import type { Placement } from "@mana/core";
  import FloatingLayer from "../primitives/FloatingLayer.svelte";

  interface Props {
    shouldShow?: boolean | undefined;
    onRequestOpen?: (() => void) | undefined;
    onRequestClose?: (() => void) | undefined;
    position?: "top" | "bottom" | "left" | "right" | undefined;
    spacing?: number | undefined;
    renderPopout: Snippet<[{ closePopout: () => void }]>;
    children: Snippet<[{ onclick: () => void; "aria-expanded": boolean }, { isShown: boolean }]>;
  }

  let { shouldShow, onRequestOpen, onRequestClose, position = "bottom", spacing = 8, renderPopout, children }: Props = $props();

  let internalOpen = $state(false);
  let anchorEl = $state<HTMLSpanElement | null>(null);
  const isOpen = $derived(shouldShow ?? internalOpen);

  function setOpen(next: boolean) {
    if (shouldShow === undefined) internalOpen = next;
    if (next) onRequestOpen?.();
    else onRequestClose?.();
  }
</script>

<span bind:this={anchorEl} style="display: inline-flex;">
  {@render children({ onclick: () => setOpen(!isOpen), "aria-expanded": isOpen }, { isShown: isOpen })}
</span>

<FloatingLayer open={isOpen} onOpenChange={setOpen} anchor={anchorEl} placement={position as Placement} {spacing}>
  {#snippet layer()}
    {@render renderPopout({ closePopout: () => setOpen(false) })}
  {/snippet}
</FloatingLayer>
