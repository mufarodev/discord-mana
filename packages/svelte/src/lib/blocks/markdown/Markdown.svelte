<script module lang="ts">
  import {
    INLINE_FORMAT_SYNTAX,
    MESSAGE_SYNTAX,
    initMarkdownWasm,
    isJumboable,
    isMarkdownWasmReady,
    parseMarkdown,
    type MdNode,
  } from "@mana/core";

  /** Discord's markdown parser, compiled to WebAssembly. Loaded once, on first use. */
  export const DEFAULT_MARKDOWN_WASM_URL = "https://canary.discord.com/assets/e933c74869ad2e0d.wasm";

  let initPromise: Promise<void> | null = null;
  const listeners = new Set<() => void>();

  export function initMarkdown(source?: BufferSource | Response | URL | string): Promise<void> {
    if (isMarkdownWasmReady()) return Promise.resolve();
    initPromise ??= initMarkdownWasm(source ?? DEFAULT_MARKDOWN_WASM_URL).then(
      () => listeners.forEach((l) => l()),
      (e) => {
        initPromise = null;
        throw e;
      },
    );
    return initPromise;
  }

  export function parseMessage(content: string, syntax: number): MdNode[] | null {
    try {
      return parseMarkdown(content, syntax) as MdNode[];
    } catch {
      return null;
    }
  }

  export function onMarkdownReady(cb: () => void): () => void {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }
</script>

<script lang="ts">
  /** Port of the React `Markdown` component: parses with Discord's wasm parser and renders the AST. */
  import type { Snippet } from "svelte";
  import MdNodes from "./MdNodes.svelte";
  import { setMarkdownScope, type MarkdownContextValue } from "./context.js";

  interface Props extends MarkdownContextValue {
    content: string;
    class?: string | undefined;
    wrap?: boolean | undefined;
    allowJumboEmoji?: boolean | undefined;
    syntax?: number | undefined;
    fallback?: Snippet | undefined;
  }

  let {
    content,
    class: className,
    wrap = true,
    allowJumboEmoji = true,
    syntax,
    fallback,
    users,
    roles,
    channels,
    emojis,
    formatInline,
    noStyleAndInteraction,
    onMention,
    onLink,
  }: Props = $props();

  let ready = $state(isMarkdownWasmReady());
  $effect(() => {
    if (ready) return;
    const off = onMarkdownReady(() => (ready = true));
    initMarkdown().catch(() => {});
    return off;
  });

  const ast = $derived(ready ? parseMessage(content, syntax ?? (formatInline ? INLINE_FORMAT_SYNTAX : MESSAGE_SYNTAX)) : null);
  const jumbo = $derived(allowJumboEmoji && ast != null && isJumboable(ast));
  let revealed = $state<Set<number>>(new Set());

  setMarkdownScope({
    get ctx() {
      return { users, roles, channels, emojis, formatInline, noStyleAndInteraction, onMention, onLink };
    },
    get jumbo() {
      return jumbo;
    },
    get revealed() {
      return revealed;
    },
    reveal(id: number) {
      revealed = new Set(revealed).add(id);
    },
  });
</script>

{#snippet body()}
  {#if ast != null}
    <MdNodes nodes={ast} />
  {:else if fallback}
    {@render fallback()}
  {:else}
    <span>{content}</span>
  {/if}
{/snippet}

{#if wrap}
  <div class={["markup_ku1OHH", className].filter(Boolean).join(" ")}>{@render body()}</div>
{:else}
  {@render body()}
{/if}
