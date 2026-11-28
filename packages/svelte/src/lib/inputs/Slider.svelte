<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onchange" | "oninput"> {
    value?: number | undefined;
    min?: number | undefined;
    max?: number | undefined;
    step?: number | undefined;
    disabled?: boolean | undefined;
    marks?: readonly number[] | undefined;
    showBubble?: boolean | undefined;
    oninput?: ((value: number) => void ) | undefined;
    onchange?: ((value: number) => void ) | undefined;
  }

  let {
    value = $bindable(0),
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    marks = [],
    showBubble = false,
    "aria-label": ariaLabel,
    class: className = "",
    oninput,
    onchange,
    ...rest
  }: Props = $props();

  let rootEl = $state<HTMLDivElement | null>(null);
  let dragging = $state(false);

  function clampStep(raw: number): number {
    const stepped = Math.round((raw - min) / step) * step + min;
    return Math.min(max, Math.max(min, Number(stepped.toFixed(6))));
  }

  let clamped = $derived(clampStep(value));
  let pct = $derived(max > min ? ((clamped - min) / (max - min)) * 100 : 0);

  function updateFromClientX(clientX: number, commit = false) {
    if (!rootEl) return;
    const rect = rootEl.getBoundingClientRect();
    const ratio = rect.width > 0 ? Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) : 0;
    const next = clampStep(min + ratio * (max - min));
    value = next;
    oninput?.(next);
    if (commit) onchange?.(next);
  }

  function onPointerDown(e: PointerEvent) {
    if (disabled) return;
    dragging = true;
    updateFromClientX(e.clientX);
    const onMove = (me: PointerEvent) => updateFromClientX(me.clientX);
    const onUp = (ue: PointerEvent) => {
      dragging = false;
      updateFromClientX(ue.clientX, true);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (disabled) return;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = clampStep(clamped + step);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = clampStep(clamped - step);
    else if (e.key === "PageUp") next = clampStep(clamped + step * 10);
    else if (e.key === "PageDown") next = clampStep(clamped - step * 10);
    else if (e.key === "Home") next = min;
    else if (e.key === "End") next = max;
    if (next != null) {
      e.preventDefault();
      value = next;
      oninput?.(next);
      onchange?.(next);
    }
  }
</script>

<div
  bind:this={rootEl}
  class={cx("mana-slider", className)}
  data-disabled={disabled ? "true" : undefined}
  data-dragging={dragging ? "true" : undefined}
  data-has-marks={marks.length > 0 ? "true" : undefined}
  onpointerdown={onPointerDown}
  {...rest}
>
  {#if marks.length > 0}
    <div class="mana-slider-track-marks">
      {#each marks as m (m)}
        {@const mpct = max > min ? ((m - min) / (max - min)) * 100 : 0}
        <div class="mana-slider-mark" style="inset-inline-start: {mpct}%;">
          <span class="mana-slider-mark-value">{m}</span>
          <span class="mana-slider-mark-dash"></span>
        </div>
      {/each}
    </div>
  {/if}
  <div class="mana-slider-bar">
    <div class="mana-slider-bar-fill" style="width: {pct}%;"></div>
  </div>
  <div class="mana-slider-track">
    <div
      class="mana-slider-grabber"
      role="slider"
      tabindex={disabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-disabled={disabled ? "true" : undefined}
      style="inset-inline-start: {pct}%;"
      onkeydown={onKeyDown}
    >
      {#if showBubble || dragging}
        <div class="mana-slider-bubble">{clamped}</div>
      {/if}
    </div>
  </div>
</div>
