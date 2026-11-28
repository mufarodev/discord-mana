<script lang="ts">
  import Text from "../primitives/Text.svelte";

  let { keys, label }: { keys: string; label: string } = $props();
</script>

<span class="mana-app-status-hint">
  <kbd class="mana-app-status-kbd">{keys}</kbd>
  <Text tag="span" variant="body-xs/normal" color="text-muted">{label}</Text>
</span>
