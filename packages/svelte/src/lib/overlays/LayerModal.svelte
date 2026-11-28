<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import { focusLock, portal } from "../actions.js";

  interface Props {
    open?: boolean | undefined;
    dismissable?: boolean | undefined;
    "aria-label"?: string | undefined;
    class?: string | undefined;
    onclose?: (() => void ) | undefined;
    children?: Snippet | undefined;
  }

  let {
    open = $bindable(false),
    dismissable = true,
    "aria-label": ariaLabel = "Dialog",
    class: className = "",
    onclose,
    children,
  }: Props = $props();

  function close() {
    open = false;
    onclose?.();
  }

  $effect(() => {
    if (!open || !dismissable || typeof document === "undefined") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
</script>

{#if open}
  <div
    use:portal
    class="mana-modal-backdrop"
    role="presentation"
    onclick={(e) => {
      if (dismissable && e.target === e.currentTarget) close();
    }}
  >
    <div
      class="mana-modal-outer"
      role="presentation"
      onclick={(e) => {
        if (dismissable && e.target === e.currentTarget) close();
      }}
    >
      <div
        use:focusLock={{ enabled: true }}
        data-mana-component="layer-modal"
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        tabindex="-1"
        class={cx(className)}
      >
        {@render children?.()}
      </div>
    </div>
  </div>
{/if}
