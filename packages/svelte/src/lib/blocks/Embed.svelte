<script module lang="ts">
  export interface EmbedFieldDef {
    name: string;
    value: string;
    inline?: boolean | undefined;
  }
</script>

<script lang="ts">
  /**
   * Port of the React `Embed` block. Pass an API-shaped `embed` object, or the flat props
   * (`title`, `description`, `provider`, …) which are mapped to one (React's `MessageEmbed`).
   */
  import { cx, embedCalendar, embedColor, embedFieldRows, embedMaxMedia, embedMaxWidth, embedUsesJustify, EMBED_FIELD_SYNTAX, EMBED_TITLE_SYNTAX, fit, isInlineEmbed, MESSAGE_SYNTAX, SyntaxFlags, toMediaData, type ApiEmbed } from "@mana/core";
  import Markdown from "./markdown/Markdown.svelte";
  import type { MarkdownContextValue } from "./markdown/context.js";
  import ImageWithAlt from "./media/ImageWithAlt.svelte";
  import ImageWrapper from "./media/ImageWrapper.svelte";
  import MediaMosaic from "./media/MediaMosaic.svelte";

  interface Props {
    embed?: ApiEmbed | undefined;
    markdown?: MarkdownContextValue | undefined;
    onSuppress?: (() => void) | undefined;
    hideMedia?: boolean | undefined;
    class?: string | undefined;
    // Flat props (React `MessageEmbed`).
    title?: string | undefined;
    description?: string | undefined;
    url?: string | undefined;
    color?: string | number | undefined;
    provider?: string | undefined;
    author?: { name: string; iconSrc?: string | undefined; url?: string | undefined } | undefined;
    /** @deprecated Use `author`. */
    authorName?: string | undefined;
    /** @deprecated Use `author`. */
    authorIcon?: string | undefined;
    footer?: string | undefined;
    footerIcon?: string | undefined;
    footerIconSrc?: string | undefined;
    timestamp?: string | undefined;
    thumbnailSrc?: string | undefined;
    imageSrc?: string | undefined;
    fields?: readonly EmbedFieldDef[] | undefined;
  }

  let {
    embed: embedProp,
    markdown,
    onSuppress,
    hideMedia = false,
    class: className,
    title,
    description,
    url,
    color,
    provider,
    author,
    authorName,
    authorIcon,
    footer,
    footerIcon,
    footerIconSrc,
    timestamp,
    thumbnailSrc,
    imageSrc,
    fields,
  }: Props = $props();

  const embed = $derived<ApiEmbed>(
    embedProp ?? {
      type: "rich",
      title,
      description,
      url,
      color: typeof color === "number" ? color : color?.startsWith("#") ? parseInt(color.slice(1), 16) : undefined,
      timestamp,
      provider: provider ? { name: provider } : undefined,
      author: author
        ? { name: author.name, url: author.url, icon_url: author.iconSrc }
        : authorName
          ? { name: authorName, icon_url: authorIcon }
          : undefined,
      fields: fields ? [...fields] : undefined,
      thumbnail: thumbnailSrc ? { url: thumbnailSrc } : undefined,
      image: imageSrc ? { url: imageSrc } : undefined,
      footer: footer ? { text: footer, icon_url: footerIconSrc ?? footerIcon } : undefined,
    },
  );

  const max = $derived(embedMaxMedia(embed));
  const first = $derived(embed.image ?? embed.video);
  const maxWidth = $derived(embedMaxWidth(embed, max.maxMediaWidth, max.maxMediaHeight));
  const rows = $derived(embedFieldRows(embed.fields));
  const justify = $derived(embedUsesJustify(embed));
  const barColor = $derived(embedColor(embed.color));

  type MediaKind = "video" | "gifv" | "images" | "image" | null;
  const mediaKind = $derived<MediaKind>(
    hideMedia
      ? null
      : embed.video && embed.type !== "gifv"
        ? (embed.thumbnail ?? embed.image) || embed.video.url
          ? "video"
          : null
        : embed.type === "gifv" && embed.video
          ? "gifv"
          : embed.images && embed.images.length > 0
            ? "images"
            : embed.image
              ? "image"
              : null,
  );
  const hasMedia = $derived(mediaKind != null);
  const showThumbnail = $derived(!hideMedia && embed.thumbnail != null && (embed.type === "rich" ? embed.video == null : !hasMedia));
  const videoSize = $derived.by(() => {
    const v = embed.video;
    if (!v) return { w: 0, h: 0 };
    const thumb = embed.thumbnail ?? embed.image;
    const { width, height } = fit({ width: v.width ?? thumb?.width ?? 400, height: v.height ?? thumb?.height ?? 225, maxWidth: max.maxMediaWidth, maxHeight: max.maxMediaHeight });
    return { w: Math.max(width, 150), h: Math.max(height, 144) };
  });
  const inlineMaxWidth = $derived(
    embed.type === "gifv"
      ? fit({ width: embed.video?.width ?? 0, height: embed.video?.height ?? 0, maxWidth: max.maxMediaWidth, maxHeight: max.maxMediaHeight }).width
      : first
        ? fit({ width: first.width ?? 0, height: first.height ?? 0, maxWidth: max.maxMediaWidth, maxHeight: max.maxMediaHeight }).width + 32
        : undefined,
  );
</script>

{#snippet md(text: string, syntax: number)}
  <Markdown content={text} wrap={false} {syntax} allowJumboEmoji={false} {...markdown} />
{/snippet}

{#snippet mediaEl()}
  {#if mediaKind === "video" && embed.video}
    {@const thumb = embed.thumbnail ?? embed.image}
    <div class="embedMedia_XyW1ZT embedVideo_XyW1ZT" style="width: {videoSize.w}px; height: {videoSize.h}px;">
      <ImageWrapper src={thumb?.proxy_url ?? thumb?.url ?? ""} width={videoSize.w} height={videoSize.h} class="embedVideoImageComponent_XyW1ZT" imageClassName="embedVideoImageComponentInner_XyW1ZT" alt={embed.title} />
      <div class="embedVideoActions_XyW1ZT">
        <div class="centerContent_XyW1ZT">
          <a
            href={embed.url ?? embed.video.url}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="Play video"
            onclick={(e) => e.stopPropagation()}
            style="align-items: center; background: rgb(0 0 0 / .6); border-radius: 50%; color: #fff; display: flex; height: 48px; justify-content: center; width: 48px;"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11.04-6.86a1 1 0 0 0 0-1.72L9.5 4.28A1 1 0 0 0 8 5.14Z" /></svg>
          </a>
        </div>
      </div>
    </div>
  {:else if mediaKind === "gifv" && embed.video}
    <div class="embedMedia_XyW1ZT embedVideo_XyW1ZT"><video src={embed.video.url} autoplay loop muted playsinline style="border-radius: 4px; max-width: {max.maxMediaWidth}px; max-height: {max.maxMediaHeight}px;"><track kind="captions" /></video></div>
  {:else if mediaKind === "images" && embed.images}
    <div class="embedMedia_XyW1ZT"><MediaMosaic items={embed.images.map((m) => toMediaData(m))} /></div>
  {:else if mediaKind === "image" && embed.image}
    {@const image = embed.image}
    <ImageWithAlt
      containerClassName="embedMedia_XyW1ZT embedImage_XyW1ZT"
      src={image.proxy_url ?? image.url}
      original={image.url}
      alt={image.description ?? embed.title}
      disableAltTextDisplay={!image.description}
      mosaicAlt
      layout="responsive"
      limitResponsiveWidth
      width={image.width ?? max.maxMediaWidth}
      height={image.height ?? max.maxMediaHeight}
      maxWidth={max.maxMediaWidth}
      maxHeight={max.maxMediaHeight}
    />
  {/if}
{/snippet}

{#snippet link(cls: string, href: string, text: string)}
  <a class={cls} {href} tabindex="0" target="_blank" rel="noreferrer noopener">{text}</a>
{/snippet}

{#if isInlineEmbed(embed) && !hideMedia}
  <div class={cx("inlineMediaEmbed_XyW1ZT", "embed_XyW1ZT", className, justify && "justifyAuto_XyW1ZT")} style={inlineMaxWidth != null ? `max-width: ${inlineMaxWidth}px` : undefined}>
    {@render mediaEl()}
  </div>
{:else}
  <article class={cx(className, "embedFull_XyW1ZT", "embed_XyW1ZT", "markup_ku1OHH", justify && "justifyAuto_XyW1ZT")} style="{barColor ? `border-left-color: ${barColor};` : ''}{maxWidth != null ? `max-width: ${maxWidth}px;` : ''}">
    <div class="gridContainer_XyW1ZT">
      <div class={cx("grid_XyW1ZT", showThumbnail && "hasThumbnail_XyW1ZT")}>
        {#if onSuppress}
          <button type="button" class="embedSuppressButton_XyW1ZT" aria-label="Remove all embeds" onclick={onSuppress}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.3 18.7a1 1 0 0 0 1.4-1.4L13.42 12l5.3-5.3a1 1 0 0 0-1.42-1.4L12 10.58l-5.3-5.3a1 1 0 0 0-1.4 1.42L10.58 12l-5.3 5.3a1 1 0 1 0 1.42 1.4L12 13.42l5.3 5.3Z" /></svg>
          </button>
        {/if}
        {#if embed.provider?.name}
          <div class={cx("embedProvider_XyW1ZT", "body-xs/normal_RAOoio", "embedMargin_XyW1ZT")}>
            {#if embed.provider.url}{@render link("embedLink_XyW1ZT", embed.provider.url, embed.provider.name)}{:else}<span>{embed.provider.name}</span>{/if}
          </div>
        {/if}
        {#if embed.author}
          <div class={cx("embedAuthor_XyW1ZT", "embedMargin_XyW1ZT")}>
            {#if embed.author.icon_url}<img alt="" class="embedAuthorIcon_XyW1ZT" src={embed.author.icon_url} />{/if}
            {#if embed.author.url}{@render link("embedAuthorNameLink_XyW1ZT embedLink_XyW1ZT embedAuthorName_XyW1ZT", embed.author.url, embed.author.name)}{:else}<span class="embedAuthorName_XyW1ZT">{embed.author.name}</span>{/if}
          </div>
        {/if}
        {#if embed.title != null}
          <div class={cx("embedTitle_XyW1ZT", "embedMargin_XyW1ZT")}>
            {#if embed.url}
              <a class="embedTitleLink_XyW1ZT embedLink_XyW1ZT embedTitle_XyW1ZT" href={embed.url} tabindex="0" target="_blank" rel="noreferrer noopener">{@render md(embed.title, EMBED_TITLE_SYNTAX & ~SyntaxFlags.MASKED_LINK)}</a>
            {:else}
              {@render md(embed.title, EMBED_TITLE_SYNTAX)}
            {/if}
          </div>
        {/if}
        {#if embed.description != null && embed.type !== "image" && embed.type !== "video" && embed.type !== "gifv"}
          <div class={cx("embedDescription_XyW1ZT", "body-sm/normal_RAOoio", "embedMargin_XyW1ZT")}>{@render md(embed.description, MESSAGE_SYNTAX)}</div>
        {/if}
        {#if rows.length > 0}
          <div class="embedFields_XyW1ZT">
            {#each rows as row, ri (ri)}
              {@const span = 12 / row.length}
              {#each row as [name, value], i (`${name}-${i}`)}
                <div class={cx("embedField_XyW1ZT", "body-sm/normal_RAOoio")} style="grid-column: {i * span + 1} / {i * span + span + 1};">
                  <div class="embedFieldName_XyW1ZT body-sm/semibold_RAOoio">{@render md(name, EMBED_TITLE_SYNTAX)}</div><div class="embedFieldValue_XyW1ZT body-sm/normal_RAOoio">{@render md(value, EMBED_FIELD_SYNTAX)}</div>
                </div>
              {/each}
            {/each}
          </div>
        {/if}
        {@render mediaEl()}
        {#if showThumbnail && embed.thumbnail}
          {@const thumb = embed.thumbnail}
          <ImageWithAlt containerClassName="embedThumbnail_XyW1ZT" src={thumb.proxy_url ?? thumb.url} original={thumb.url} alt={thumb.description} disableAltTextDisplay={!thumb.description} mosaicAlt width={thumb.width ?? 80} height={thumb.height ?? 80} maxWidth={80} maxHeight={80} />
        {/if}
        {#if embed.footer != null || embed.timestamp != null}
          <div class={cx("embedFooter_XyW1ZT", "embedMargin_XyW1ZT")}>
            {#if embed.footer?.icon_url}<img alt="" class="embedFooterIcon_XyW1ZT" src={embed.footer.icon_url} />{/if}
            <span class="embedFooterText_XyW1ZT body-xs/medium_RAOoio">{embed.footer?.text}{#if embed.footer?.text != null && embed.timestamp != null}<span class="embedFooterSeparator_XyW1ZT">•</span>{/if}{#if embed.timestamp != null}{embedCalendar(embed.timestamp)}{/if}</span>
          </div>
        {/if}
      </div>
    </div>
  </article>
{/if}
