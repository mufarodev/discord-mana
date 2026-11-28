<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    label?: string | undefined;
    description?: string | undefined;
    disabled?: boolean | undefined;
    children?: Snippet | undefined;
  }

  let {
    label,
    description,
    disabled = false,
    class: className = "",
    children,
    ...rest
  }: Props = $props();
</script>

<div
  class={cx("mana-fieldset", className)}
  role="group"
  aria-label={label}
  data-disabled={disabled ? "true" : undefined}
  {...rest}
>
  {#if label}
    <div class="mana-fieldset-legend mana-text-heading-sm-semibold mana-heading-default-color">{label}</div>
  {/if}
  {#if description}
    <div class="mana-fieldset-description mana-text-body-sm-normal" style="color: var(--text-subtle);">
      {description}
    </div>
  {/if}
  <div class="mana-stack" data-direction="vertical" style="gap: var(--space-12);">
    {@render children?.()}
  </div>
</div>
