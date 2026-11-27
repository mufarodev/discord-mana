import fs from "node:fs";

const dest = "packages/blocks/assets/discord_markdown_wasm_bg.wasm";
const asset = "e933c74869ad2e0d.wasm";

fs.mkdirSync("packages/blocks/assets", { recursive: true });
if (fs.existsSync(dest)) {
  console.log("already present:", dest);
  process.exit(0);
}

const res = await fetch(`https://canary.discord.com/assets/${asset}`);
if (!res.ok) {
  console.error(`download failed: ${res.status}`);
  process.exit(1);
}

fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
console.log(`saved ${dest} (${fs.statSync(dest).size} bytes)`);
