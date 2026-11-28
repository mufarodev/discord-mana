<script lang="ts">
  import { cx } from "@mana/core";

  let { class: className }: { class?: string | undefined } = $props();
</script>

<div role="separator" class={cx("mana-menu-separator", className)}></div>
