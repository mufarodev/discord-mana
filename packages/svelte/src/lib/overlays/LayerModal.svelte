<script lang="ts">
  /** Port of React `LayerModal`: backdrop + `layer-modal` dialog with a 300ms exit phase. */
  import type { Snippet } from "svelte";
  import { untrack } from "svelte";
  import { cx } from "@mana/core";
  import { focusLock, lockBodyScroll, portal as portalAction } from "../actions.js";
  import HeadingLevelProvider from "../HeadingLevelProvider.svelte";

  interface Props {
    open?: boolean | undefined;
    animationVariant?: "default" | "subtle" | undefined;
    dismissable?: boolean | undefined;
    "aria-label"?: string | undefined;
    portal?: boolean | undefined;
    class?: string | undefined;
    onclose?: (() => void) | undefined;
    children?: Snippet | undefined;
  }

  let {
    open = $bindable(false),
    animationVariant = "default",
    dismissable = true,
    "aria-label": ariaLabel = "Dialog",
    portal = true,
    class: className,
    onclose,
    children,
  }: Props = $props();

  let mounted = $state(untrack(() => open));
  let phase = $state<"enter" | "exit">(untrack(() => (open ? "enter" : "exit")));

  function close() {
    open = false;
    onclose?.();
  }

  $effect(() => {
    if (open) {
      mounted = true;
      phase = "enter";
    } else if (untrack(() => mounted)) {
      phase = "exit";
      const timer = setTimeout(() => (mounted = false), 300);
      return () => clearTimeout(timer);
    }
  });

  $effect(() => {
    if (!open || typeof document === "undefined") return;
    const unlock = lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (dismissable && e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
    };
  });
</script>

{#if mounted}
  <div
    use:portalAction={portal}
    class="mana-modal-backdrop"
    data-state={phase}
    role="presentation"
    onclick={(e) => {
      if (dismissable && e.target === e.currentTarget) close();
    }}
  >
    <div
      use:focusLock={{ enabled: true }}
      data-dialog="modal"
      role="dialog"
      aria-modal="true"
      tabindex="-1"
      aria-label={ariaLabel}
      data-mana-component="layer-modal"
      data-animation-variant={animationVariant}
      data-state={phase}
      class={cx(className)}
    >
      <HeadingLevelProvider forceLevel={1}>
        {@render children?.()}
      </HeadingLevelProvider>
    </div>
  </div>
{/if}
