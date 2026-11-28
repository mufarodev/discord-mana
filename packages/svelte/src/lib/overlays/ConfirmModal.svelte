<script lang="ts">
  import type { Snippet } from "svelte";
  import Button from "../buttons/Button.svelte";
  import Modal from "./Modal.svelte";

  interface Props {
    open?: boolean | undefined;
    title?: string | undefined;
    body?: string | undefined;
    confirmText?: string | undefined;
    cancelText?: string | undefined;
    variant?: "primary" | "critical" | undefined;
    onconfirm?: (() => void ) | undefined;
    oncancel?: (() => void ) | undefined;
    children?: Snippet | undefined;
  }

  let {
    open = $bindable(false),
    title = "Confirm",
    body = "",
    confirmText = "Confirm",
    cancelText = "Cancel",
    variant = "primary",
    onconfirm,
    oncancel,
    children,
  }: Props = $props();

  function cancel() {
    open = false;
    oncancel?.();
  }

  function confirm() {
    open = false;
    onconfirm?.();
  }
</script>

<Modal bind:open size="sm" {title} onclose={oncancel}>
  {#if children}
    {@render children()}
  {:else if body}
    <p class="mana-text-body-md-normal mana-text-default-color" style="margin: 0;">{body}</p>
  {/if}
  {#snippet footer()}
    <div class="mana-modal-action-bar-trailing">
      <Button variant="secondary" size="md" text={cancelText} onclick={cancel} />
      <Button
        variant={variant === "critical" ? "critical-primary" : "primary"}
        size="md"
        text={confirmText}
        onclick={confirm}
      />
    </div>
  {/snippet}
</Modal>
