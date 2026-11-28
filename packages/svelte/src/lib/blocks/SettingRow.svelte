<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import Badge from "../primitives/Badge.svelte";
  import Text from "../primitives/Text.svelte";

  interface Props {
    title: string;
    description?: string | undefined;
    badge?: string | undefined;
    badgeVariant?: "primary" | "secondary" | "brand" | "expressive" | undefined;
    leading?: Snippet | undefined;
    trailing?: Snippet | undefined;
    onclick?: (() => void) | undefined;
    class?: string | undefined;
    "aria-label"?: string | undefined;
  }

  let {
    title,
    description,
    badge,
    badgeVariant = "primary",
    leading,
    trailing,
    onclick,
    class: className,
    "aria-label": ariaLabel,
  }: Props = $props();
</script>

{#snippet content()}
  {#if leading}<div class="mana-setting-row-leading">{@render leading()}</div>{/if}
  <div class="mana-setting-row-content">
    <div class="mana-setting-row-title">
      <Text tag="div" variant="heading-sm/medium" color="text-strong">{title}</Text>
      {#if badge != null}<Badge type={badge} variant={badgeVariant} />{/if}
    </div>
    {#if description != null}
      <Text variant="body-sm/normal" color="text-subtle">{description}</Text>
    {/if}
  </div>
  {#if trailing}<div class="mana-setting-row-trailing">{@render trailing()}</div>{/if}
{/snippet}

{#if onclick}
  <button type="button" class={cx("mana-setting-row", className)} data-clickable="true" aria-label={ariaLabel} {onclick}>
    {@render content()}
  </button>
{:else}
  <div class={cx("mana-setting-row", className)}>{@render content()}</div>
{/if}
