<script lang="ts">
  import Text from "../primitives/Text.svelte";

  interface Props {
    valueLength: number;
    maxLength?: number | undefined;
    showRemaining?: boolean | undefined;
  }

  let { valueLength, maxLength, showRemaining = false }: Props = $props();
  const remaining = $derived(maxLength == null ? 0 : maxLength - valueLength);
</script>

{#if maxLength != null}
  <Text tag="span" variant="body-xs/normal" color="none" class="mana-char-count" data-over-limit={remaining < 0 ? "true" : undefined}>
    {showRemaining ? remaining : `${valueLength}/${maxLength}`}
  </Text>
{/if}
