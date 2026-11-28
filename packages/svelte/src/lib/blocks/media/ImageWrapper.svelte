<script lang="ts">
  /** Port of React `ImageWrapper`: sized / responsive / mosaic image with load-error fallback. */
  import type { Snippet } from "svelte";
  import { cx, fit } from "@mana/core";

  interface Props {
    src: string;
    alt?: string | undefined;
    width: number;
    height: number;
    maxWidth?: number | undefined;
    maxHeight?: number | undefined;
    minWidth?: number | undefined;
    minHeight?: number | undefined;
    layout?: "mosaic" | "responsive" | "plain" | undefined;
    limitResponsiveWidth?: boolean | undefined;
    useFullWidth?: boolean | undefined;
    class?: string | undefined;
    imageClassName?: string | undefined;
    original?: string | undefined;
    onclick?: (() => void) | undefined;
    accessory?: Snippet | undefined;
    ready?: boolean | undefined;
  }

  let {
    src,
    alt,
    width,
    height,
    maxWidth,
    maxHeight,
    minWidth = 0,
    minHeight = 0,
    layout = "plain",
    limitResponsiveWidth = true,
    useFullWidth = false,
    class: className,
    imageClassName,
    original,
    onclick,
    accessory,
    ready = true,
  }: Props = $props();

  let failed = $state(false);
  const size = $derived(fit({ width, height, maxWidth: maxWidth ?? width, maxHeight: maxHeight ?? height, minWidth, minHeight }));
  const respSize = $derived(`max-width:${size.width}px;max-height:${size.height}px;width:100%;display:block;aspect-ratio:${size.width} / ${size.height};`);
  const wrapperStyle = $derived(
    layout === "mosaic"
      ? `display:block;max-height:inherit;margin:auto;width:${useFullWidth ? "100%" : `${size.width}px`};height:100%;`
      : layout === "responsive"
        ? `${limitResponsiveWidth ? `max-width:${size.width}px;` : ""}width:100%;aspect-ratio:${size.width} / ${size.height};`
        : `width:${size.width}px;height:${size.height}px;`,
  );
  const imgStyle = $derived(
    layout === "mosaic"
      ? "display:block;object-fit:cover;min-width:100%;min-height:100%;max-width:100%;"
      : layout === "responsive"
        ? respSize
        : `width:${size.width}px;height:${size.height}px;`,
  );
</script>

{#if !(width === 1 && height === 1)}
  <div
    class={cx("imageWrapper", "imageWrapper_W6wEGA", "imageZoom_W6wEGA", !ready && "imageWrapperBackground_W6wEGA", onclick && "clickable_W6wEGA", className)}
    style={wrapperStyle}
  >
    {#if original}
      <a tabindex="-1" aria-hidden="true" class="originalLink_W6wEGA" href={original} data-role="img" data-safe-src={src} onclick={(e) => e.preventDefault()}></a>
    {/if}
    {#snippet body()}
      <div class="loadingOverlay_W6wEGA" style="aspect-ratio: {size.width / size.height}">
        {#if failed}
          <div class="imageErrorWrapper_W6wEGA" style="aspect-ratio:{size.width} / {size.height};display:flex;{layout === 'mosaic' ? 'height:100%;width:100%;' : ''}">
            <span class="imageErrorText_W6wEGA body-sm/medium_RAOoio" style="color: var(--text-subtle);">Image failed to load.</span>
          </div>
        {:else}
          <img class={imageClassName} alt={alt || "Image"} {src} style={imgStyle} onerror={() => (failed = true)} />
        {/if}
      </div>
    {/snippet}
    {#if onclick}
      <button type="button" class="clickableWrapper_W6wEGA" {onclick} aria-label={alt || "Image"} style="background: none; border: 0; padding: 0;">{@render body()}</button>
    {:else}
      {@render body()}
    {/if}
    {#if accessory}<div class="imageAccessory_W6wEGA">{@render accessory()}</div>{/if}
  </div>
{/if}
