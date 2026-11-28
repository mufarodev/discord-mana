<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx, getBasePlacement, type Placement } from "@mana/core";
  import { floating, portal } from "../actions.js";
  import CloseButton from "../buttons/CloseButton.svelte";

  const OPP: Record<string, string> = { top: "bottom", bottom: "top", left: "right", right: "left" };

  interface Props {
    open?: boolean | undefined;
    title?: string | undefined;
    body?: string | undefined;
    size?: "sm" | "md" | "lg" | undefined;
    gradient?: string | undefined;
    placement?: Placement | undefined;
    dismissable?: boolean | undefined;
    class?: string | undefined;
    trigger?: (Snippet<[{ toggle: () => void; open: boolean }]>) | undefined;
    children?: Snippet | undefined;
  }

  let {
    open = $bindable(false),
    title,
    body,
    size = "md",
    gradient,
    placement = "top",
    dismissable = true,
    class: className = "",
    trigger,
    children,
  }: Props = $props();

  let anchorEl = $state<HTMLDivElement | null>(null);
  let layerEl = $state<HTMLDivElement | null>(null);
  let caretSide = $derived(OPP[getBasePlacement(placement)] ?? "bottom");

  function toggle() {
    open = !open;
  }

  $effect(() => {
    if (!open || typeof document === "undefined") return;
    const onOutside = (e: PointerEvent) => {
      const t = e.target as Node | null;
      if (!t || anchorEl?.contains(t) || layerEl?.contains(t)) return;
      open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") open = false;
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  });
</script>

<div bind:this={anchorEl} style="display: inline-flex;">
  {@render trigger?.({ toggle, open })}
</div>

{#if open}
  <div
    bind:this={layerEl}
    use:portal
    use:floating={{ anchor: anchorEl, placement, spacing: 10 }}
    class="mana-floating-layer"
  >
    <div
      data-mana-component="popover"
      data-size={size}
      data-gradient={gradient}
      role="dialog"
      class={cx(className)}
    >
      {#if dismissable}
        <CloseButton size="xs" class="mana-popover-close" onclick={() => { open = false; }} />
      {/if}
      {#if title || body}
        <div class="mana-popover-header">
          {#if title}
            <div class="mana-popover-title mana-text-heading-md-semibold mana-heading-default-color">{title}</div>
          {/if}
          {#if body}
            <div class="mana-popover-body mana-text-body-sm-normal">{body}</div>
          {/if}
        </div>
      {/if}
      {@render children?.()}
      <svg class="mana-popover-caret mana-popover-caret--{caretSide}" width="16" height="10" viewBox="0 0 16 10" aria-hidden="true">
        <path class="mana-popover-caret-fill" d="M0 0 L8 9 L16 0 Z" />
        <path class="mana-popover-caret-stroke" d="M0 0 L8 9 L16 0" fill="none" />
      </svg>
    </div>
  </div>
{/if}
