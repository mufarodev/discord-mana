<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  const SWITCH_CHECK_1 = "M7.89561 14.8538L6.30462 13.2629L14.3099 5.25755L15.9009 6.84854L7.89561 14.8538Z";
  const SWITCH_CHECK_2 = "M4.08643 11.0903L5.67742 9.49929L9.4485 13.2704L7.85751 14.8614L4.08643 11.0903Z";
  const SWITCH_X_1 = "M5.13231 6.72963L6.7233 5.13864L14.855 13.2704L13.264 14.8614L5.13231 6.72963Z";
  const SWITCH_X_2 = "M13.2704 5.13864L14.8614 6.72963L6.72963 14.8614L5.13864 13.2704L13.2704 5.13864Z";

  interface Props extends Omit<HTMLAttributes<HTMLButtonElement>, "onchange"> {
    checked?: boolean | undefined;
    disabled?: boolean | undefined;
    hasIcon?: boolean | undefined;
    label?: string | undefined;
    onchange?: ((checked: boolean) => void ) | undefined;
  }

  let {
    checked = $bindable(false),
    disabled = false,
    hasIcon = false,
    label,
    "aria-label": ariaLabel,
    class: className = "",
    onchange,
    ...rest
  }: Props = $props();

  let pressed = $state(false);

  function toggle() {
    if (disabled) return;
    checked = !checked;
    onchange?.(checked);
  }
</script>

<button
  type="button"
  data-mana-component="switch"
  role="switch"
  aria-checked={checked ? "true" : "false"}
  aria-label={ariaLabel ?? label}
  aria-disabled={disabled ? "true" : undefined}
  data-checked={checked ? "true" : undefined}
  data-disabled={disabled ? "true" : undefined}
  {disabled}
  class={cx(className)}
  onclick={toggle}
  onpointerdown={() => { if (!disabled) pressed = true; }}
  onpointerup={() => { pressed = false; }}
  onpointerleave={() => { pressed = false; }}
  {...rest}
>
  <svg class="mana-switch-thumb-svg" viewBox="0 0 24 24" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
    <rect
      class="mana-switch-thumb-rect"
      x={pressed ? 2 : 4}
      y={pressed ? 6 : 4}
      width={pressed ? 20 : 16}
      height={pressed ? 12 : 16}
      rx={pressed ? 6 : 8}
    />
    {#if hasIcon}
      <svg viewBox="0 0 24 24" fill="none">
        <g transform="translate(4 4)">
          <path class="mana-switch-thumb-icon" d={checked ? SWITCH_CHECK_1 : SWITCH_X_1} />
          <path class="mana-switch-thumb-icon" d={checked ? SWITCH_CHECK_2 : SWITCH_X_2} />
        </g>
      </svg>
    {/if}
  </svg>
</button>
