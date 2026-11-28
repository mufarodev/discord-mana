<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLSpanElement> {
    label: string;
    iconSrc?: string | undefined;
    clickable?: boolean | undefined;
  }

  let {
    label,
    iconSrc,
    clickable = false,
    class: className = "",
    onclick,
    ...rest
  }: Props = $props();
</script>

<span
  class={cx(
    "chipletContainerInner_k8jyN7 chipletContainerInline_k8jyN7 clanTagChiplet_2i8Bfm",
    (clickable || onclick) && "clickable_k8jyN7",
    className,
  )}
  role={clickable || onclick ? "button" : undefined}
  tabindex={clickable || onclick ? 0 : undefined}
  {onclick}
  onkeydown={(e) => {
    if ((clickable || onclick) && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      e.currentTarget.click();
    }
  }}
  {...rest}
>
  <span class="text_k8jyN7">
    {#if iconSrc}
      <span class="badge_k8jyN7" aria-hidden="true">
        <img src={iconSrc} alt="" width="12" height="12" />
      </span>
    {/if}
    <span class="tagText_k8jyN7">{label}</span>
  </span>
</span>
