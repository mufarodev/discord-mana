<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLDivElement> {
    src: string;
    alt?: string | undefined;
    aspectRatio?: "16-9" | "4-3" | "1-1" | "21-9" | (string & {}) | undefined;
    type?: "image" | "video" | undefined;
  }

  let {
    src,
    alt = "",
    aspectRatio = "16-9",
    type = "image",
    class: className = "",
    ...rest
  }: Props = $props();
</script>

<div class={cx("mana-graphic", `mana-graphic--${aspectRatio}`, className)} {...rest}>
  {#if src}
    {#if type === "video"}
      <video class="mana-graphic-video" {src} autoplay loop muted playsinline></video>
    {:else}
      <img class="mana-graphic-image" {src} {alt} />
    {/if}
  {/if}
</div>
