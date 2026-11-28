<script lang="ts">
  import { cx, mediaKind, type MediaData } from "@mana/core";
  import FileAttachment from "./FileAttachment.svelte";
  import ImageWithAlt from "./ImageWithAlt.svelte";

  interface Props {
    item: MediaData;
    maxWidth: number;
    maxHeight?: number | undefined;
    useFullWidth?: boolean | undefined;
    isSingleItem?: boolean | undefined;
    displayGridItem?: boolean | undefined;
  }

  let { item, maxWidth, maxHeight = 350, useFullWidth = true, displayGridItem }: Props = $props();
  const kind = $derived(mediaKind(item));
  const visual = $derived(kind === "IMAGE" || kind === "VIDEO");
</script>

<div
  style={displayGridItem ? `min-width: 0; width: ${maxWidth}px;` : undefined}
  class={cx("mosaicItem_BwHv05", visual && "mosaicItemNoJustify_BwHv05", useFullWidth && "mosaicItemFullWidth_BwHv05", "mosaicItemMediaMosaic_BwHv05", visual && "hideOverflow_BwHv05")}
>
  {#if kind === "IMAGE"}
    <ImageWithAlt
      mosaic
      src={item.proxyUrl ?? item.url}
      original={item.url}
      alt={item.description ?? undefined}
      width={item.width ?? 350}
      height={item.height ?? 350}
      {maxWidth}
      {maxHeight}
      {useFullWidth}
      containerClassName="mosaicItemContent_BwHv05 itemContentContainer_idVBIj"
      imageContainerClassName="lazyImgContainer_idVBIj"
      imageClassName="lazyImg_idVBIj"
    />
  {:else if kind === "VIDEO"}
    <div class="mosaicItemContent_BwHv05 lazyImg_idVBIj"><video src={item.url} controls preload="metadata" style="border-radius: 4px; height: 100%; object-fit: cover; width: 100%;"><track kind="captions" /></video></div>
  {:else if kind === "AUDIO"}
    <div class="mosaicItemContent_BwHv05"><audio src={item.url} controls style="max-width: 100%;"></audio></div>
  {:else}
    <FileAttachment url={item.url} name={item.name ?? item.url.split("/").pop()?.split("?")[0] ?? "file"} size={item.size} class="mosaicItemContent_BwHv05" />
  {/if}
</div>
