<script lang="ts">
  /** Port of React `ProgressBar`. */
  interface Props {
    value?: number | undefined;
    max?: number | undefined;
    isIndeterminate?: boolean | undefined;
    size?: "xs" | "sm" | "md" | "lg" | undefined;
    "aria-label"?: string | undefined;
    /** @deprecated Use `aria-label`. */
    ariaLabel?: string | undefined;
  }

  let { value = 0, max = 100, isIndeterminate = false, size = "md", "aria-label": ariaLabelProp, ariaLabel }: Props = $props();
  const pct = $derived(Math.min(100, Math.max(0, (value / max) * 100)));
</script>

<div
  class="mana-progress-bar"
  data-size={size}
  role="progressbar"
  aria-label={ariaLabelProp ?? ariaLabel ?? "Progress"}
  aria-valuenow={isIndeterminate ? undefined : value}
  aria-valuemin={0}
  aria-valuemax={max}
>
  <div class="mana-progress-bar-fill" style="width: {isIndeterminate ? '40%' : `${pct}%`}"></div>
</div>
