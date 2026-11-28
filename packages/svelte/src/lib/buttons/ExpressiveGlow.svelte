<script lang="ts">
  /** Port of React `ExpressiveGlow`: the animated background / hover layers of `variant="expressive"` buttons. */
  import { getManaContext } from "../context.js";
  import RiveLayer, { type RiveLayerHandle } from "./RiveLayer.svelte";

  interface Props {
    disabled?: boolean | undefined;
    buttonEl: HTMLElement | null;
  }

  let { disabled, buttonEl }: Props = $props();

  const ctx = $derived(getManaContext());
  const reduced = $derived(ctx.reducedMotion);
  const light = $derived(ctx.theme === "light");
  let bg = $state<RiveLayerHandle | undefined>(undefined);

  $effect(() => {
    const el = buttonEl;
    if (disabled || !reduced || !el) return;
    const on = () => bg?.play();
    const off = () => bg?.pause();
    el.addEventListener("mouseenter", on, true);
    el.addEventListener("mouseleave", off, true);
    return () => {
      el.removeEventListener("mouseenter", on, true);
      el.removeEventListener("mouseleave", off, true);
    };
  });
</script>

{#if !disabled}
  <RiveLayer bind:handle={bg} artboard="BaseGlowRemapped" stateMachine="State Machine 1" class="mana-button-rive mana-button-expressive-background" startPaused={reduced} />
{/if}
{#if !disabled && !reduced}
  <RiveLayer artboard={light ? "HoverLightmode" : "HoverDarkmode"} stateMachine="Main State Machine" class="mana-button-rive mana-button-expressive-hover" />
{/if}
<div class="mana-button-rive mana-button-expressive-fill" aria-hidden="true"></div>
