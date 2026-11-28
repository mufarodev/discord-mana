import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import react from "@vitejs/plugin-react";
import path from "node:path";

const r = (p: string) => path.resolve(__dirname, "../../packages", p);

// Renders the Svelte components (index.html) and the React components (react.html) straight from source,
// against the same CSS, so the two implementations can be compared (see parity.html cases).
export default defineConfig({
  root: __dirname,
  plugins: [svelte(), react({ include: /\.(tsx|jsx)$/ })],
  server: { host: "0.0.0.0", port: 4175, allowedHosts: true },
  resolve: {
    alias: [
      // Optional peers of the Svelte lib; resolve them from the workspace packages that depend on them.
      { find: "@rive-app/canvas-single", replacement: path.resolve(__dirname, "../../packages/react/node_modules/@rive-app/canvas-single") },
      { find: /^highlight\.js\/lib\/common$/, replacement: path.resolve(__dirname, "../../packages/blocks/node_modules/highlight.js/lib/common.js") },
      { find: "@mana/tokens/css", replacement: r("tokens/css/index.css") },
      { find: "@mana/tokens", replacement: r("tokens/src/index.ts") },
      { find: "@mana/styles", replacement: r("styles/src/index.css") },
      { find: "@mana/core", replacement: r("core/src/index.ts") },
      { find: "@mana/blocks/css", replacement: r("blocks/src/styles/blocks.css") },
      { find: "@mana/blocks", replacement: r("blocks/src/index.ts") },
      { find: "@mana/react", replacement: r("react/src/index.ts") },
      { find: "@mana/svelte/icons", replacement: r("svelte/src/lib/icons/index.ts") },
      { find: "@mana/svelte/blocks", replacement: r("svelte/src/lib/blocks/index.ts") },
      { find: "@mana/svelte/mobile", replacement: r("svelte/src/lib/mobile/index.ts") },
      { find: "@mana/svelte", replacement: r("svelte/src/lib/index.ts") },
    ],
  },
});
