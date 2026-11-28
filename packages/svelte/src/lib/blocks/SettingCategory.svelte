<script lang="ts">
  import type { Snippet } from "svelte";
  import { getContext } from "svelte";
  import { cx } from "@mana/core";
  import Divider from "../extras/Divider.svelte";
  import Heading from "../primitives/Heading.svelte";
  import Text from "../primitives/Text.svelte";
  import { SETTINGS_CONTEXT, type SettingsInternalContext } from "./settingsTypes.js";

  interface Props {
    id?: string | undefined;
    title?: string | undefined;
    description?: string | undefined;
    showDivider?: boolean | undefined;
    class?: string | undefined;
    children?: Snippet | undefined;
  }

  let { id, title, description, showDivider = false, class: className, children }: Props = $props();

  const ctx = getContext<SettingsInternalContext | undefined>(SETTINGS_CONTEXT);
  const isFlashing = $derived(id != null && ctx?.flashCategoryId === id);
</script>

<section
  data-settings-category-key={id}
  data-flash={isFlashing ? "true" : undefined}
  class={cx("mana-settings-category", className)}
>
  {#if title != null || description != null}
    <div class="mana-settings-category-header">
      {#if title != null}
        <Heading variant="heading-lg/semibold" color="text-strong">{title}</Heading>
      {/if}
      {#if description != null}
        <Text variant="body-sm/normal" color="text-subtle">{description}</Text>
      {/if}
    </div>
  {/if}
  <div class="mana-settings-category-content">{@render children?.()}</div>
</section>
{#if showDivider}
  <Divider class="mana-settings-category-divider" />
{/if}
