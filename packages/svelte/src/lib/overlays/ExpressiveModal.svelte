<script lang="ts">
  /** Port of React `ExpressiveModal`: gradient header, centered, large padding. */
  import Modal from "./Modal.svelte";
  import type { ModalProps } from "./modalTypes.js";

  let {
    open = $bindable(false),
    size = "md",
    gradientColor = "purple",
    ...rest
  }: ModalProps = $props();
</script>

<Modal
  bind:open
  {size}
  {gradientColor}
  paddingSize="lg"
  titleTextVariant="heading-xl/semibold"
  alignCenter={true}
  {...rest}
/>
