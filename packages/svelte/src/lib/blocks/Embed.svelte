<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  export interface EmbedFieldDef {
    name: string;
    value: string;
    inline?: boolean | undefined;
  }

  interface Props extends HTMLAttributes<HTMLElement> {
    title?: string | undefined;
    description?: string | undefined;
    url?: string | undefined;
    color?: string | undefined;
    provider?: string | undefined;
    authorName?: string | undefined;
    authorIcon?: string | undefined;
    footer?: string | undefined;
    footerIcon?: string | undefined;
    timestamp?: string | undefined;
    thumbnailSrc?: string | undefined;
    imageSrc?: string | undefined;
    fields?: readonly EmbedFieldDef[] | undefined;
  }

  let {
    title,
    description,
    url,
    color,
    provider,
    authorName,
    authorIcon,
    footer,
    footerIcon,
    timestamp,
    thumbnailSrc,
    imageSrc,
    fields = [],
    class: className = "",
    style = "",
    ...rest
  }: Props = $props();

  let inlineStyle = $derived(
    [color ? `border-color: ${color}` : "", typeof style === "string" ? style : ""].filter(Boolean).join("; "),
  );
</script>

<article
  class={cx("embedFull_XyW1ZT embed_XyW1ZT markup_ku1OHH", className)}
  style={inlineStyle || undefined}
  {...rest}
>
  <div class="gridContainer_XyW1ZT">
    <div class="grid_XyW1ZT">
      {#if provider}
        <div class="embedProvider_XyW1ZT embedMargin_XyW1ZT">{provider}</div>
      {/if}
      {#if authorName}
        <div class="embedAuthor_XyW1ZT embedMargin_XyW1ZT">
          {#if authorIcon}<img class="embedAuthorIcon_XyW1ZT" src={authorIcon} alt="" />{/if}
          <span class="embedAuthorName_XyW1ZT">{authorName}</span>
        </div>
      {/if}
      {#if title}
        <div class="embedTitle_XyW1ZT embedMargin_XyW1ZT">
          {#if url}
            <a class="embedTitleLink_XyW1ZT" href={url} target="_blank" rel="noopener noreferrer">{title}</a>
          {:else}
            {title}
          {/if}
        </div>
      {/if}
      {#if description}
        <div class="embedDescription_XyW1ZT embedMargin_XyW1ZT">{description}</div>
      {/if}
      {#if fields.length > 0}
        <div class="embedFields_XyW1ZT">
          {#each fields as f, idx (idx)}
            <div class="embedField_XyW1ZT" style="grid-column: {f.inline ? 'span 4' : '1 / -1'};">
              <div class="embedFieldName_XyW1ZT">{f.name}</div>
              <div class="embedFieldValue_XyW1ZT">{f.value}</div>
            </div>
          {/each}
        </div>
      {/if}
      {#if thumbnailSrc}
        <div class="embedThumbnail_XyW1ZT">
          <img src={thumbnailSrc} alt="" style="max-width: 80px; max-height: 80px; border-radius: 4px;" />
        </div>
      {/if}
      {#if imageSrc}
        <div class="embedMedia_XyW1ZT embedImage_XyW1ZT">
          <img src={imageSrc} alt="" style="max-width: 100%; border-radius: 4px;" />
        </div>
      {/if}
      {#if footer || timestamp}
        <div class="embedFooter_XyW1ZT embedMargin_XyW1ZT">
          {#if footerIcon}<img class="embedFooterIcon_XyW1ZT" src={footerIcon} alt="" />{/if}
          <span class="embedFooterText_XyW1ZT">
            {footer ?? ""}
            {#if footer && timestamp}<span class="embedFooterSeparator_XyW1ZT">•</span>{/if}
            {timestamp ?? ""}
          </span>
        </div>
      {/if}
    </div>
  </div>
</article>
