<script lang="ts">
  /** Port of React `ConfirmModal`: alertdialog with cancel/confirm actions, async confirm + inline error. */
  import type { Snippet } from "svelte";
  import Modal from "./Modal.svelte";
  import InlineNotice from "./InlineNotice.svelte";
  import Checkbox from "../inputs/Checkbox.svelte";
  import type { ModalAction } from "./ModalActionBar.svelte";
  import type { ComponentProps } from "svelte";

  interface Props {
    open?: boolean | undefined;
    title?: string | undefined;
    subtitle?: string | undefined;
    body?: string | undefined;
    confirmText?: string | undefined;
    cancelText?: string | undefined;
    variant?: "primary" | "critical" | undefined;
    size?: ComponentProps<typeof Modal>["size"];
    portal?: boolean | undefined;
    /** Renders a checkbox in the action bar's leading area. */
    checkboxProps?: ComponentProps<typeof Checkbox> | undefined;
    onconfirm?: (() => void | Promise<void>) | undefined;
    oncancel?: (() => void) | undefined;
    onclose?: (() => void) | undefined;
    children?: Snippet | undefined;
  }

  let {
    open = $bindable(false),
    title = "Confirm",
    subtitle,
    body = "",
    confirmText = "Confirm",
    cancelText = "Cancel",
    variant = "primary",
    size,
    portal,
    checkboxProps,
    onconfirm,
    oncancel,
    onclose,
    children,
  }: Props = $props();

  let loading = $state(false);
  let error = $state<string | null>(null);

  function handleClose() {
    open = false;
    onclose?.();
  }

  async function handleConfirm() {
    if (!onconfirm) {
      handleClose();
      return;
    }
    try {
      loading = true;
      error = null;
      await onconfirm();
      handleClose();
    } catch (err) {
      error = err instanceof Error ? err.message : "Something went wrong";
    } finally {
      loading = false;
    }
  }

  const actions = $derived<ModalAction[]>([
    {
      text: cancelText,
      variant: "secondary",
      disabled: loading,
      onclick: () => {
        oncancel?.();
        handleClose();
      },
    },
    {
      text: confirmText,
      variant: variant === "critical" ? "critical-primary" : "primary",
      loading,
      onclick: () => void handleConfirm(),
    },
  ]);
</script>

<Modal
  {open}
  role="alertdialog"
  {title}
  {subtitle}
  {size}
  {portal}
  {body}
  {actions}
  onclose={handleClose}
  notice={error ? errorNotice : undefined}
  actionBarInput={checkboxProps ? checkbox : undefined}
>
  {@render children?.()}
</Modal>

{#snippet errorNotice()}
  <InlineNotice type="critical" message={error ?? ""} />
{/snippet}

{#snippet checkbox()}
  {#if checkboxProps}<Checkbox {...checkboxProps} />{/if}
{/snippet}
