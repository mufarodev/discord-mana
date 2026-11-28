<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import type { Component } from "svelte";
  import { ReactionPlusIcon } from "../icons/generated.js";
  import type { ManaIconProps } from "../icons/makeIcon.js";
  import Tooltip from "../overlays/Tooltip.svelte";
  import { avatarDataUrl, twemojiUrl } from "./helpers.js";
  import Embed from "./Embed.svelte";
  import MessageComponents from "./MessageComponents.svelte";
  import Markdown from "./markdown/Markdown.svelte";
  import { isComponentsV2, type ApiComponent, type ApiEmbed } from "@mana/core";
  import type { MarkdownContextValue } from "./markdown/context.js";

  export interface MessageReplyRef {
    author: string;
    authorColor?: string | undefined;
    avatarSrc?: string | undefined;
    preview?: string | undefined;
    onClick?: (() => void) | undefined;
  }

  export interface MessageActionDef {
    id: string;
    label: string;
    icon: Component<ManaIconProps>;
    variant?: "default" | "destructive" | undefined;
    onClick: () => void;
  }

  export interface MessageReactionDef {
    id: string;
    emoji: string;
    count: number;
    active?: boolean | undefined;
  }

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    author: string;
    authorColor?: string | undefined;
    avatarSrc?: string | undefined;
    timestamp?: string | undefined;
    isoTimestamp?: string | undefined;
    compactTimestamp?: string | undefined;
    grouped?: boolean | undefined;
    mentioned?: boolean | undefined;
    selected?: boolean | undefined;
    edited?: boolean | undefined;
    content?: string | undefined;
    /** Context for mentions / emojis / links inside `content`. */
    markdown?: MarkdownContextValue | undefined;
    replyTo?: MessageReplyRef | undefined;
    actions?: readonly MessageActionDef[] | undefined;
    embeds?: readonly ApiEmbed[] | undefined;
    components?: readonly ApiComponent[] | undefined;
    state?: "sending" | "failed" | undefined;
    replyAuthor?: string | undefined;
    replyPreview?: string | undefined;
    reactions?: readonly MessageReactionDef[] | undefined;
    showAddReaction?: boolean | undefined;
    badges?: Snippet | undefined;
    accessory?: Snippet | undefined;
    children?: Snippet | undefined;
    onauthorclick?: ((author: string) => void ) | undefined;
    onreactionclick?: ((reaction: MessageReactionDef) => void ) | undefined;
    onaddreaction?: (() => void ) | undefined;
  }

  let {
    author,
    authorColor,
    avatarSrc,
    timestamp,
    isoTimestamp,
    compactTimestamp,
    grouped = false,
    mentioned = false,
    selected = false,
    edited = false,
    content,
    markdown,
    replyTo: replyToProp,
    actions,
    embeds,
    components,
    state: messageState,
    replyAuthor,
    replyPreview,
    reactions = [],
    showAddReaction = false,
    class: className = "",
    badges,
    accessory,
    children,
    onauthorclick,
    onreactionclick,
    onaddreaction,
    ...rest
  }: Props = $props();

  const replyTo = $derived<MessageReplyRef | undefined>(replyToProp ?? (replyAuthor ? { author: replyAuthor, preview: replyPreview } : undefined));
  let showHeader = $derived(!grouped || replyTo != null);
  let resolvedAvatar = $derived(avatarSrc ?? avatarDataUrl(author));
  let resolvedCompactTs = $derived(compactTimestamp ?? timestamp);
  let failedEmojis = $state<Record<string, boolean>>({});
</script>

<div
  role="listitem"
  class={cx("cv-message", className)}
  data-group-start={showHeader ? "true" : undefined}
  data-mentioned={mentioned ? "true" : undefined}
  data-selected={selected ? "true" : undefined}
  {...rest}
>
  <div
    class={cx("wrapper_2i8Bfm cozy_2i8Bfm zalgo_2i8Bfm", replyTo && "hasReply_2i8Bfm")}
    role="article"
    tabindex="-1"
  >
    {#if replyTo}
      <div class="repliedMessage_2i8Bfm messageSpine_2i8Bfm" aria-label="{author} replying to {replyTo.author}">
        <img src={replyTo.avatarSrc ?? avatarDataUrl(replyTo.author)} alt=" " aria-hidden="true" class="replyAvatar_2i8Bfm" />
        <span class="username_2i8Bfm" style={replyTo.authorColor ? `color: ${replyTo.authorColor}` : undefined}>@{replyTo.author}</span>
        <button type="button" class="repliedTextPreview_2i8Bfm clickable_2i8Bfm" onclick={replyTo.onClick} style="background: none; border: 0; color: inherit; cursor: {replyTo.onClick ? 'pointer' : 'default'}; font: inherit; padding: 0; text-align: start;">
          <span class="repliedTextContent_2i8Bfm">
            {#if replyTo.preview}<Markdown content={replyTo.preview} wrap={false} formatInline noStyleAndInteraction {...markdown} />{/if}
          </span>
        </button>
      </div>
    {/if}
    <div class="contents_2i8Bfm">
      {#if showHeader}
        <img
          src={resolvedAvatar}
          alt=" "
          aria-hidden="true"
          class={cx("avatar_2i8Bfm", onauthorclick && "clickable_2i8Bfm")}
          onclick={() => onauthorclick?.(author)}
        />
        <h3 class="header_2i8Bfm">
          <span class="headerText_2i8Bfm">
            <span
              class={cx("username_2i8Bfm", onauthorclick && "clickable_2i8Bfm")}
              role={onauthorclick ? "button" : undefined}
              tabindex={onauthorclick ? 0 : undefined}
              style={authorColor ? `color: ${authorColor};` : undefined}
              onclick={() => onauthorclick?.(author)}
            >
              {author}
            </span>
            {@render badges?.()}
          </span>
          {#if timestamp}
            <span class="timestamp_2i8Bfm timestampInline_2i8Bfm">
              <time datetime={isoTimestamp}>
                <i class="separator_2i8Bfm" aria-hidden="true"> — </i>{timestamp}
              </time>
            </span>
          {/if}
        </h3>
      {:else if resolvedCompactTs}
        <span class="timestamp_2i8Bfm alt_2i8Bfm timestampVisibleOnHover_2i8Bfm" data-slot="timestamp-alt">
          <time datetime={isoTimestamp}>
            <i class="separator_2i8Bfm" aria-hidden="true">[</i>{resolvedCompactTs}<i class="separator_2i8Bfm" aria-hidden="true">]</i>
          </time>
        </span>
      {/if}

      {#if content != null || children || edited || !(components && isComponentsV2([...components]))}
      <div class={cx("markup_ku1OHH", "messageContent_2i8Bfm", messageState === "sending" && "isSending_2i8Bfm", messageState === "failed" && "isFailed_2i8Bfm")}>
        {#if children}{@render children()}{:else if content != null}<Markdown {content} wrap={false} {...markdown} />{/if}
        {#if edited}
          <span class="timestamp_2i8Bfm timestampInline_2i8Bfm">
            <time><span class="edited_2i8Bfm">(edited)</span></time>
          </span>
        {/if}
      </div>
      {/if}
    </div>

    {#if embeds?.length || components?.length || accessory || reactions.length > 0 || showAddReaction}
      <div class="container_YUQhib">
        {#each embeds ?? [] as e, i (i)}<Embed embed={e} {markdown} />{/each}
        {#if components}<MessageComponents {components} {markdown} />{/if}
        {@render accessory?.()}
        {#if reactions.length > 0 || showAddReaction}
          <div class="reactions_UNkajC" role="group" aria-label="Reactions">
            {#each reactions as r (r.id)}
              {@const minWidth = Math.max(1, Math.ceil(Math.log10(Math.max(1, r.count) + 1))) * 12}
              <div
                role="button"
                tabindex="0"
                aria-pressed={r.active ? "true" : "false"}
                class={cx("reaction_UNkajC reactionInner_UNkajC", r.active && "reactionMe_UNkajC")}
                onclick={() => onreactionclick?.(r)}
                onkeydown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onreactionclick?.(r);
                  }
                }}
              >
                {#if failedEmojis[r.id]}
                  <span class="emoji-text">{r.emoji}</span>
                {:else}
                  <img
                    class="emoji"
                    src={twemojiUrl(r.emoji)}
                    alt={r.emoji}
                    draggable="false"
                    onerror={() => { failedEmojis = { ...failedEmojis, [r.id]: true }; }}
                  />
                {/if}
                <div class="reactionCount_UNkajC" style="min-width: {minWidth}px;">{r.count}</div>
              </div>
            {/each}
            {#if showAddReaction}
              <div
                role="button"
                tabindex="0"
                aria-label="Add Reaction"
                class="reactionBtn_UNkajC"
                onclick={() => onaddreaction?.()}
                onkeydown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onaddreaction?.();
                  }
                }}
              >
                <ReactionPlusIcon size="sm" class="icon_UNkajC" />
              </div>
            {/if}
          </div>
        {/if}
      </div>
    {/if}
    {#if actions && actions.length > 0}
      <div class="cv-message-actions" role="toolbar" aria-label="Message actions">
        {#each actions as a (a.id)}
          {@const ActionIcon = a.icon}
          <Tooltip text={a.label} position="top">
            <button type="button" class="cv-message-action" data-variant={a.variant ?? "default"} aria-label={a.label} onclick={a.onClick}>
              <ActionIcon size="sm" color="currentColor" />
            </button>
          </Tooltip>
        {/each}
      </div>
    {/if}
  </div>
</div>
