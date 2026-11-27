<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  let { class: className = "", ...rest }: HTMLAttributes<HTMLDivElement> = $props();
</script>

<div class={cx("mana-divider", className)} role="separator" {...rest}></div>
