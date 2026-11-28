<script lang="ts">
  import { cx } from "@mana/core";

  interface Props {
    value?: string | undefined;
    placeholder?: string | undefined;
    replyingTo?: string | undefined;
    disabled?: boolean | undefined;
    onchange?: ((value: string) => void ) | undefined;
    onsend?: ((value: string) => void ) | undefined;
    onattach?: (() => void ) | undefined;
    oncancelreply?: (() => void ) | undefined;
    class?: string | undefined;
  }

  let {
    value = $bindable(""),
    placeholder = "Message #general",
    replyingTo,
    disabled = false,
    onchange,
    onsend,
    onattach,
    oncancelreply,
    class: className = "",
  }: Props = $props();

  let hasText = $derived(value.trim().length > 0);
  let canSend = $derived(!disabled && hasText);

  function submit() {
    if (!canSend) return;
    const text = value.trim();
    onsend?.(text);
    value = "";
  }
</script>

<div data-mana-component="mobile-chat-input" class={cx(className)}>
  {#if replyingTo}
    <div class="mana-mobile-chat-reply">
      <span>Replying to <strong>{replyingTo}</strong></span>
      {#if oncancelreply}
        <button
          type="button"
          class="mana-nav-header-action"
          style="width:24px;height:24px;min-width:24px;padding:0;"
          aria-label="Cancel reply"
          onclick={oncancelreply}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path fill="currentColor" d="M17.3 18.7a1 1 0 0 0 1.4-1.4L13.42 12l5.3-5.3a1 1 0 0 0-1.42-1.4L12 10.58l-5.3-5.3a1 1 0 0 0-1.4 1.42L10.58 12l-5.3 5.3a1 1 0 1 0 1.42 1.4L12 13.42l5.3 5.3Z" />
          </svg>
        </button>
      {/if}
    </div>
  {/if}
  <div class="mana-mobile-chat-pill">
    <button
      type="button"
      class="mana-mobile-chat-icon-btn"
      aria-label="Add attachment"
      {disabled}
      onclick={onattach}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path fill="currentColor" d="M13 6a1 1 0 1 0-2 0v5H6a1 1 0 1 0 0 2h5v5a1 1 0 1 0 2 0v-5h5a1 1 0 1 0 0-2h-5V6Z" />
      </svg>
    </button>
    <input
      type="text"
      class="mana-mobile-chat-field"
      {placeholder}
      {disabled}
      bind:value
      oninput={() => onchange?.(value)}
      onkeydown={(e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          submit();
        }
      }}
    />
    <button
      type="button"
      class={cx("mana-mobile-chat-icon-btn", hasText && "mana-mobile-chat-send-btn")}
      aria-label="Send message"
      disabled={!canSend}
      onclick={submit}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2 .01 7Z" fill="currentColor" />
      </svg>
    </button>
  </div>
</div>
