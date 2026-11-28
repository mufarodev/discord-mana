<script lang="ts">
  /** Port of React `VoidConfirmModal`: ConfirmModal with a `header` and a red/brand confirm colour. */
  import type { Snippet } from "svelte";
  import ConfirmModal from "./ConfirmModal.svelte";

  interface Props {
    open?: boolean | undefined;
    portal?: boolean | undefined;
    header?: string | undefined;
    confirmText?: string | undefined;
    cancelText?: string | undefined;
    confirmButtonColor?: "red" | "brand" | undefined;
    onconfirm?: (() => void | Promise<void>) | undefined;
    oncancel?: (() => void) | undefined;
    onclose?: (() => void) | undefined;
    children?: Snippet | undefined;
  }

  let { open = $bindable(false), header, confirmButtonColor = "red", children, ...rest }: Props = $props();
</script>

<ConfirmModal
  bind:open
  title={header}
  variant={confirmButtonColor === "brand" ? "primary" : "critical"}
  {...rest}
>
  {@render children?.()}
</ConfirmModal>
