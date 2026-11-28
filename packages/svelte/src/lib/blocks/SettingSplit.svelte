<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";

  let { class: className, children }: { class?: string | undefined; children?: Snippet | undefined } = $props();
</script>

<div class={cx("mana-setting-split", className)}>{@render children?.()}</div>
