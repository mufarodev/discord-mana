<script lang="ts">
  import type { ComponentProps } from "svelte";
  import SettingRow from "./SettingRow.svelte";
  import Text from "../primitives/Text.svelte";
  import { ChevronSmallRightIcon } from "../icons/generated.js";

  type RowProps = Omit<ComponentProps<typeof SettingRow>, "trailing" | "onclick">;
  interface Props extends RowProps {
    value?: string | undefined;
    onclick: () => void;
  }

  let { value, onclick, ...rest }: Props = $props();
</script>

<SettingRow {...rest} {onclick}>
  {#snippet trailing()}
    {#if value != null}
      <Text tag="span" variant="body-md/medium" color="text-default">{value}</Text>
    {/if}
    <ChevronSmallRightIcon size="sm" color="var(--icon-muted)" />
  {/snippet}
</SettingRow>
