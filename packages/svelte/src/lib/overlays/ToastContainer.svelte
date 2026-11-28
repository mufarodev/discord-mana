<script lang="ts">
  import { dismissToast, type ToastSurface } from "@mana/core";
  import { useToasts } from "../toast.svelte.js";
  import Toast from "./Toast.svelte";

  interface Props {
    surface?: ToastSurface | undefined;
    position?: "top" | "bottom" | undefined;
  }

  let { surface = "app", position }: Props = $props();

  const toasts = useToasts(() => surface);
  let active = $derived(toasts.current);
  let resolvedPos = $derived(position ?? active?.position ?? "top");

  $effect(() => {
    const item = active;
    if (!item || item.duration <= 0 || typeof window === "undefined") return;
    const tid = window.setTimeout(() => {
      dismissToast(item.id, item.surface);
    }, item.duration);
    return () => window.clearTimeout(tid);
  });
</script>

{#if active}
  <div class="mana-toast-container" data-position={resolvedPos}>
    <Toast text={active.text} variant={active.variant} />
  </div>
{/if}
