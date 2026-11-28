<script lang="ts">
  import type { Snippet } from "svelte";

  let { label, class: className, children }: { label?: string | undefined; class?: string | undefined; children?: Snippet | undefined } = $props();
</script>

<div role="group" aria-label={label} class={className}>
  {#if label != null}<div class="mana-menu-group-label" aria-hidden="true">{label}</div>{/if}
  {@render children?.()}
</div>
