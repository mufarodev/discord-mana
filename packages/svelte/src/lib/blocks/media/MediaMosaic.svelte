<script lang="ts">
  /** Port of React `MediaMosaic` (Discord's 1 / 2 / 3 / 4 / 3x3 attachment layouts). */
  import { cx, mediaKind, type MediaData } from "@mana/core";
  import MosaicItem from "./MosaicItem.svelte";

  interface Props {
    items: readonly MediaData[];
    inComponentsV2?: boolean | undefined;
  }

  let { items, inComponentsV2 = false }: Props = $props();

  const isVisual = (m: MediaData) => ["IMAGE", "VIDEO"].includes(mediaKind(m));
  const visual = $derived(items.filter(isVisual));
  const other = $derived(items.filter((m) => !isVisual(m)));
  const maxWidth = $derived(inComponentsV2 ? 600 : 550);
  const n = $derived(visual.length);
  const rest = $derived(n % 3);
</script>

{#snippet oneByTwo(list: readonly MediaData[])}
  {@const w = Math.round((maxWidth - 4) / 2)}
  <div class="oneByTwoGrid_idVBIj">
    {#each list as m (m.url)}<div class="oneByTwoGridItem_idVBIj"><MosaicItem item={m} maxWidth={w} maxHeight={w} /></div>{/each}
  </div>
{/snippet}

{#snippet threeByThree(list: readonly MediaData[])}
  {@const w = Math.round((maxWidth - 8) / 3)}
  <div class="threeByThreeGrid_idVBIj">
    {#each list as m (m.url)}<MosaicItem item={m} maxWidth={w} maxHeight={w} displayGridItem />{/each}
  </div>
{/snippet}

{#if visual.length > 0}
  <div class={cx("visualMediaItemContainer_idVBIj", inComponentsV2 && "isInAppComponentsV2_idVBIj")}>
    {#if n === 1}
      <div class="oneByOneGrid_idVBIj oneByOneGridSingle_idVBIj"><MosaicItem item={visual[0]!} {maxWidth} useFullWidth={false} isSingleItem /></div>
    {:else if n === 2}
      {@render oneByTwo(visual)}
    {:else if n === 3}
      {@const w = Math.round((2 * (maxWidth - 4)) / 3)}
      <div class="oneByTwoGrid_idVBIj oneByTwoLayoutThreeGrid_idVBIj">
        <div class="oneByTwoSoloItem_idVBIj"><MosaicItem item={visual[0]!} maxWidth={w} /></div>
        <div class="oneByTwoDuoItem_idVBIj">
          <div class="twoByOneGrid_idVBIj">
            {#each visual.slice(1) as m (m.url)}<div class="twoByOneGridItem_idVBIj"><MosaicItem item={m} maxWidth={w / 2} maxHeight={173} /></div>{/each}
          </div>
        </div>
      </div>
    {:else if n === 4}
      {@const w = Math.round((maxWidth - 4) / 2)}
      <div class="twoByTwoGrid_idVBIj">
        {#each visual as m (m.url)}<MosaicItem item={m} maxWidth={w} maxHeight={173} displayGridItem />{/each}
      </div>
    {:else}
      {#if rest === 1}
        <div class="oneByOneGrid_idVBIj oneByOneGridMosaic_idVBIj"><MosaicItem item={visual[0]!} {maxWidth} useFullWidth /></div>
      {/if}
      {#if rest === 2}{@render oneByTwo(visual.slice(0, 2))}{/if}
      {@render threeByThree(rest === 0 ? visual : visual.slice(rest))}
    {/if}
  </div>
{/if}
{#if other.length > 0}
  <div class="nonVisualMediaItemContainer_idVBIj">
    {#each other as m (m.url)}<div class="nonVisualMediaItem_idVBIj"><MosaicItem item={m} maxWidth={550} /></div>{/each}
  </div>
{/if}
