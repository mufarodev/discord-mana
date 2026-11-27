import React, { useState } from "react";
import { SparklesIcon, Stack, Text, TextArea } from "@mana/react";
import { AppTag, Markdown, MessageDivider, MessageItem, MessageList, ServerTag, SyntaxFlags } from "@mana/blocks";
import { DEMO_MARKDOWN } from "./ShellBlockStories";
import { CI_EMBED, IMAGE_EMBED, LINK_EMBED } from "./embedData";
import type { PlaygroundGroup } from "./stories";

const SAMPLE = `# Heading 1
## Heading 2
### Heading 3
-# subtext, for small print

**bold**, *italic*, __underline__, ~~strikethrough~~, \`inline code\`, ***bold italic***
||spoiler: click to reveal||, <@1> <@&10> <#100> @everyone, :wave: 🎉 <:wave:1234567890>
Time: <t:1700000000:F> (<t:1700000000:R>)

> block quote
> over two lines

- bullet one
- bullet two
  - nested bullet
1. first
2. second

[masked link](https://discord.com) https://developer.mozilla.org

\`\`\`ts
const greet = (name: string) => \`hello \${name}\`;
console.log(greet("Discord"));
\`\`\`

\`\`\`ansi
\u001b[31mred\u001b[0m \u001b[32mgreen\u001b[0m \u001b[34mblue\u001b[0m \u001b[1;33mbold yellow\u001b[0m
\`\`\`

>>> a multiline quote runs to the end of the message,
so everything after \`>>>\` is inside it
`;

function MarkdownEditorStory() {
  const [src, setSrc] = useState(SAMPLE);
  return (
    <div style={{ display: "grid", gap: 16, gridTemplateColumns: "minmax(280px, 1fr) minmax(320px, 1.3fr)", width: "100%" }}>
      <Stack gap={8}>
        <Text variant="body-sm/semibold" color="text-strong">Source</Text>
        <TextArea label="Markdown" hideLabel value={src} onChange={setSrc} rows={24} />
      </Stack>
      <Stack gap={8}>
        <Text variant="body-sm/semibold" color="text-strong">Rendered by Discord's parser (discord_markdown_wasm)</Text>
        <div style={{ background: "var(--background-base-lower)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "12px 16px" }}>
          <Markdown content={src} {...DEMO_MARKDOWN} />
        </div>
      </Stack>
    </div>
  );
}

function MessageVariantsStory() {
  const [reactions, setReactions] = useState([
    { id: "1", emoji: "🔥", count: 4, active: true },
    { id: "2", emoji: "✨", count: 2, active: false },
    { id: "3", emoji: "🎉", count: 12, active: false },
  ]);
  const toggle = (id: string) =>
    setReactions((prev) =>
      prev.map((r) => (r.id === id ? { ...r, active: !r.active, count: r.active ? r.count - 1 : r.count + 1 } : r)),
    );
  return (
    <div style={{ background: "var(--background-base-lower)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", maxWidth: 760, width: "100%" }}>
      <MessageList>
        <MessageDivider label="January 14, 2026" />
        <MessageItem author="Nadia" authorColor="#72d687" timestamp="10:12 AM" markdown={DEMO_MARKDOWN}
          content={"Shipped the **new tokens** :tada: see <#101>.\nThe `--space-*` scale is now density-aware."} />
        <MessageItem author="Nadia" grouped compactTimestamp="10:12 AM" markdown={DEMO_MARKDOWN} content="A second line from the same author renders without a header." />
        <MessageItem author="Mufaro" authorColor="#c58af9" timestamp="10:14 AM" markdown={DEMO_MARKDOWN}
          badges={<ServerTag icon={<SparklesIcon size="xxs" color="currentColor" style={{ color: "#f0b232" }} />} label="MANA" />}
          replyTo={{ author: "Nadia", authorColor: "#72d687", preview: "Shipped the **new tokens** :tada: see <#101>." }}
          reactions={reactions.map((r) => ({ ...r, onClick: () => toggle(r.id) }))}
          onAddReaction={() => setReactions((prev) => prev.some((r) => r.id === "4") ? prev : [...prev, { id: "4", emoji: "❤️", count: 1, active: true }])}
          content={"<@2> nice! ||the spacing finally feels right||"} />
        <MessageDivider unread />
        <MessageItem author="Alex" authorColor="#f0b232" timestamp="10:20 AM" mentioned edited markdown={DEMO_MARKDOWN}
          content={"hey <@1>, can you look at this?\n```js\nfunction add(a, b) {\n  return a + b;\n}\n```"} />
        <MessageItem author="Mana CI" timestamp="10:21 AM" markdown={DEMO_MARKDOWN}
          badges={<AppTag verified />} embeds={[CI_EMBED]} />
        <MessageItem author="Mana Docs" timestamp="10:22 AM" markdown={DEMO_MARKDOWN}
          content="Token reference: https://example.com/design-tokens" embeds={[LINK_EMBED]} />
        <MessageItem author="Nadia" authorColor="#72d687" timestamp="10:23 AM" markdown={DEMO_MARKDOWN}
          content="here's the layout I mean" embeds={[IMAGE_EMBED]} />
        <MessageItem author="Sam" timestamp="10:24 AM" markdown={DEMO_MARKDOWN} content="🎉🎉🎉" />
      </MessageList>
    </div>
  );
}

function SyntaxFlagsStory({ flags }: { flags: string[] }) {
  const mask = flags.reduce((m, f) => m | (SyntaxFlags as Record<string, number>)[f], 0);
  return (
    <Stack gap={12} style={{ maxWidth: 720 }}>
      <Text variant="body-sm/normal" color="text-muted">The client passes a bitmask of enabled syntax to <code>parse()</code>: toggle features to see what Discord's parser recognises. Mask: {mask}</Text>
      <div style={{ background: "var(--background-base-lower)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "12px 16px" }}>
        <MarkdownWithMask mask={mask} />
      </div>
    </Stack>
  );
}
import { useParsedMarkdown, AstView, SpoilerScope, MarkdownCtx } from "@mana/blocks";
function MarkdownWithMask({ mask }: { mask: number }) {
  const parsed = useParsedMarkdown(SAMPLE, mask);
  if (!parsed || "error" in parsed) return <Text variant="body-sm/normal" color="text-muted">{parsed ? String(parsed.error) : "Loading parser…"}</Text>;
  return <div className="markup_ku1OHH"><MarkdownCtx.Provider value={DEMO_MARKDOWN}><SpoilerScope><AstView nodes={parsed.ast} /></SpoilerScope></MarkdownCtx.Provider></div>;
}

const FLAG_OPTIONS = ["BOLD", "ASTERISK_ITALIC", "UNDERSCORE_ITALIC", "UNDERLINE", "STRIKETHROUGH", "SPOILER", "HEADING", "LIST", "QUOTE", "MULTILINE_QUOTE", "SUBTEXT", "CODE", "CODE_BLOCK", "MASKED_LINK", "DETECTED_LINK", "USER_MENTION", "CHANNEL_MENTION", "ROLE_MENTION", "TIMESTAMP", "UNICODE_EMOJI", "COLON_EMOJI", "CUSTOM_EMOJI"];

export const MESSAGES_GROUP: PlaygroundGroup = {
  title: "Messages & Markdown",
  stories: [
    { id: "blocks-markdown", name: "Markdown", docs: "Message bodies are parsed by Discord's own parser (the `discord_markdown_wasm` binary from the client) and rendered with the client's renderers + CSS.", component: () => <MarkdownEditorStory /> },
    { id: "blocks-message", name: "Message", component: () => <MessageVariantsStory /> },
    {
      id: "blocks-markdown-syntax", name: "Syntax flags",
      component: (p) => <SyntaxFlagsStory flags={FLAG_OPTIONS.filter((f) => p[f])} />,
      controls: Object.fromEntries(FLAG_OPTIONS.map((f) => [f, { label: f, type: "boolean" as const, defaultValue: true }])),
    },
  ],
};
