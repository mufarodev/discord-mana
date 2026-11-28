<script lang="ts">
  /** Port of React `MessageComponents` (Discord message components incl. Components V2). */
  import { ButtonStyle, ComponentType, cx, isComponentsV2, toMediaData, type ApiComponent } from "@mana/core";
  import { ExternalLinkIcon } from "../icons/generated.js";
  import Select from "../selection/Select.svelte";
  import Markdown from "./markdown/Markdown.svelte";
  import type { MarkdownContextValue } from "./markdown/context.js";
  import FileAttachment from "./media/FileAttachment.svelte";
  import ImageWithAlt from "./media/ImageWithAlt.svelte";
  import MediaMosaic from "./media/MediaMosaic.svelte";
  import SectionBlock from "./MessageSection.svelte";

  interface Props {
    components: readonly ApiComponent[];
    markdown?: MarkdownContextValue | undefined;
    /** Internal: class applied to nested text (reduced size inside containers). */
    textClass?: string | undefined;
  }

  let { components, markdown, textClass }: Props = $props();

  const BUTTON_COLOR: Record<number, string> = { 1: "colorBrand", 6: "colorBrand", 3: "colorGreen", 4: "colorRed" };
  const SELECT_PLACEHOLDER: Record<number, string> = { 5: "Select users", 6: "Select roles", 7: "Select mentionables", 8: "Select channels" };
</script>

{#snippet button(c: Extract<ApiComponent, { type: 2 }>)}
  {@const color = BUTTON_COLOR[c.style] ?? "colorPrimary"}
  {@const link = c.style === ButtonStyle.Link && !!c.url}
  <button
    type="button"
    role={link ? "link" : "button"}
    disabled={c.disabled}
    onclick={() => link && window.open(c.url, "_blank", "noopener")}
    class={cx("button_9OQtot", "lookFilled_9OQtot", `${color}_9OQtot`, "sizeSmall_9OQtot", "grow_9OQtot")}
  >
    <div class="contents_9OQtot">
      <div class="content_ZMR-xe">
        {#if c.emoji}<span class="textEmoji_ZMR-xe" style={!c.label ? "margin-inline-end: 0" : undefined} aria-hidden="true">{c.emoji.name}</span>{/if}
        {#if c.label}<div class="label_ZMR-xe">{c.label}</div>{/if}
        {#if link}<ExternalLinkIcon size="xs" color="currentColor" class="launchIcon_ZMR-xe" />{/if}
      </div>
    </div>
  </button>
{/snippet}

{#snippet thumbnail(c: Extract<ApiComponent, { type: 11 }>)}
  <ImageWithAlt
    mosaic
    reducedSizeAltTextButton
    containerClassName={cx("imgContainer_TZN6d8", c.spoiler && "hiddenSpoiler_TZN6d8")}
    imageClassName="img_TZN6d8"
    src={c.media.proxy_url ?? c.media.url}
    original={c.media.url}
    alt={c.description ?? undefined}
    disableAltTextDisplay={!c.description}
    width={c.media.width ?? 0}
    height={c.media.height ?? 0}
    maxWidth={170}
    maxHeight={170}
    minWidth={85}
    minHeight={85}
  />
{/snippet}

{#snippet nodes(list: readonly ApiComponent[], reduced: boolean)}
  {#each list as c, i (i)}
    {#if c.type === ComponentType.ActionRow}
      {#if c.components.length > 0}
        <div class="container_J1RNcC"><div class="children_J1RNcC">{@render nodes(c.components, reduced)}</div></div>
      {/if}
    {:else if c.type === ComponentType.Button}
      {@render button(c)}
    {:else if c.type === 3 || c.type === 5 || c.type === 6 || c.type === 7 || c.type === 8}
      {@const placeholder = c.placeholder ?? (c.type === 3 ? "Make a selection" : SELECT_PLACEHOLDER[c.type])}
      <div style="min-width: 200px; width: 100%;">
        <Select
          label={placeholder}
          hideLabel
          fullWidth
          selectionMode={(c.max_values ?? 1) > 1 ? "multiple" : "single"}
          options={(c.options ?? []).map((o) => ({ id: o.value, label: o.label, value: o.value }))}
          {placeholder}
          disabled={c.disabled}
        />
      </div>
    {:else if c.type === ComponentType.Section}
      <SectionBlock centered={c.accessory.type === ComponentType.Button}>
        {#snippet content()}{@render nodes(c.components, reduced)}{/snippet}
        {#snippet accessory()}
          {#if c.accessory.type === ComponentType.Button}{@render button(c.accessory)}{:else if c.accessory.type === ComponentType.Thumbnail}{@render thumbnail(c.accessory)}{/if}
        {/snippet}
      </SectionBlock>
    {:else if c.type === ComponentType.TextDisplay}
      <div class={cx("markup_ku1OHH", "markdownContainer_UknCYp", reduced && "root_KNAhcP sizeReduced_KNAhcP")}>
        <Markdown content={c.content} wrap={false} allowJumboEmoji={false} {...markdown} />
      </div>
    {:else if c.type === ComponentType.Thumbnail}
      {@render thumbnail(c)}
    {:else if c.type === ComponentType.MediaGallery}
      <div><MediaMosaic inComponentsV2 items={c.items.map((it) => toMediaData(it.media, { description: it.description, spoiler: it.spoiler }))} /></div>
    {:else if c.type === ComponentType.File}
      <div><FileAttachment url={c.file.url} name={c.name ?? c.file.url.split("/").pop()?.split("?")[0] ?? "file"} size={c.size} /></div>
    {:else if c.type === ComponentType.Separator}
      <div class={cx(c.spacing === 2 && "spacingLarge_pdtj88", c.divider !== false && "divider_pdtj88")}></div>
    {:else if c.type === ComponentType.Container}
      {@const accent = c.accent_color != null ? `#${(c.accent_color & 0xffffff).toString(16).padStart(6, "0")}` : undefined}
      <div class={cx("container_rc97-L", accent && "withAccentColor_rc97-L")} style={accent ? `--__accent-color: ${accent}` : undefined}>
        {@render nodes(c.components, true)}
      </div>
    {:else}
      <div class="container_xAKhZr"><span class="body-sm/medium_RAOoio" style="color: var(--text-subtle);">Please update Discord to view this message</span></div>
    {/if}
  {/each}
{/snippet}

{#if components.length > 0}
  <div class={cx("container_uEFz2z", isComponentsV2([...components]) && "isComponentsV2_uEFz2z")}>
    {@render nodes(components, textClass != null)}
  </div>
{/if}
