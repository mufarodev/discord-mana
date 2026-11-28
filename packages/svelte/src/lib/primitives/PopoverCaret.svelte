<script lang="ts">
  import type { Placement } from "@mana/core";

  interface Props {
    placement: Placement;
    withGradient?: boolean | undefined;
  }

  let { placement, withGradient = false }: Props = $props();

  const CARET_SIDE: Record<string, string> = { bottom: "top", top: "bottom", right: "left", left: "right" };
  let caretSide = $derived(CARET_SIDE[placement.split("-")[0] ?? "bottom"] ?? "right");
  let maskId = $derived(`mana-caret-mask-${caretSide}`);
  const SHAPE =
    "M10.3426 7.0715C9.14163 8.57272 6.85837 8.57272 5.65739 7.0715L0 -0.000244141L16 -0.000244141L10.3426 7.0715Z";
</script>

<svg
  class="mana-popover-caret mana-popover-caret--{caretSide}"
  width="16"
  height="10"
  viewBox="0 0 16 10"
  fill="none"
  aria-hidden="true"
>
  <path class="mana-popover-caret-fill" d={SHAPE} />
  {#if withGradient}
    <path class="mana-popover-caret-gradient" d={SHAPE} />
  {/if}
  <mask id={maskId} style="mask-type: alpha" maskUnits="userSpaceOnUse" x="0" y="-1" width="16" height="10">
    <path fill="#fff" d={SHAPE} />
  </mask>
  <g mask="url(#{maskId})">
    <path
      class="mana-popover-caret-stroke"
      d="M9.93457 6.84546C8.93433 8.06766 7.06567 8.06766 6.06543 6.84546L0.0546875 -0.500244L15.9453 -0.500244L9.93457 6.84546Z"
    />
  </g>
</svg>
