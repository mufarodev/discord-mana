<script lang="ts">
  /** Port of the React `MessageComposer` block. */
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import { CirclePlusIcon, SendMessageIcon, XSmallIcon } from "../icons/generated.js";
  import Tooltip from "../overlays/Tooltip.svelte";
  import Text from "../primitives/Text.svelte";

  interface Props {
    value?: string | undefined;
    placeholder?: string | undefined;
    disabled?: boolean | undefined;
    /** `{ author, onCancel }` (React) -- or use `replyAuthor` + `onreplycancel`. */
    replyingTo?: { author: string; onCancel: () => void } | null | undefined;
    replyAuthor?: string | undefined;
    onAttachClick?: (() => void) | undefined;
    attachLabel?: string | undefined;
    leading?: Snippet | undefined;
    trailing?: Snippet | undefined;
    showSendButton?: boolean | undefined;
    class?: string | undefined;
    onsubmit?: ((value: string) => void) | undefined;
    oninput?: ((value: string) => void) | undefined;
    onreplycancel?: (() => void) | undefined;
  }

  let {
    value = $bindable(""),
    placeholder = "Message…",
    disabled = false,
    replyingTo,
    replyAuthor,
    onAttachClick,
    attachLabel = "Add attachment",
    leading,
    trailing,
    showSendButton = true,
    class: className,
    onsubmit,
    oninput,
    onreplycancel,
  }: Props = $props();

  const reply = $derived(replyingTo ?? (replyAuthor ? { author: replyAuthor, onCancel: () => onreplycancel?.() } : null));

  function doSend() {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onsubmit?.(trimmed);
    value = "";
    oninput?.("");
  }
</script>

<div class={cx("mana-composer-wrap", className)}>
  <div class="mana-composer">
    {#if reply}
      <div class="mana-composer-reply-bar">
        <Text tag="span" variant="body-xs/medium" color="text-muted">
          Replying to <strong style="color: var(--text-default);">@{reply.author}</strong>
        </Text>
        <button type="button" class="mana-composer-btn" style="width: 22px; height: 22px;" aria-label="Cancel reply" onclick={reply.onCancel}>
          <XSmallIcon size="xs" color="currentColor" />
        </button>
      </div>
    {/if}

    <div class="mana-composer-row">
      {#if leading}
        {@render leading()}
      {:else if onAttachClick}
        <Tooltip text={attachLabel} position="top">
          <button type="button" class="mana-composer-btn" aria-label={attachLabel} {disabled} onclick={onAttachClick}>
            <CirclePlusIcon size="sm" color="currentColor" />
          </button>
        </Tooltip>
      {/if}

      <textarea
        rows="1"
        class="mana-composer-input"
        {placeholder}
        aria-label={placeholder}
        {disabled}
        bind:value
        oninput={() => oninput?.(value)}
        onkeydown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            doSend();
          }
        }}
      ></textarea>

      <div class="mana-composer-trailing">
        {#if trailing}{@render trailing()}{/if}
        {#if showSendButton}
          <Tooltip text="Send" position="top">
            <button type="button" class="mana-composer-btn" aria-label="Send message" disabled={disabled || value.trim().length === 0} onclick={doSend}>
              <SendMessageIcon size="sm" color="currentColor" />
            </button>
          </Tooltip>
        {/if}
      </div>
    </div>
  </div>
</div>
