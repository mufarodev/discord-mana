<script lang="ts">
  import type { Snippet } from "svelte";
  import Switch from "../inputs/Switch.svelte";
  import TableRow from "./TableRow.svelte";

  interface Props {
    label: string;
    sublabel?: string | undefined;
    checked?: boolean | undefined;
    disabled?: boolean | undefined;
    onchange?: ((checked: boolean) => void ) | undefined;
    class?: string | undefined;
    icon?: Snippet | undefined;
  }

  let {
    label,
    sublabel,
    checked = $bindable(false),
    disabled = false,
    onchange,
    class: className = "",
    icon,
  }: Props = $props();
</script>

<TableRow {label} {sublabel} {disabled} {icon} class={className}>
  {#snippet trailing()}
    <Switch bind:checked {disabled} onchange={onchange} />
  {/snippet}
</TableRow>
