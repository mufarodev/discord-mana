import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build, transformWithEsbuild } from "vite";

const PKG_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(PKG_DIR, "../..");
const DIST = path.join(PKG_DIR, "dist");
const CDN = path.join(DIST, "cdn");

const WORKSPACE_ALIASES = {
  "@mana/tokens/css": path.join(ROOT, "packages/tokens/css/index.css"),
  "@mana/tokens/json": path.join(ROOT, "packages/tokens/json/tokens.json"),
  "@mana/tokens": path.join(ROOT, "packages/tokens/src/index.ts"),
  "@mana/styles": path.join(ROOT, "packages/styles/src/index.css"),
  "@mana/core": path.join(ROOT, "packages/core/src/index.ts"),
  "@mana/elements/css": path.join(ROOT, "packages/elements/src/styles.css"),
  "@mana/elements": path.join(ROOT, "packages/elements/src/index.ts"),
  "@mana/react": path.join(ROOT, "packages/react/src/index.ts"),
  "@mana/blocks/css": path.join(ROOT, "packages/blocks/src/styles/blocks.css"),
  "@mana/blocks": path.join(ROOT, "packages/blocks/src/index.ts"),
};

const EXTERNALS = [
  "react",
  "react-dom",
  "react/jsx-runtime",
  "react/jsx-dev-runtime",
  "react-dom/client",
  "@floating-ui/dom",
  "@rive-app/canvas-single",
  "highlight.js",
];

function isExternal(id) {
  return EXTERNALS.some((ext) => id === ext || id.startsWith(`${ext}/`));
}

function externalizeMarkdownWasmPlugin() {
  return {
    name: "discord-mana-external-wasm",
    transform(code, id) {
      if (!id.endsWith("packages/blocks/src/markdown/Markdown.tsx")) return null;
      return code.replace(
        /new URL\(["']\.\.\/\.\.\/assets\/discord_markdown_wasm_bg\.wasm["'],\s*import\.meta\.url\)/g,
        '"https://canary.discord.com/assets/e933c74869ad2e0d.wasm"',
      );
    },
  };
}

function inlineCssImports(entryFile, seen = new Set()) {
  const abs = path.resolve(entryFile);
  if (seen.has(abs)) return "";
  seen.add(abs);
  const dir = path.dirname(abs);
  const src = fs.readFileSync(abs, "utf8");
  return src.replace(/@import\s+["']([^"']+)["']\s*;/g, (_, spec) => {
    const resolved = WORKSPACE_ALIASES[spec] ?? path.resolve(dir, spec);
    return inlineCssImports(resolved, seen);
  });
}

async function writeCssBundle(outPath, entryFiles, minify = false) {
  const seen = new Set();
  const combined = entryFiles.map((f) => inlineCssImports(f, seen)).join("\n");
  if (!minify) {
    fs.writeFileSync(outPath, `${combined.trim()}\n`);
    return;
  }
  const result = await transformWithEsbuild(combined, outPath, {
    loader: "css",
    minify: true,
  });
  fs.writeFileSync(outPath, result.code);
}

function copyDtsTree(srcDir, destDir, pkgName, allPkgs) {
  if (!fs.existsSync(srcDir)) {
    throw new Error(`Missing built declarations at ${srcDir}. Run workspace package builds first.`);
  }
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, entry.name);
    const dest = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "__tests__") continue;
      copyDtsTree(src, dest, pkgName, allPkgs);
    } else if (entry.name.endsWith(".d.ts")) {
      let content = fs.readFileSync(src, "utf8");
      const relDepth = path.relative(path.dirname(dest), path.join(DIST, "types"));
      const base = relDepth === "" ? "." : relDepth.split(path.sep).join("/");
      for (const target of allPkgs) {
        const re = new RegExp(`(["'])@mana/${target}(["'])`, "g");
        content = content.replace(re, `$1${base}/${target}/index.js$2`);
      }
      fs.writeFileSync(dest, content);
    }
  }
}

async function main() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(CDN, { recursive: true });

  await build({
    root: PKG_DIR,
    logLevel: "warn",
    resolve: { alias: WORKSPACE_ALIASES },
    plugins: [externalizeMarkdownWasmPlugin()],
    build: {
      outDir: DIST,
      emptyOutDir: false,
      sourcemap: true,
      minify: false,
      target: "es2022",
      lib: {
        entry: {
          index: path.join(PKG_DIR, "src/index.ts"),
          tokens: path.join(PKG_DIR, "src/tokens.ts"),
          core: path.join(PKG_DIR, "src/core.ts"),
          elements: path.join(PKG_DIR, "src/elements.ts"),
          react: path.join(PKG_DIR, "src/react.ts"),
          blocks: path.join(PKG_DIR, "src/blocks.ts"),
        },
        formats: ["es"],
      },
      rollupOptions: {
        external: isExternal,
        output: {
          entryFileNames: "[name].js",
          chunkFileNames: "chunks/[name]-[hash].js",
        },
      },
    },
  });

  await build({
    root: PKG_DIR,
    logLevel: "warn",
    resolve: { alias: WORKSPACE_ALIASES },
    build: {
      outDir: CDN,
      emptyOutDir: false,
      sourcemap: true,
      minify: "esbuild",
      target: "es2020",
      lib: {
        entry: path.join(PKG_DIR, "src/cdn-elements.ts"),
        name: "Mana",
        formats: ["iife"],
        fileName: () => "mana-elements.min.js",
      },
    },
  });

  const tokensEntry = path.join(ROOT, "packages/tokens/css/index.css");
  const stylesEntry = path.join(ROOT, "packages/styles/src/index.css");
  const blocksEntry = path.join(ROOT, "packages/blocks/src/styles/blocks.css");

  await writeCssBundle(path.join(DIST, "tokens.css"), [tokensEntry], false);
  await writeCssBundle(path.join(DIST, "styles.css"), [stylesEntry], false);
  await writeCssBundle(path.join(DIST, "mana.css"), [tokensEntry, stylesEntry], false);
  await writeCssBundle(path.join(DIST, "mana-blocks.css"), [blocksEntry], false);
  await writeCssBundle(path.join(CDN, "mana.min.css"), [tokensEntry, stylesEntry], true);
  await writeCssBundle(path.join(CDN, "mana-blocks.min.css"), [blocksEntry], true);

  fs.copyFileSync(path.join(ROOT, "packages/tokens/json/tokens.json"), path.join(DIST, "tokens.json"));

  const pkgs = ["tokens", "core", "elements", "react", "blocks"];
  for (const p of pkgs) {
    copyDtsTree(path.join(ROOT, `packages/${p}/dist`), path.join(DIST, `types/${p}`), p, pkgs);
  }

  fs.writeFileSync(
    path.join(DIST, "index.d.ts"),
    'export * from "./types/tokens/index.js";\nexport * from "./types/core/index.js";\nexport * from "./types/elements/index.js";\n',
  );
  for (const p of pkgs) {
    fs.writeFileSync(path.join(DIST, `${p}.d.ts`), `export * from "./types/${p}/index.js";\n`);
  }

  const summary = [
    "index.js",
    "tokens.js",
    "core.js",
    "elements.js",
    "react.js",
    "blocks.js",
    "mana.css",
    "mana-blocks.css",
    "cdn/mana-elements.min.js",
    "cdn/mana.min.css",
    "cdn/mana-blocks.min.css",
  ].map((rel) => {
    const kb = (fs.statSync(path.join(DIST, rel)).size / 1024).toFixed(1);
    return `  ${rel.padEnd(28)} ${kb} kB`;
  });
  console.log("Built discord-mana-ui distribution:\n" + summary.join("\n"));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
