<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { SendMessageIcon, XSmallIcon } from "../icons/generated.js";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onsubmit" | "oninput"> {
    value?: string | undefined;
    placeholder?: string | undefined;
    disabled?: boolean | undefined;
    replyAuthor?: string | undefined;
    showSendButton?: boolean | undefined;
    onsubmit?: ((value: string) => void ) | undefined;
    oninput?: ((value: string) => void ) | undefined;
    onreplycancel?: (() => void ) | undefined;
  }

  let {
    value = $bindable(""),
    placeholder = "Message…",
    disabled = false,
    replyAuthor,
    showSendButton = true,
    class: className = "",
    onsubmit,
    oninput,
    onreplycancel,
    ...rest
  }: Props = $props();

  function doSend() {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onsubmit?.(trimmed);
    value = "";
  }
</script>

<div class={cx("mana-composer-wrap", className)} {...rest}>
  <div class="mana-composer">
    {#if replyAuthor}
      <div class="mana-composer-reply-bar">
        <span class="mana-text-body-xs-medium">Replying to <strong>@{replyAuthor}</strong></span>
        <button type="button" class="mana-composer-btn" aria-label="Cancel reply" onclick={onreplycancel}>
          <XSmallIcon size="xs" />
        </button>
      </div>
    {/if}
    <div class="mana-composer-row">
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
        {#if showSendButton}
          <button
            type="button"
            class="mana-composer-btn"
            aria-label="Send message"
            disabled={disabled || !value.trim()}
            onclick={doSend}
          >
            <SendMessageIcon size="xs" />
          </button>
        {/if}
      </div>
    </div>
  </div>
</div>
