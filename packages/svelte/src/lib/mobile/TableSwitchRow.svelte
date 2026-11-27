<script lang="ts">
  import type { Snippet } from "svelte";
  import Switch from "../inputs/Switch.svelte";
  import TableRow from "./TableRow.svelte";

  interface Props {
    label: string;
    sublabel?: string;
    checked?: boolean;
    disabled?: boolean;
    onchange?: (checked: boolean) => void;
    class?: string;
    icon?: Snippet;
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
