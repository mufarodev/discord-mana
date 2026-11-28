<script lang="ts">
  /** Port of React `ModalHeader` (graphic / badge / gradient / centered layouts). */
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import Badge from "../primitives/Badge.svelte";
  import Gradient from "../primitives/Gradient.svelte";
  import Graphic from "../primitives/Graphic.svelte";
  import Heading from "../primitives/Heading.svelte";
  import Stack from "../primitives/Stack.svelte";
  import Text from "../primitives/Text.svelte";
  import CloseButton from "../buttons/CloseButton.svelte";

  export interface ModalGraphic {
    src: string;
    alt?: string | undefined;
    type?: "image" | "video" | undefined;
    aspectRatio?: string | undefined;
  }

  interface Props {
    title?: string | undefined;
    titleTextVariant?: "heading-lg/semibold" | "heading-xl/semibold" | undefined;
    subtitle?: string | undefined;
    badge?: string | undefined;
    badgePosition?: "top" | "end" | undefined;
    graphic?: ModalGraphic | undefined;
    gradientColor?: string | undefined;
    alignCenter?: boolean | undefined;
    dismissable?: boolean | undefined;
    onclose?: (() => void) | undefined;
    leading?: Snippet | undefined;
    trailing?: Snippet | undefined;
  }

  let {
    title,
    titleTextVariant = "heading-lg/semibold",
    subtitle,
    badge,
    badgePosition = "top",
    graphic,
    gradientColor,
    alignCenter = false,
    dismissable = true,
    onclose,
    leading,
    trailing,
  }: Props = $props();

  const hasCloseButton = $derived(dismissable && Boolean(onclose));
</script>

{#snippet titleNode()}
  {#if title}
    {#if badge && badgePosition === "end"}
      <Stack direction="horizontal" gap={8} align="center">
        <Heading variant={titleTextVariant} color="text-strong" class="mana-modal-header-title">{title}</Heading>
        <Badge type={badge} variant="primary" />
      </Stack>
    {:else}
      <Heading variant={titleTextVariant} color="text-strong" class="mana-modal-header-title">{title}</Heading>
    {/if}
  {/if}
{/snippet}

{#snippet headerInner()}
  <header class={cx("mana-modal-section mana-modal-header", alignCenter && "mana-modal-header--centered")}>
    <Stack gap={8}>
      <div class="mana-modal-header-layout">
        {#if leading}
          <div class={cx("mana-modal-header-leading", alignCenter && "mana-modal-header-leading--absolute")}>
            {@render leading()}
          </div>
        {/if}
        <div class="mana-modal-header-main">
          {#if graphic}
            <div class="mana-modal-header-graphic">
              <div class="mana-modal-header-graphic-container">
                <Graphic {...graphic} />
              </div>
            </div>
          {:else}
            {@render titleNode()}
          {/if}
        </div>
        {#if trailing || hasCloseButton}
          <div class={cx("mana-modal-header-trailing", alignCenter && "mana-modal-header-trailing--absolute")}>
            {#if trailing}{@render trailing()}{/if}
            {#if hasCloseButton}<CloseButton onclick={() => onclose?.()} />{/if}
          </div>
        {/if}
      </div>
      {#if badge && badgePosition === "top"}
        <div class="mana-modal-header-badge" data-position="top">
          <Badge type={badge} variant="primary" />
        </div>
      {/if}
      {#if graphic}{@render titleNode()}{/if}
      {#if subtitle}
        <div class="mana-modal-header-subtitle-wrapper">
          <Text variant="body-md/normal" color="text-subtle" class="mana-modal-header-subtitle">{subtitle}</Text>
        </div>
      {/if}
    </Stack>
  </header>
{/snippet}

{#if gradientColor}
  <Gradient variant={gradientColor} class="mana-modal-header-gradient">
    {@render headerInner()}
  </Gradient>
{:else}
  {@render headerInner()}
{/if}
