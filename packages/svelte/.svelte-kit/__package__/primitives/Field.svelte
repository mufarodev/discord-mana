<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLDivElement> {
    label?: string;
    description?: string;
    errorMessage?: string;
    helperText?: string;
    required?: boolean;
    disabled?: boolean;
    layout?: "vertical" | "horizontal";
    forId?: string;
    children?: Snippet;
  }

  let {
    label,
    description,
    errorMessage,
    helperText,
    required = false,
    disabled = false,
    layout = "vertical",
    forId,
    class: className = "",
    children,
    ...rest
  }: Props = $props();
</script>

<div
  class={cx("mana-field-container", className)}
  data-layout={layout}
  data-disabled={disabled ? "true" : undefined}
  {...rest}
>
  {#if label || description}
    <div class="mana-field-label-container">
      {#if label}
        <label class="mana-field-label mana-text-body-sm-semibold mana-heading-default-color" for={forId}>
          {label}
          {#if required}
            <span style="color: var(--text-feedback-critical);" aria-hidden="true">*</span>
          {/if}
        </label>
      {/if}
      {#if description}
        <span class="mana-text-body-xs-normal" style="color: var(--text-subtle);">{description}</span>
      {/if}
    </div>
  {/if}
  <div class="mana-field-control">
    {@render children?.()}
  </div>
  {#if errorMessage || helperText}
    <div class="mana-field-auxiliary">
      {#if errorMessage}
        <span class="mana-field-status mana-field-status--error mana-text-body-xs-medium" role="alert">
          {errorMessage}
        </span>
      {:else if helperText}
        <span class="mana-field-status mana-field-status--helper mana-text-body-xs-normal">
          {helperText}
        </span>
      {/if}
    </div>
  {/if}
</div>
