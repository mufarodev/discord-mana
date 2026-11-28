<script lang="ts">
  /** Recursive renderer for the markdown AST (port of the React `AstView` + `renderers`). */
  import { formatTimestamp, normalizeLink, type MdNode } from "@mana/core";
  import { ForumIcon, LockIcon, TextIcon } from "../../icons/generated.js";
  import Tooltip from "../../overlays/Tooltip.svelte";
  import CodeBlock from "./CodeBlock.svelte";
  import { getMarkdownScope } from "./context.js";
  import MdNodes from "./MdNodes.svelte";
  import MentionPill from "./MentionPill.svelte";
  import Spoiler from "./Spoiler.svelte";

  let { nodes }: { nodes: MdNode[] } = $props();

  const scope = getMarkdownScope();
  const ctx = $derived(scope?.ctx ?? {});
  const jumbo = $derived(scope?.jumbo ?? false);
  const str = (v: bigint | string | number) => String(v);

  const twemojiUrl = (s: string) => {
    const raw = s.includes("‍") ? s : s.replaceAll("️", "");
    return `https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/${[...raw].map((c) => c.codePointAt(0)!.toString(16)).join("-")}.svg`;
  };
</script>

{#snippet emoji(src: string, alt: string, name: string)}
  <span class="emojiContainer_lTEMT6 {jumbo ? 'emojiJumbo_lTEMT6' : ''}" title={name}><img class="emoji {jumbo ? 'jumboable' : ''}" {src} {alt} draggable="false" /></span>
{/snippet}

{#each nodes as node, index (index)}
  {#if node.type === "text"}{node.value}
  {:else if node.type === "paragraph"}
    {@const last = index === nodes.length - 1}
    {#if ctx.formatInline}<MdNodes nodes={node.value} />{#if !last}{" "}{/if}{:else}<span><MdNodes nodes={node.value} />{#if !last}<br />{/if}</span>{/if}
  {:else if node.type === "empty"}{ctx.formatInline ? " " : "\n"}
  {:else if node.type === "emoji"}
    {#if node.value.type === "unicode"}
      {@render emoji(twemojiUrl(node.value.value), node.value.value, node.value.value)}
    {:else}
      {@const id = str(node.value.value.id)}
      {@const name = `:${ctx.emojis?.[id] ?? node.value.value.name}:`}
      {@render emoji(`https://cdn.discordapp.com/emojis/${id}.${node.value.value.animated ? "gif" : "webp"}?size=48&quality=lossless`, name, name)}
    {/if}
  {:else if node.type === "link"}
    {@const url = node.value.url}
    {@const norm = normalizeLink(url)}
    {@const masked = node.value.text != null && node.value.text.length > 0}
    {@const tooltip = masked ? (node.value.title ? `${node.value.title}\n\n(${url})` : url) : (node.value.title ?? url)}
    {#if ctx.noStyleAndInteraction}
      <span title={tooltip}>{#if node.value.text}<MdNodes nodes={node.value.text} />{:else}{url}{/if}</span>
    {:else}
      <a href={norm?.target ?? url} title={tooltip} target="_blank" rel="noreferrer noopener" onclick={(e) => ctx.onLink?.(norm?.target ?? url, e)}><span>{#if masked && node.value.text}<MdNodes nodes={node.value.text} />{:else}{norm?.displayTarget ?? url}{/if}</span></a>
    {/if}
  {:else if node.type === "list"}
    {@const cls = ctx.formatInline ? "inlineFormat_ku1OHH" : undefined}
    {#if node.value.type === "ordered"}
      {@const start = node.value.start ?? 1}
      {@const total = (start + node.value.items.length - 1).toString().length}
      <ol {start} class={cls} style="--totalCharacters: {total}; --olCounterStart: {start - 1};">{#each node.value.items as it, i (i)}<li><MdNodes nodes={it.content} /></li>{/each}</ol>
    {:else}
      <ul class={cls}>{#each node.value.items as it, i (i)}<li><MdNodes nodes={it.content} /></li>{/each}</ul>
    {/if}
  {:else if node.type === "code"}<code class="inline">{node.value}</code>
  {:else if node.type === "code_block"}
    {#if ctx.formatInline}<code class="inline">{node.value.content.replace(/^\n+|\n+$/g, "").replaceAll("\n", " ")}</code>{:else}<CodeBlock code={node.value.content} lang={node.value.language} />{/if}
  {:else if node.type === "quote"}
    <div class="blockquoteContainer_ku1OHH"><div class="blockquoteDivider_ku1OHH"></div><blockquote><MdNodes nodes={node.value} /></blockquote></div>
  {:else if node.type === "bold"}<strong><MdNodes nodes={node.value} /></strong>
  {:else if node.type === "italic"}<em><MdNodes nodes={node.value} /></em>
  {:else if node.type === "underline"}<u><MdNodes nodes={node.value} /></u>
  {:else if node.type === "strikethrough"}<s><MdNodes nodes={node.value} /></s>
  {:else if node.type === "heading"}
    <svelte:element this={`h${node.value.level}`} class={ctx.formatInline ? "inlineFormat_ku1OHH" : undefined}><MdNodes nodes={node.value.content} /></svelte:element>
  {:else if node.type === "subtext"}
    <small class={ctx.formatInline ? "inlineFormat_ku1OHH" : undefined}><MdNodes nodes={node.value.content} /></small>
  {:else if node.type === "spoiler"}
    <Spoiler id={node.value.id}>{#snippet children()}<MdNodes nodes={node.value.content} />{/snippet}</Spoiler>
  {:else if node.type === "timestamp"}
    {@const t = formatTimestamp(node.value.value, node.value.style)}
    {#if t != null}
      {#if ctx.noStyleAndInteraction}<span class="timestamp_ku1OHH">{t.formatted}</span>
      {:else}<Tooltip text={t.full} position="top"><span class="timestamp_ku1OHH">{t.formatted}</span></Tooltip>{/if}
    {/if}
  {:else if node.type === "mention"}
    {@const m = node.value}
    {#if m.type === "user"}
      {@const id = str(m.value)}
      <MentionPill onclick={() => ctx.onMention?.("user", id)}>{#snippet children()}@{ctx.users?.[id]?.name ?? "unknown-user"}{/snippet}</MentionPill>
    {:else if m.type === "role"}
      {@const id = str(m.value)}
      {@const r = ctx.roles?.[id]}
      <MentionPill color={r?.color} onclick={() => ctx.onMention?.("role", id)}>{#snippet children()}@{r?.name ?? "unknown-role"}{/snippet}</MentionPill>
    {:else if m.type === "channel"}
      {@const id = str(m.value)}
      {@const ch = ctx.channels?.[id]}
      {@const Icon = ch?.locked ? LockIcon : ch?.kind === "forum" ? ForumIcon : TextIcon}
      <MentionPill class="channelMention" role="link" onclick={() => ctx.onMention?.("channel", id)}>
        {#snippet children()}<Icon size="custom" width={16} height={16} color="currentColor" style="margin-inline-end: 2px; vertical-align: -0.2em;" />{#if ch}{ch.locked ? "No Access" : ch.name}{:else}<em>unknown-channel</em>{/if}{/snippet}
      </MentionPill>
    {:else if m.type === "everyone" || m.type === "here"}
      {@const kind = m.type}
      <MentionPill onclick={() => ctx.onMention?.(kind)}>{#snippet children()}@{kind}{/snippet}</MentionPill>
    {:else if m.type === "command"}
      <MentionPill>{#snippet children()}{m.value.name.startsWith("/") ? m.value.name : `/${m.value.name}`}{/snippet}</MentionPill>
    {:else if m.type === "game"}
      <MentionPill>{#snippet children()}@game{/snippet}</MentionPill>
    {:else if m.type === "static"}
      <MentionPill class="channelMention">{#snippet children()}{m.value.type.replace("_", " ")}{/snippet}</MentionPill>
    {/if}
  {/if}
{/each}
