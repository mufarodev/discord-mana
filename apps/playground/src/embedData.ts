import type { ApiEmbed } from "@mana/blocks";

export const fakeImage = (w: number, h: number, hue: number, label = "") =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 70% 55%)"/><stop offset="1" stop-color="hsl(${(hue + 60) % 360} 65% 30%)"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${w * 0.7}" cy="${h * 0.35}" r="${Math.min(w, h) * 0.18}" fill="rgb(255 255 255 / .35)"/><path d="M0 ${h} L${w * 0.35} ${h * 0.55} L${w * 0.6} ${h * 0.8} L${w * 0.8} ${h * 0.6} L${w} ${h * 0.85} V${h} Z" fill="rgb(0 0 0 / .25)"/>${label ? `<text x="${w / 2}" y="${h / 2}" font-family="sans-serif" font-size="${Math.min(w, h) / 6}" font-weight="700" fill="#fff" text-anchor="middle">${label}</text>` : ""}</svg>`)}`;
export const fakeMedia = (w: number, h: number, hue: number, label?: string) => ({ url: fakeImage(w, h, hue, label), width: w, height: h, content_type: "image/svg+xml" });

export const todayAt = (h: number, m: number) => { const d = new Date(); d.setHours(h, m, 0, 0); return d.toISOString(); };

export const CI_EMBED: ApiEmbed = {
  type: "rich", color: 0x57f287, url: "https://example.com/builds/1204",
  author: { name: "Mana CI", icon_url: fakeImage(64, 64, 150, "CI") },
  title: "Build #1204 passed",
  description: "**main** · `a3f9c21` · Markdown now renders with Discord's parser.\n- AST renderers\n- real message CSS",
  fields: [
    { name: "Tests", value: "47 passed", inline: true },
    { name: "Duration", value: "1m 12s", inline: true },
    { name: "Coverage", value: "92%", inline: true },
  ],
  thumbnail: fakeMedia(120, 120, 150, "✓"),
  footer: { text: "Mana CI", icon_url: fakeImage(32, 32, 150, "C") },
  timestamp: todayAt(10, 21),
};

export const LINK_EMBED: ApiEmbed = {
  type: "article", url: "https://example.com/design-tokens", provider: { name: "Mana Docs" },
  title: "Design tokens · Mana", description: "Colour, spacing and typography tokens, extracted from the client and verified against the official package.",
  thumbnail: fakeMedia(240, 240, 250, "Docs"), color: 0x5865f2,
};

export const IMAGE_EMBED: ApiEmbed = { type: "image", url: "https://example.com/shot.png", image: fakeMedia(520, 300, 200, "screenshot.png") };

export const ANNOUNCEMENT_EMBED: ApiEmbed = {
  type: "rich", color: 0x5865f2, title: "@mana/blocks 1.0",
  description: "AppShell, GuildRail, ChannelSidebar, UserDock, HeaderBar, MessageList, MessageComposer, MemberList and SettingsModal.",
  footer: { text: "Mana" }, timestamp: todayAt(0, 10),
};
