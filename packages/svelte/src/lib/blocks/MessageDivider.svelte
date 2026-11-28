<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends HTMLAttributes<HTMLDivElement> {
    label?: string | undefined;
    unread?: boolean | undefined;
    unreadLabel?: string | undefined;
  }

  let {
    label,
    unread = false,
    unreadLabel = "new",
    class: className = "",
    ...rest
  }: Props = $props();
</script>

<div
  role="separator"
  class={cx("divider_4TfzT5", unread && "isUnread_4TfzT5", label && "hasContent_4TfzT5", className)}
  {...rest}
>
  {#if label}
    <span class="content_4TfzT5">{label}</span>
  {/if}
  {#if unread}
    <span class="unreadPill_4TfzT5 endCap_4TfzT5">
      <svg class="unreadPillCap_4TfzT5" width="8" height="13" viewBox="0 0 8 13" aria-hidden="true">
        <path
          class="unreadPillCapStroke_4TfzT5"
          stroke="currentColor"
          fill="transparent"
          d="M8.16639 0.5H9C10.933 0.5 12.5 2.067 12.5 4V9C12.5 10.933 10.933 12.5 9 12.5H8.16639C7.23921 12.5 6.34992 12.1321 5.69373 11.4771L0.707739 6.5L5.69373 1.52292C6.34992 0.86789 7.23921 0.5 8.16639 0.5Z"
        />
      </svg>
      {unreadLabel}
    </span>
  {/if}
</div>
