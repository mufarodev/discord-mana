<script lang="ts">
  /** Port of React `FileAttachment`. */
  import type { Snippet } from "svelte";
  import { cx, fileSize } from "@mana/core";

  interface Props {
    url: string;
    name: string;
    size?: number | undefined;
    class?: string | undefined;
    children?: Snippet | undefined;
  }

  let { url, name, size, class: className, children }: Props = $props();
  const ext = $derived(name.split(".").pop()?.slice(0, 4).toUpperCase() ?? "");
</script>

<div class={cx("fileWrapper_-9z-XO", className)}>
  <div class="file_-9z-XO">
    <svg class="icon_-9z-XO" width="30" height="40" viewBox="0 0 30 40" role="img" aria-label="Attachment file type: {ext}">
      <path d="M2 2h18l8 8v28H2z" fill="var(--background-mod-strong)" stroke="var(--border-normal)" />
      <path d="M20 2v8h8" fill="none" stroke="var(--border-normal)" />
      <text x="15" y="28" text-anchor="middle" font-size="7" font-weight="700" fill="var(--text-default)">{ext}</text>
    </svg>
    <div class="fileInner_-9z-XO">
      <div class="filenameLinkWrapper_-9z-XO"><a class="fileNameLink_-9z-XO" href={url} onclick={(e) => e.preventDefault()}>{name}</a></div>
      <div class="body-xs/normal_RAOoio" style="color: var(--text-muted);">{fileSize(size)}</div>
    </div>
  </div>
  {@render children?.()}
</div>
