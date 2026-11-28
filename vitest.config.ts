import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import path from "node:path";

export default defineConfig({
  plugins: [react(), svelte()],
  resolve: {
    conditions: ["browser"],
    alias: {
      "highlight.js/lib/common": path.resolve(__dirname, "packages/blocks/node_modules/highlight.js/lib/common.js"),
      "@rive-app/canvas-single": path.resolve(__dirname, "packages/react/node_modules/@rive-app/canvas-single"),
      "@mana/tokens/css": path.resolve(__dirname, "packages/tokens/css/index.css"),
      "@mana/tokens/json": path.resolve(__dirname, "packages/tokens/json/tokens.json"),
      "@mana/tokens": path.resolve(__dirname, "packages/tokens/src/index.ts"),
      "@mana/styles": path.resolve(__dirname, "packages/styles/src/index.css"),
      "@mana/core": path.resolve(__dirname, "packages/core/src/index.ts"),
      "@mana/elements": path.resolve(__dirname, "packages/elements/src/index.ts"),
      "@mana/blocks/css": path.resolve(__dirname, "packages/blocks/src/styles/blocks.css"),
      "@mana/blocks": path.resolve(__dirname, "packages/blocks/src/index.ts"),
      "@mana/react": path.resolve(__dirname, "packages/react/src/index.ts"),
      "@mana/svelte/icons": path.resolve(__dirname, "packages/svelte/src/lib/icons/index.ts"),
      "@mana/svelte/blocks": path.resolve(__dirname, "packages/svelte/src/lib/blocks/index.ts"),
      "@mana/svelte/mobile": path.resolve(__dirname, "packages/svelte/src/lib/mobile/index.ts"),
      "@mana/svelte": path.resolve(__dirname, "packages/svelte/src/lib/index.ts"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["packages/**/*.test.{ts,tsx}", "apps/**/*.test.{ts,tsx}"],
  },
});
