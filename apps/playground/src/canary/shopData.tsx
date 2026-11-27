import type { CSSProperties } from "react";

export type Product = {
  skuId: string;
  name: string;
  type: "Avatar Decoration" | "Profile Effect" | "Nameplate" | "Bundle";
  orbs?: number;
  usd?: number;
  was?: number;
  badge?: string;
  orbsExclusive?: boolean;
  discountPercent?: number;
  purchased?: boolean;
  hue: number;
  description: string;
};

export const PRODUCTS: Product[] = [
  { skuId: "100", name: "Sakura Petals", type: "Avatar Decoration", orbs: 1200, hue: 330, badge: "New", description: "Cherry blossoms drift around your avatar." },
  { skuId: "101", name: "Neon Halo", type: "Avatar Decoration", orbs: 900, hue: 190, description: "A glowing ring for the main character." },
  { skuId: "102", name: "Shooting Stars", type: "Profile Effect", orbs: 2400, hue: 260, badge: "Popular", description: "Stars streak across your profile card." },
  { skuId: "103", name: "Cosmic Dust", type: "Nameplate", usd: 4.99, hue: 285, description: "A starfield nameplate for your member list." },
  { skuId: "104", name: "Ember Crown", type: "Avatar Decoration", orbs: 1500, was: 1900, hue: 18, badge: "-20%", description: "A crown of floating embers." },
  { skuId: "105", name: "Deep Sea", type: "Nameplate", orbs: 700, hue: 205, description: "Slow bioluminescent waves." },
  { skuId: "106", name: "Glitch Bundle", type: "Bundle", usd: 12.99, was: 16.99, hue: 145, badge: "Bundle", description: "Decoration, effect and nameplate in one." },
  { skuId: "107", name: "Moonlit Fox", type: "Avatar Decoration", orbs: 1100, hue: 230, description: "A fox curls around your avatar." },
  { skuId: "108", name: "Aurora", type: "Profile Effect", orbs: 3000, hue: 160, description: "Northern lights ripple behind your name." },
  { skuId: "109", name: "Pixel Hearts", type: "Avatar Decoration", orbs: 800, hue: 350, description: "8-bit hearts pop around you." },
  { skuId: "110", name: "Golden Hour", type: "Nameplate", usd: 3.99, hue: 40, description: "Warm sunset gradient." },
  { skuId: "111", name: "Storm Cloud", type: "Profile Effect", orbs: 2100, hue: 215, description: "Lightning flickers over your profile." },
];

export const LAYOUT_PRODUCTS: Product[] = [
  { skuId: "1458472704192811088", name: "Cat Nap", type: "Avatar Decoration", usd: 4.99, orbs: 1500, hue: 325, description: "A cozy cat curls up on a soft lavender pillow around your avatar." },
  { skuId: "1458479739110166560", name: "Dream Waves", type: "Profile Effect", usd: 5.99, orbs: 2200, hue: 255, purchased: true, description: "Starlit clouds and gentle dreams drift across your profile." },
  { skuId: "1458472704524156959", name: "Starlight Slumber", type: "Nameplate", usd: 4.99, orbs: 1200, hue: 235, description: "Twinkling constellations glow softly across your nameplate." },
  { skuId: "1458472704079434020", name: "Cloudy Sheep", type: "Avatar Decoration", usd: 4.99, orbs: 1500, hue: 245, description: "Fluffy pastel sheep leap over starry clouds." },
  { skuId: "1458472704167379109", name: "Slumber Party Bundle", type: "Bundle", usd: 11.99, orbs: 4200, discountPercent: 15, hue: 265, description: "Complete Slumber Party decoration, effect, and nameplate set." },
  { skuId: "1458472704251396148", name: "Midnight Plush", type: "Avatar Decoration", usd: 4.99, orbs: 1600, hue: 295, description: "Plushie stars and crescent moons frame your avatar." },
  { skuId: "1458472704222171347", name: "Moonbeam Halo", type: "Avatar Decoration", usd: 4.99, orbs: 1400, hue: 210, description: "Soft silver moonlight shimmers around your profile icon." },
  { skuId: "1458472704272498709", name: "Sleepy Stars", type: "Profile Effect", usd: 5.99, orbs: 2000, hue: 250, description: "Glowing pastel stars float gently down your profile." },
  { skuId: "1458472704306053202", name: "Pillow Fort", type: "Nameplate", usd: 3.99, orbs: 1100, hue: 275, description: "Cozy nighttime sparkles across your member list entry." },
  { skuId: "1458472704087818312", name: "Lullaby Spark", type: "Avatar Decoration", usd: 4.99, orbs: 1500, hue: 195, description: "Pastel shooting stars orbit your avatar." },
  { skuId: "1458472704096075816", name: "Cozy Constellations", type: "Nameplate", usd: 4.99, orbs: 1300, hue: 220, description: "Constellation lines glimmer behind your username." },
  { skuId: "1458472704104599666", name: "Dreamscape", type: "Profile Effect", usd: 6.99, orbs: 2400, hue: 280, description: "A serene twilight sky unfurls across your profile." },
  { skuId: "1458472704112984085", name: "Pastel Comet", type: "Avatar Decoration", usd: 4.99, orbs: 1500, hue: 315, description: "A luminous pastel comet trails sparkles around your avatar." },
  { skuId: "1458472704142217441", name: "Starry Blanket", type: "Nameplate", usd: 3.99, orbs: 1200, hue: 240, description: "Soft starlight woven into a midnight nameplate." },
  { skuId: "1458472704435945653", name: "Twilight Glow", type: "Avatar Decoration", usd: 4.99, orbs: 1400, hue: 260, description: "Warm twilight sparkles encircle your avatar." },
  { skuId: "1458472704721158372", name: "Celestial Nap", type: "Profile Effect", usd: 5.99, orbs: 2100, hue: 230, description: "Drifting moons and stardust across your profile." },
  { skuId: "1458483484598337682", name: "Dreamer Bundle", type: "Bundle", usd: 12.99, orbs: 4500, discountPercent: 15, hue: 270, description: "Matching avatar decoration, profile effect, and nameplate." },

  { skuId: "1333912750274904064", name: "3-Day Nitro Credit", type: "Avatar Decoration", orbs: 1400, orbsExclusive: true, hue: 258, description: "Redeem Orbs for 3 days of Nitro perks." },
  { skuId: "1342211853484429445", name: "3 pc Infinite Swirl Bundle", type: "Bundle", orbs: 8900, orbsExclusive: true, discountPercent: 15, hue: 268, description: "Infinite Swirl Avatar Decoration, Profile Effect, and Nameplate." },
  { skuId: "1427463138634109025", name: "Magic Mists", type: "Avatar Decoration", orbs: 3500, orbsExclusive: true, hue: 205, description: "Luminous teal and violet mists swirl around your avatar." },
  { skuId: "1427463138634109026", name: "Infinite Swirl", type: "Avatar Decoration", orbs: 3500, orbsExclusive: true, hue: 280, description: "Hypnotic cosmic swirls spin around your avatar." },
  { skuId: "1427463138634109027", name: "Pondering Portal", type: "Avatar Decoration", orbs: 3500, orbsExclusive: true, hue: 170, description: "An arcane emerald-violet portal surrounds your avatar." },
  { skuId: "1332505467980873728", name: "Infinite Swirl", type: "Profile Effect", orbs: 3500, orbsExclusive: true, hue: 272, description: "A luminous cosmic vortex across your profile." },
  { skuId: "1427463138634109028", name: "Magic Mists", type: "Profile Effect", orbs: 3500, orbsExclusive: true, hue: 290, description: "Shimmering arcane mist drifts across your profile." },
  { skuId: "1351351503339913256", name: "Infinite Swirl", type: "Nameplate", orbs: 3500, orbsExclusive: true, hue: 265, description: "Swirling ultraviolet energy lights up your nameplate." },
  { skuId: "1427463138646954035", name: "Magic Mists", type: "Nameplate", orbs: 3500, orbsExclusive: true, hue: 200, description: "Iridescent mist trails across your member list nameplate." },
  { skuId: "1427463138646954036", name: "Pondering Portal", type: "Nameplate", orbs: 3500, orbsExclusive: true, hue: 162, description: "Arcane runes shimmer across your nameplate." },

  { skuId: "1447654091047178423", name: "Frostbite Aura", type: "Avatar Decoration", usd: 4.99, orbs: 1600, hue: 195, description: "Crystalline frost gleams around your avatar." },
  { skuId: "1436367668788592782", name: "Cyber Pulse", type: "Profile Effect", usd: 5.99, orbs: 2300, hue: 310, description: "Neon waveforms ripple across your profile." },
  { skuId: "1447654090439004170", name: "Solar Flare", type: "Avatar Decoration", usd: 4.99, orbs: 1500, hue: 28, description: "Radiant solar arcs surround your icon." },
  { skuId: "1428438925021548544", name: "Nebula Drift", type: "Nameplate", usd: 4.99, orbs: 1400, hue: 275, description: "Deep-space nebula dust drifts behind your name." },
  { skuId: "1428438924564631663", name: "Sakura Wind", type: "Avatar Decoration", usd: 4.99, orbs: 1500, hue: 340, description: "Blossom petals flutter around your avatar." },
  { skuId: "1144308439720394944", name: "Crystal Crown", type: "Avatar Decoration", usd: 5.99, orbs: 1800, hue: 185, description: "Prismatic crystals hover above your avatar." },
  { skuId: "1432550258478682222", name: "Stargazer Bundle", type: "Bundle", usd: 11.99, orbs: 4100, discountPercent: 15, hue: 245, description: "Complete Stargazer collection." },
  { skuId: "1432550258126229565", name: "Prism Spark", type: "Avatar Decoration", usd: 4.99, orbs: 1500, hue: 155, description: "Refracted prism shards orbit your icon." },
  { skuId: "1428438924539334718", name: "Arcane Glyph", type: "Profile Effect", usd: 5.99, orbs: 2200, hue: 262, description: "Glowing sigils illuminate your profile." },
  { skuId: "1447654090539667609", name: "Velvet Rose", type: "Avatar Decoration", usd: 4.99, orbs: 1500, hue: 350, description: "Crimson petals frame your avatar." },
  { skuId: "1333866045236314327", name: "Lofi Glow", type: "Nameplate", usd: 3.99, orbs: 1100, hue: 22, description: "Warm sunset tones for late-night chats." },
  { skuId: "1447654090556571799", name: "Ghostly Flame", type: "Avatar Decoration", usd: 4.99, orbs: 1600, hue: 168, description: "Spectral blue-green flames flicker around your icon." },
  { skuId: "1428438924648382626", name: "Emerald Mist", type: "Nameplate", usd: 4.99, orbs: 1300, hue: 148, description: "Soft emerald fog drifts across your nameplate." },
  { skuId: "1417311919643299840", name: "Pixel Arcade", type: "Avatar Decoration", usd: 4.99, orbs: 1400, hue: 48, description: "Retro 8-bit sparkles pop around your avatar." },
  { skuId: "1432550258247995533", name: "Aurora Veil", type: "Profile Effect", usd: 6.99, orbs: 2600, hue: 175, description: "Curtains of northern light cascade down your profile." },
  { skuId: "1212569433839636530", name: "Cat Ears", type: "Avatar Decoration", usd: 4.99, orbs: 1500, hue: 332, description: "Cozy neon cat ears perched on your avatar." },
  { skuId: "1447654090661302343", name: "Sunset Horizon", type: "Nameplate", usd: 3.99, orbs: 1100, hue: 14, description: "Golden-pink dusk gradient across your nameplate." },
  { skuId: "1432550258465837086", name: "Void Ripple", type: "Avatar Decoration", usd: 5.99, orbs: 1900, hue: 278, description: "Dark violet ripples distort space around your avatar." },
  { skuId: "1447654090573217912", name: "Electric Arc", type: "Avatar Decoration", usd: 4.99, orbs: 1600, hue: 202, description: "Crackling cyan lightning arcs around your avatar." },
  { skuId: "1280621222496964630", name: "Kitsune Spirit", type: "Profile Effect", usd: 6.99, orbs: 2500, hue: 345, description: "Foxfire wisps dance across your profile." },
  { skuId: "1447654090623549471", name: "Misty Pines", type: "Nameplate", usd: 3.99, orbs: 1200, hue: 138, description: "Quiet forest silhouettes under moonlit mist." },
  { skuId: "1436367668897775757", name: "Astral Halo", type: "Avatar Decoration", usd: 4.99, orbs: 1500, hue: 222, description: "Celestial rings orbit your profile avatar." },
];

const ALL_BY_ID = new Map<string, Product>([...PRODUCTS, ...LAYOUT_PRODUCTS].map((p) => [p.skuId, p]));

export const byId = (id: string) => ALL_BY_ID.get(id.trim());
export const parseIds = (s: string) => s.split(/[\s,]+/).filter(Boolean);

export const artStyle = (p: { hue: number }): CSSProperties => ({
  background: `radial-gradient(circle at 50% 40%, hsl(${p.hue} 80% 62% / .9), hsl(${(p.hue + 40) % 360} 65% 24%) 70%)`,
});

export function ProductArt({ p, size = 96, bare = false }: { p: Product; size?: number; bare?: boolean }) {
  const ring = p.type === "Avatar Decoration" || p.type === "Bundle";
  return (
    <div style={{ alignItems: "center", display: "flex", height: "100%", justifyContent: "center", width: "100%", ...(bare ? { background: `radial-gradient(circle at 50% 45%, hsl(${p.hue} 80% 55% / .28), transparent 62%)` } : artStyle(p)) }}>
      {p.type === "Nameplate" ? (
        <div style={{ background: `linear-gradient(90deg, hsl(${p.hue} 70% 55%), hsl(${(p.hue + 60) % 360} 70% 40%))`, borderRadius: 8, height: size * 0.34, width: size * 1.5, boxShadow: "0 2px 12px rgb(0 0 0 / .4)" }} />
      ) : (
        <div style={{ position: "relative", height: size, width: size }}>
          <div style={{ background: "var(--background-mod-strong)", borderRadius: "50%", inset: size * 0.2, position: "absolute" }} />
          {ring && <div style={{ border: `${Math.max(4, size * 0.07)}px solid hsl(${p.hue} 90% 75%)`, borderRadius: "50%", boxShadow: `0 0 18px hsl(${p.hue} 90% 65%)`, inset: 0, position: "absolute" }} />}
          {!ring && [0, 1, 2, 3, 4].map((i) => <span key={i} style={{ background: "#fff", borderRadius: "50%", height: 4 + (i % 3) * 2, left: `${10 + i * 18}%`, opacity: 0.85, position: "absolute", top: `${15 + ((i * 37) % 60)}%`, width: 4 + (i % 3) * 2, boxShadow: "0 0 8px #fff" }} />)}
        </div>
      )}
    </div>
  );
}
