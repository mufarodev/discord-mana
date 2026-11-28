<script module lang="ts">
  export const SpinnerTypes = {
    WANDERING_CUBES: "wanderingCubes",
    CHASING_DOTS: "chasingDots",
    PULSING_ELLIPSIS: "pulsingEllipsis",
    SPINNING_CIRCLE: "spinningCircle",
    SPINNING_CIRCLE_SIMPLE: "spinningCircleSimple",
    LOW_MOTION: "lowMotion",
  } as const;

  export type SpinnerType = (typeof SpinnerTypes)[keyof typeof SpinnerTypes];
</script>

<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLDivElement> {
    type?: SpinnerType | undefined;
    animated?: boolean | undefined;
  }

  let {
    type = "wanderingCubes",
    animated = true,
    "aria-label": ariaLabel = "Loading",
    class: className = "",
    ...rest
  }: Props = $props();

  let reduced = $state(false);
  $effect(() => {
    if (typeof matchMedia === "undefined") return;
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    reduced = q.matches;
    const onChange = () => {
      reduced = q.matches;
    };
    q.addEventListener("change", onChange);
    return () => q.removeEventListener("change", onChange);
  });

  let effectiveType = $derived<SpinnerType>(
    reduced && (type === "wanderingCubes" || type === "chasingDots") ? "lowMotion" : type,
  );
</script>

<div
  class={cx("mana-spinner", className)}
  data-type={effectiveType}
  data-static={!animated ? "" : undefined}
  role="status"
  aria-label={ariaLabel}
  {...rest}
>
  <span class="mana-spinner-inner" aria-hidden="true">
    {#if effectiveType === "spinningCircle" || effectiveType === "spinningCircleSimple"}
      <svg class="mana-spinner-circular" viewBox="25 25 50 50">
        <circle class="mana-spinner-path" cx="50" cy="50" r="20" />
        {#if effectiveType === "spinningCircle"}
          <circle class="mana-spinner-path mana-spinner-path-2" cx="50" cy="50" r="20" />
          <circle class="mana-spinner-path mana-spinner-path-3" cx="50" cy="50" r="20" />
        {/if}
      </svg>
    {:else if effectiveType === "pulsingEllipsis" || effectiveType === "lowMotion"}
      <span class="mana-spinner-item"></span>
      <span class="mana-spinner-item"></span>
      <span class="mana-spinner-item"></span>
    {:else}
      <span class="mana-spinner-item"></span>
      <span class="mana-spinner-item"></span>
    {/if}
  </span>
</div>
