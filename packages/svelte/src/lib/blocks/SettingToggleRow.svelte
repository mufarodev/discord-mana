<script lang="ts">
  import type { ComponentProps } from "svelte";
  import SettingRow from "./SettingRow.svelte";
  import Switch from "../inputs/Switch.svelte";

  type RowProps = Omit<ComponentProps<typeof SettingRow>, "trailing" | "onclick">;
  interface Props extends RowProps {
    checked: boolean;
    disabled?: boolean | undefined;
    onchange?: ((checked: boolean) => void) | undefined;
  }

  let { checked = $bindable(false), disabled, onchange, title, ...rest }: Props = $props();
</script>

<SettingRow {...rest} {title}>
  {#snippet trailing()}
    <Switch bind:checked {disabled} {onchange} aria-label={title || "Toggle setting"} />
  {/snippet}
</SettingRow>
