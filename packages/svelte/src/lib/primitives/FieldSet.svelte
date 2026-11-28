<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLFieldsetAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { SpaceToken } from "@mana/tokens";
  import Badge from "./Badge.svelte";
  import Stack from "./Stack.svelte";
  import Text from "./Text.svelte";

  interface Props extends Omit<HTMLFieldsetAttributes, "children"> {
    label?: string | undefined;
    description?: string | undefined;
    badge?: string | undefined;
    spacing?: SpaceToken | undefined;
    children?: Snippet | undefined;
  }

  let { label, description, badge, spacing = 24, class: className, children, ...rest }: Props = $props();
  const descId = `mana-fieldset-${Math.random().toString(36).slice(2, 9)}`;
</script>

<fieldset class={cx("mana-fieldset", className)} aria-describedby={description ? descId : undefined} {...rest}>
  {#if label != null}
    <Text tag="legend" variant="body-lg/medium" color="text-strong" class="mana-fieldset-legend">
      {label}
      {#if badge != null}<Badge type={badge} variant="primary" />{/if}
    </Text>
  {/if}
  {#if description != null}
    <Text id={descId} variant="body-sm/normal" color="text-default" class="mana-fieldset-description">{description}</Text>
  {/if}
  <Stack direction="vertical" gap={spacing}>
    {@render children?.()}
  </Stack>
</fieldset>
