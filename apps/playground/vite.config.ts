import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  base: process.env.VITE_BASE ?? "/",
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 4174,
    allowedHosts: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 4174,
    allowedHosts: true,
  },
  resolve: {
    alias: {
      "@mana/tokens/css": path.resolve(__dirname, "../../packages/tokens/css/index.css"),
      "@mana/tokens": path.resolve(__dirname, "../../packages/tokens/src/index.ts"),
      "@mana/styles": path.resolve(__dirname, "../../packages/styles/src/index.css"),
      "@mana/core": path.resolve(__dirname, "../../packages/core/src/index.ts"),
      "@mana/elements": path.resolve(__dirname, "../../packages/elements/src/index.ts"),
      "@mana/blocks/css": path.resolve(__dirname, "../../packages/blocks/src/styles/blocks.css"),
      "@mana/blocks": path.resolve(__dirname, "../../packages/blocks/src/index.ts"),
      "@mana/react": path.resolve(__dirname, "../../packages/react/src/index.ts"),
    },
  },
});
