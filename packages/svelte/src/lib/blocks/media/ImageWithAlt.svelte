<script lang="ts">
  /** Port of React `ImageWithAlt`: image with an ALT-text badge / caption. */
  import type { ComponentProps } from "svelte";
  import { cx } from "@mana/core";
  import ImageWrapper from "./ImageWrapper.svelte";

  type ImageProps = ComponentProps<typeof ImageWrapper>;
  interface Props extends Omit<ImageProps, "alt"> {
    alt?: string | null | undefined;
    mosaic?: boolean | undefined;
    mosaicAlt?: boolean | undefined;
    reducedSizeAltTextButton?: boolean | undefined;
    disableAltTextDisplay?: boolean | undefined;
    containerClassName?: string | undefined;
    imageContainerClassName?: string | undefined;
  }

  let { alt, mosaic, mosaicAlt, reducedSizeAltTextButton, disableAltTextDisplay, containerClassName, imageContainerClassName, layout, ...image }: Props = $props();

  let open = $state(false);
  const showAlt = $derived(!disableAltTextDisplay && alt != null && alt !== "");
  const badge = $derived(mosaic || mosaicAlt);
</script>

<div class={cx("imageContent_j9Vvzj", containerClassName)}>
  <div class={cx("imageContainer_j9Vvzj", imageContainerClassName)}>
    <ImageWrapper {...image} alt={alt ?? undefined} layout={mosaic ? "mosaic" : layout} />
  </div>
  {#if badge && showAlt}
    <div class="mediaMosaicAltTextContainer_j9Vvzj">
      <button type="button" aria-label="Image Description (Alt Text)" aria-expanded={open} class={cx("mediaMosaicAltText_j9Vvzj", reducedSizeAltTextButton && "reducedSize_j9Vvzj")} onclick={() => (open = !open)}>ALT</button>
      {#if open}
        <div role="dialog" class="mediaMosaicAltTextPopout_j9Vvzj" style="left: 0; position: absolute; top: 100%; z-index: 5; width: max-content;">
          <div class="mediaMosaicAltTextPopoutTitle_j9Vvzj">Image Description</div>
          <div class="mediaMosaicAltTextPopoutDescription_j9Vvzj">{alt}</div>
        </div>
      {/if}
    </div>
  {/if}
  {#if !badge && showAlt}
    <span class="altText_j9Vvzj body-xs/medium_RAOoio" style="color: var(--text-muted);">{alt}</span>
  {/if}
</div>
