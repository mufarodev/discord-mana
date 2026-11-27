import { AppTag, Embed, MessageComponents, MessageItem, MessageList, type ApiComponent, type ApiEmbed } from "@mana/blocks";
import { DEMO_MARKDOWN } from "./ShellBlockStories";
import type { PlaygroundGroup } from "./stories";
import { fakeImage, fakeMedia } from "./embedData";

const img = fakeImage;
const M = fakeMedia;

const EMBEDS: Record<string, ApiEmbed> = {
  rich: {
    type: "rich", color: 0x5865f2, url: "https://discord.com", title: "Mana v1.0 released",
    author: { name: "Mana Bot", icon_url: img(64, 64, 220, "M") },
    description: "The **design system** is out. See the [changelog](https://discord.com) or ask in <#101>.\n- Tokens\n- Components\n- Blocks",
    fields: [
      { name: "Tokens", value: "1,204", inline: true }, { name: "Components", value: "98", inline: true }, { name: "Icons", value: "667", inline: true },
      { name: "Notes", value: "Hover a component to see its source.\n`inline code` works too." },
    ],
    thumbnail: M(160, 160, 280, "T"), image: M(640, 320, 200, "Hero"),
    footer: { text: "Mana CI", icon_url: img(32, 32, 40, "C") }, timestamp: new Date().toISOString(),
  },
  minimal: { type: "rich", color: 0xed4245, title: "Build failed", description: "`pnpm test` exited with code 1" },
  noColor: { type: "rich", title: "No accent colour", description: "Embeds without a colour use the default border." },
  image: { type: "image", url: "https://example.com/pic.png", image: M(480, 270, 120, "Image embed") },
  link: {
    type: "article", url: "https://example.com", provider: { name: "Example" }, title: "A link preview", description: "Link previews render with a provider, title link, description and a small thumbnail.",
    thumbnail: M(120, 120, 20, "T"), color: 0x2b2d31,
  },
  video: {
    type: "video", url: "https://youtube.com/watch?v=x", provider: { name: "YouTube" }, title: "Discord design systems, explained", color: 0xff0000,
    author: { name: "Design Channel", url: "https://youtube.com/@x" }, thumbnail: M(480, 270, 350, "▶"), video: { url: "https://youtube.com/embed/x", width: 480, height: 270 },
  },
  gallery: { type: "rich", color: 0x57f287, title: "Screenshots", images: [M(600, 400, 10, "1"), M(500, 500, 100, "2"), M(400, 600, 200, "3"), M(640, 360, 300, "4")] },
};

function EmbedShowcase() {
  return (
    <div style={{ background: "var(--background-base-lower)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", maxWidth: 780, paddingBlock: 8, width: "100%" }}>
      <MessageList>
        {Object.entries(EMBEDS).map(([k, e]) => (
          <MessageItem key={k} author="Mana Bot" timestamp="10:21 AM" markdown={DEMO_MARKDOWN} badges={<AppTag />} embeds={[e]} />
        ))}
      </MessageList>
    </div>
  );
}

const TXT = (content: string): ApiComponent => ({ type: 10, content });
const BTN = (label: string, style: number, extra: object = {}): ApiComponent => ({ type: 2, style, label, custom_id: label, ...extra } as ApiComponent);
const V2: Record<string, ApiComponent[]> = {
  container: [
    {
      type: 17, accent_color: 0x5865f2,
      components: [
        { type: 9, components: [TXT("## Weekly digest"), TXT("Your server had **128** new messages and <@2> joined. [Read more](https://discord.com)")], accessory: { type: 11, media: M(120, 120, 250, "W"), description: "Server icon" } },
        { type: 14, divider: true, spacing: 1 },
        TXT("-# Updated just now"),
        { type: 12, items: [{ media: M(600, 300, 140, "A"), description: "First" }, { media: M(400, 400, 20, "B") }] },
        { type: 14, divider: true, spacing: 2 },
        { type: 1, components: [BTN("Open", 1), BTN("Dismiss", 2), BTN("Docs", 5, { url: "https://discord.com" })] },
      ],
    },
  ],
  noAccent: [
    {
      type: 17,
      components: [
        TXT("### No accent colour"),
        TXT("A container without `accent_color` has no left bar, just the surface and border."),
        { type: 14, divider: true, spacing: 1 },
        { type: 9, components: [TXT("**Status:** all systems operational"), TXT("-# Checked a minute ago")], accessory: BTN("Refresh", 2) },
      ],
    },
  ],
  sectionButton: [
    {
      type: 17, accent_color: 0x57f287,
      components: [
        { type: 9, components: [TXT("### Deploy to production"), TXT("Version `1.4.0` is ready. This will update **3** services.")], accessory: BTN("Deploy", 3) },
        { type: 9, components: [TXT("### Roll back"), TXT("Revert to `1.3.2`.")], accessory: BTN("Roll back", 4) },
      ],
    },
  ],
  loose: [
    TXT("Components V2 messages don't need an embed or container. Text can sit on its own:"),
    TXT("# Heading\n**bold** *italic* ||spoiler|| <#101> <@1>"),
    { type: 14, divider: true, spacing: 1 },
    { type: 12, items: [{ media: M(500, 500, 60, "1") }, { media: M(500, 300, 160, "2") }, { media: M(300, 500, 260, "3") }] },
    { type: 13, file: { url: "https://example.com/report.pdf" }, name: "q4-report.pdf", size: 482113 },
  ],
  buttons: [
    { type: 1, components: [BTN("Primary", 1), BTN("Secondary", 2), BTN("Success", 3), BTN("Danger", 4), BTN("Link", 5, { url: "https://discord.com" }), BTN("Disabled", 1, { disabled: true }), { type: 2, style: 2, emoji: { name: "🎉" }, label: "Party" }] },
    { type: 1, components: [{ type: 3, placeholder: "Pick a role", options: [{ label: "Designer", value: "d" }, { label: "Engineer", value: "e" }, { label: "PM", value: "p" }] }] },
  ],
  gallery: [{ type: 12, items: [1, 2, 3, 4, 5, 6, 7].map((i) => ({ media: M(i % 2 ? 640 : 480, i % 3 ? 360 : 480, i * 45, String(i)) })) }],
};

function V2Showcase({ which }: { which: string }) {
  const entries = which === "all" ? Object.entries(V2) : [[which, V2[which]] as const];
  return (
    <div style={{ background: "var(--background-base-lower)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", maxWidth: 780, paddingBlock: 8, width: "100%" }}>
      <MessageList>
        {entries.map(([k, c]) => (
          <MessageItem key={k} author="Mana Bot" timestamp="10:21 AM" markdown={DEMO_MARKDOWN} badges={<AppTag />} components={c} />
        ))}
      </MessageList>
    </div>
  );
}

export const EMBEDS_GROUP: PlaygroundGroup = {
  title: "Embeds & Components",
  stories: [
    { id: "blocks-embeds", name: "Embeds", docs: "Rendered by a port of the client's embed renderer over the Discord API embed shape.", component: () => <EmbedShowcase /> },
    {
      id: "blocks-components-v2", name: "Components V2",
      docs: "Container, Section, TextDisplay, Thumbnail, MediaGallery, File, Separator and ActionRow, ported from the client's component renderer.",
      component: (p) => <V2Showcase which={p.which ?? "all"} />,
      controls: { which: { label: "Example", type: "select", defaultValue: "all", options: [{ label: "All", value: "all" }, ...Object.keys(V2).map((k) => ({ label: k, value: k }))] } },
    },
    { id: "blocks-embed-single", name: "Embed (single)", component: () => <Embed embed={EMBEDS.rich} markdown={DEMO_MARKDOWN} /> },
    { id: "blocks-v2-single", name: "Components V2 (single)", component: () => <MessageComponents components={V2.container} markdown={DEMO_MARKDOWN} /> },
  ],
};
