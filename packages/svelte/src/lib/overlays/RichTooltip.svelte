<script lang="ts">
  import type { Snippet } from "svelte";
  import type { Placement } from "@mana/core";
  import Stack from "../primitives/Stack.svelte";
  import Text from "../primitives/Text.svelte";
  import Tooltip from "./Tooltip.svelte";

  interface Props {
    title: string;
    body?: string | undefined;
    position?: Placement | undefined;
    forceOpen?: boolean | undefined;
    delay?: number | undefined;
    closeDelay?: number | undefined;
    touchMode?: "tap" | "none" | undefined;
    maxWidth?: number | string | undefined;
    graphic?: Snippet | undefined;
    content?: Snippet | undefined;
    children?: Snippet | undefined;
  }

  let { title, body, graphic, content: bodyContent, children, ...rest }: Props = $props();
</script>

<!-- Mirrors React: a Tooltip whose content is a 6px Stack of graphic / title / body. -->
<Tooltip text={title || body || "tooltip"} {...rest}>
  {#snippet content()}
    <Stack gap={6}>
      {#if graphic}
        <div class="mana-rich-tooltip-graphic">{@render graphic()}</div>
      {/if}
      <Text variant="body-sm/semibold" color="text-strong">{title}</Text>
      {#if bodyContent}
        <Text variant="body-xs/normal" color="text-subtle">{@render bodyContent()}</Text>
      {:else if body}
        <Text variant="body-xs/normal" color="text-subtle">{body}</Text>
      {/if}
    </Stack>
  {/snippet}
  {@render children?.()}
</Tooltip>
