<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  const CHECK_PATH = "M18.7 7.2a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L10 14.58l7.3-7.3a1 1 0 0 1 1.4 0Z";
  const MINUS_PATH = "M5 11a1 1 0 1 0 0 2h14a1 1 0 1 0 0-2H5Z";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange"> {
    checked?: boolean | undefined;
    indeterminate?: boolean | undefined;
    disabled?: boolean | undefined;
    label?: string | undefined;
    description?: string | undefined;
    onchange?: ((checked: boolean) => void ) | undefined;
  }

  let {
    checked = $bindable(false),
    indeterminate = $bindable(false),
    disabled = false,
    label,
    description,
    class: className = "",
    onchange,
    ...rest
  }: Props = $props();

  let anim = $state<"in" | "out" | undefined>(undefined);

  function toggle() {
    if (disabled) return;
    indeterminate = false;
    checked = !checked;
    anim = checked ? "in" : "out";
    onchange?.(checked);
  }
</script>

<div
  data-mana-component="checkbox"
  role="checkbox"
  aria-checked={indeterminate ? "mixed" : checked ? "true" : "false"}
  aria-disabled={disabled ? "true" : undefined}
  data-selected={checked || indeterminate ? "true" : undefined}
  data-disabled={disabled ? "true" : undefined}
  data-anim={anim}
  tabindex={disabled ? -1 : 0}
  class={cx(className)}
  onclick={toggle}
  onkeydown={(e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  }}
  {...rest}
>
  <span class="mana-checkbox-box">
    <svg class="mana-checkbox-dot-svg" viewBox="0 0 20 20" aria-hidden="true">
      <circle class="mana-checkbox-dot" cx="10" cy="10" r="3" fill="currentColor" />
    </svg>
    <svg class="mana-checkbox-stroke" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={indeterminate ? MINUS_PATH : CHECK_PATH} fill="currentColor" />
    </svg>
  </span>
  {#if label || description}
    <span class="mana-stack" data-direction="vertical" style="gap: var(--space-4);">
      {#if label}
        <span class="mana-text-body-md-medium mana-text-default-color">{label}</span>
      {/if}
      {#if description}
        <span class="mana-text-body-sm-normal" style="color: var(--text-subtle);">{description}</span>
      {/if}
    </span>
  {/if}
</div>
