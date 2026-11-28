<script lang="ts">
  /** Port of React `ToastContainer`: portalled, auto-dismiss with a 220ms exit phase. */
  import { dismissToast, type ToastSurface } from "@mana/core";
  import { portal as portalAction } from "../actions.js";
  import { useToasts } from "../toast.svelte.js";
  import Toast from "./Toast.svelte";

  const TOAST_EXIT_MS = 220;

  interface Props {
    surface?: ToastSurface | undefined;
    position?: "top" | "bottom" | undefined;
    minDurationMs?: number | undefined;
  }

  let { surface = "app", position = "top", minDurationMs = 0 }: Props = $props();

  const toasts = useToasts(() => surface);
  const active = $derived(toasts.current);
  const resolvedPos = $derived(active?.position ?? position);
  let exitingId = $state<string | null>(null);

  $effect(() => {
    const item = active;
    if (!item) {
      exitingId = null;
      return;
    }
    const raw = item.duration ?? 3000;
    if (!Number.isFinite(raw) || raw <= 0) return;
    const total = Math.max(raw, minDurationMs);
    const exitTimer = total > TOAST_EXIT_MS ? window.setTimeout(() => (exitingId = item.id), total - TOAST_EXIT_MS) : undefined;
    const dismissTimer = window.setTimeout(() => {
      if (exitingId === item.id) exitingId = null;
      dismissToast(item.id, item.surface);
    }, total);
    return () => {
      if (exitTimer !== undefined) window.clearTimeout(exitTimer);
      window.clearTimeout(dismissTimer);
    };
  });
</script>

{#if active}
  <div use:portalAction class="mana-toast-container" data-position={resolvedPos}>
    {#key active.id}
      <Toast item={active} state={exitingId === active.id ? "exit" : "enter"} />
    {/key}
  </div>
{/if}
