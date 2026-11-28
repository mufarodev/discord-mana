<script lang="ts">
  /** Port of React `InputField`: `container` > `wrapper` that carries the border / radius / focus ring. */
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";

  interface Props {
    as?: string | undefined;
    readOnly?: boolean | undefined;
    disabled?: boolean | undefined;
    fullWidth?: boolean | undefined;
    hasError?: boolean | undefined;
    class?: string | undefined;
    containerClass?: string | undefined;
    children?: Snippet | undefined;
  }

  let {
    as: tag = "div",
    readOnly,
    disabled,
    fullWidth = false,
    hasError,
    class: className,
    containerClass,
    children,
  }: Props = $props();
</script>

<svelte:element this={tag} class={cx("mana-input-field-container", containerClass)} data-full-width={fullWidth ? "true" : undefined}>
  <div
    class={cx("mana-input-field-wrapper", className)}
    data-error={hasError ? "true" : undefined}
    data-read-only={readOnly ? "true" : undefined}
    data-disabled={disabled ? "true" : undefined}
  >
    {@render children?.()}
  </div>
</svelte:element>
