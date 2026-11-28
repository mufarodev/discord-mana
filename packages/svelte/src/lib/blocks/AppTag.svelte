<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLSpanElement> {
    label?: string | undefined;
    verified?: boolean | undefined;
  }

  let { label = "APP", verified = false, class: className = "", ...rest }: Props = $props();
</script>

<span
  class={cx("botTag_feVUtO botTagRegular_feVUtO rem_feVUtO botTag_2i8Bfm botTagCozy_2i8Bfm", className)}
  {...rest}
>
  {#if verified}
    <svg class="botTagVerified_feVUtO" aria-label="Verified App" width="16" height="16" viewBox="0 0 16 15.2">
      <path d="M7.4,11.17,4,8.62,5,7.26l2,1.53L10.64,4l1.36,1Z" fill="currentColor" />
    </svg>
  {/if}
  <span class="botText_feVUtO">{label}</span>
</span>
