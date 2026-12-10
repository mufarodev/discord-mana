import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build, transformWithEsbuild } from "vite";
import { generateCustomElementsArtifacts } from "./generate-cem.mjs";

const PKG_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(PKG_DIR, "../..");
const DIST = path.join(PKG_DIR, "dist");
const CDN = path.join(DIST, "cdn");
const CSS_DIR = path.join(DIST, "css");
const THEMES_DIR = path.join(CSS_DIR, "themes");
const CDN_THEMES_DIR = path.join(CDN, "themes");

const WORKSPACE_ALIASES = {
  "@mana/tokens/css": path.join(ROOT, "packages/tokens/css/index.css"),
  "@mana/tokens/json": path.join(ROOT, "packages/tokens/json/tokens.json"),
  "@mana/tokens": path.join(ROOT, "packages/tokens/src/index.ts"),
  "@mana/styles": path.join(ROOT, "packages/styles/src/index.css"),
  "@mana/core": path.join(ROOT, "packages/core/src/index.ts"),
  "@mana/elements/css": path.join(ROOT, "packages/elements/src/styles.css"),
  "@mana/elements": path.join(ROOT, "packages/elements/src/index.ts"),
  "@mana/react/icons.all": path.join(ROOT, "packages/react/src/icons.all.tsx"),
  "@mana/react/icons": path.join(ROOT, "packages/react/src/icons.tsx"),
  "@mana/vue": path.join(ROOT, "packages/vue/src/index.ts"),
  "@mana/react": path.join(ROOT, "packages/react/src/index.ts"),
  "@mana/blocks/css": path.join(ROOT, "packages/blocks/src/styles/blocks.css"),
  "@mana/blocks": path.join(ROOT, "packages/blocks/src/index.ts"),
};

const EXTERNALS = [
  "vue",
  "react",
  "react-dom",
  "react/jsx-runtime",
  "react/jsx-dev-runtime",
  "react-dom/client",
  "@floating-ui/dom",
  "@rive-app/canvas-single",
  "highlight.js",
];

const CLIENT_ENTRIES = new Set(["index", "elements", "react", "vue", "blocks"]);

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

async function writeCssBundle(outPath, entryFiles, minify = false, layerName = null) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const seen = new Set();
  const raw = entryFiles.map((f) => inlineCssImports(f, seen)).join("\n").trim();
  const combined = layerName ? `@layer ${layerName} {\n${raw}\n}` : raw;
  if (!minify) {
    fs.writeFileSync(outPath, `${combined}\n`);
    return;
  }
  const result = await transformWithEsbuild(combined, outPath, {
    loader: "css",
    minify: true,
  });
  fs.writeFileSync(outPath, result.code);
}

function copyDtsTree(srcDir, destDir, allPkgs) {
  if (!fs.existsSync(srcDir)) {
    throw new Error(`Missing built declarations at ${srcDir}. Run workspace package builds first.`);
  }
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, entry.name);
    const dest = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "__tests__") continue;
      copyDtsTree(src, dest, allPkgs);
    } else if (entry.name.endsWith(".d.ts")) {
      let content = fs.readFileSync(src, "utf8");
      const relDepth = path.relative(path.dirname(dest), path.join(DIST, "types"));
      const base = relDepth === "" ? "." : relDepth.split(path.sep).join("/");
      for (const target of allPkgs) {
        const subRe = new RegExp(`(["'])@mana/${target}/([^"']+)(["'])`, "g");
        content = content.replace(subRe, `$1${base}/${target}/$2.js$3`);
        const rootRe = new RegExp(`(["'])@mana/${target}(["'])`, "g");
        content = content.replace(rootRe, `$1${base}/${target}/index.js$2`);
      }
      fs.writeFileSync(dest, content);
    }
  }
}

function copySvelteTree(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) {
    throw new Error(`Missing built Svelte package at ${srcDir}. Run @mana/svelte build first.`);
  }
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, entry.name);
    const dest = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "__tests__") continue;
      copySvelteTree(src, dest);
    } else if (entry.name.endsWith(".svelte") || entry.name.endsWith(".js") || entry.name.endsWith(".d.ts")) {
      let content = fs.readFileSync(src, "utf8");
      const relToDist = path.relative(path.dirname(dest), DIST).split(path.sep).join("/");
      const prefix = relToDist === "" ? "." : relToDist;
      content = content.replace(/(["'])@mana\/tokens(["'])/g, `$1${prefix}/tokens.js$2`);
      content = content.replace(/(["'])@mana\/core(["'])/g, `$1${prefix}/core.js$2`);
      fs.writeFileSync(dest, content);
    }
  }
}

/**
 * `icons/generated.js` holds ~670 icons in one 400 KB module, so a dev server has to fetch and parse all of
 * it for a single icon. Emit one tiny module per icon (`svelte/icons/<Name>.js`) for subpath imports:
 *   import SparklesIcon from "discord-mana-ui/svelte/icons/SparklesIcon";
 */
function splitSvelteIcons(iconsDir) {
  const src = fs.readFileSync(path.join(iconsDir, "generated.js"), "utf8");
  const re = /^export const (\w+Icon) = \/\*#__PURE__\*\/ makeIcon\((\[.*\])\);$/gm;
  let count = 0;
  for (const m of src.matchAll(re)) {
    const [, name, els] = m;
    fs.writeFileSync(
      path.join(iconsDir, `${name}.js`),
      `import { makeIcon } from "./makeIcon.js";\nexport const ${name} = /*#__PURE__*/ makeIcon(${els});\nexport default ${name};\n`,
    );
    fs.writeFileSync(
      path.join(iconsDir, `${name}.d.ts`),
      `import type { Component } from "svelte";\nimport type { ManaIconProps } from "./makeIcon.js";\nexport declare const ${name}: Component<ManaIconProps>;\nexport default ${name};\n`,
    );
    count++;
  }
  if (count < 600) throw new Error(`splitSvelteIcons: expected ~670 icons, found ${count}`);
}

async function main() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(CDN_THEMES_DIR, { recursive: true });
  fs.mkdirSync(THEMES_DIR, { recursive: true });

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
          icons: path.join(PKG_DIR, "src/icons.ts"),
          vue: path.join(PKG_DIR, "src/vue.ts"),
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
          banner: (chunk) => (chunk.isEntry && CLIENT_ENTRIES.has(chunk.name) ? '"use client";\n' : ""),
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

  const tokensCssDir = path.join(ROOT, "packages/tokens/css");
  const tokensEntry = path.join(tokensCssDir, "index.css");
  const tokensCoreEntries = [
    path.join(tokensCssDir, "primitives.css"),
    path.join(tokensCssDir, "density.css"),
    path.join(tokensCssDir, "typography.css"),
    path.join(tokensCssDir, "motion.css"),
    path.join(tokensCssDir, "mobile.css"),
  ];
  const stylesEntry = path.join(ROOT, "packages/styles/src/index.css");
  const blocksEntry = path.join(ROOT, "packages/blocks/src/styles/blocks.css");

  await writeCssBundle(path.join(DIST, "tokens.css"), [tokensEntry], false);
  await writeCssBundle(path.join(DIST, "styles.css"), [stylesEntry], false);
  await writeCssBundle(path.join(DIST, "mana.css"), [tokensEntry, stylesEntry], false);
  await writeCssBundle(path.join(DIST, "mana-blocks.css"), [blocksEntry], false);
  await writeCssBundle(path.join(CDN, "mana.min.css"), [tokensEntry, stylesEntry], true);
  await writeCssBundle(path.join(CDN, "mana-blocks.min.css"), [blocksEntry], true);

  await writeCssBundle(path.join(CSS_DIR, "tokens-core.css"), tokensCoreEntries, false);
  await writeCssBundle(path.join(CSS_DIR, "base.css"), [...tokensCoreEntries, stylesEntry], false);
  await writeCssBundle(path.join(CDN, "mana-base.min.css"), [...tokensCoreEntries, stylesEntry], true);

  const LAYERED_DIR = path.join(CSS_DIR, "layered");
  await writeCssBundle(path.join(LAYERED_DIR, "mana.css"), [tokensEntry, stylesEntry], false, "mana");
  await writeCssBundle(path.join(LAYERED_DIR, "base.css"), [...tokensCoreEntries, stylesEntry], false, "mana");
  await writeCssBundle(path.join(LAYERED_DIR, "blocks.css"), [blocksEntry], false, "mana");

  // Opt-in custom-theme tinting (color-mix of every token); kept out of the default bundles.
  const customThemeSrc = path.join(tokensCssDir, "custom-theme.css");
  await writeCssBundle(path.join(CSS_DIR, "custom-theme.css"), [customThemeSrc], false);
  await writeCssBundle(path.join(CDN, "custom-theme.min.css"), [customThemeSrc], true);

  const themeFiles = [
    ["dark", "theme-dark.css"],
    ["darker", "theme-darker.css"],
    ["light", "theme-light.css"],
    ["midnight", "theme-midnight.css"],
    ["high-contrast", "high-contrast.css"],
  ];
  for (const [name, file] of themeFiles) {
    const srcFile = path.join(tokensCssDir, file);
    await writeCssBundle(path.join(THEMES_DIR, `${name}.css`), [srcFile], false);
    await writeCssBundle(path.join(CDN_THEMES_DIR, `${name}.min.css`), [srcFile], true);
  }

  fs.copyFileSync(path.join(ROOT, "packages/tokens/json/tokens.json"), path.join(DIST, "tokens.json"));

  const pkgs = ["tokens", "core", "elements", "react", "vue", "blocks"];
  for (const p of pkgs) {
    copyDtsTree(path.join(ROOT, `packages/${p}/dist`), path.join(DIST, `types/${p}`), pkgs);
  }
  copySvelteTree(path.join(ROOT, "packages/svelte/dist"), path.join(DIST, "svelte"));
  splitSvelteIcons(path.join(DIST, "svelte/icons"));

  const cemStats = generateCustomElementsArtifacts({ rootDir: ROOT, distDir: DIST });

  fs.writeFileSync(
    path.join(DIST, "index.d.ts"),
    'export * from "./types/tokens/index.js";\nexport * from "./types/core/index.js";\nexport * from "./types/elements/index.js";\nexport type {} from "./types/elements/tag-map.js";\n',
  );
  for (const p of pkgs) {
    const extra = p === "elements" ? 'export type {} from "./types/elements/tag-map.js";\n' : "";
    fs.writeFileSync(path.join(DIST, `${p}.d.ts`), `export * from "./types/${p}/index.js";\n${extra}`);
  }
  fs.writeFileSync(
    path.join(DIST, "icons.d.ts"),
    'export * from "./types/react/icons.js";\nexport * from "./types/react/icons.all.js";\n',
  );

  const summary = [
    "index.js",
    "tokens.js",
    "core.js",
    "elements.js",
    "icons.js",
    "react.js",
    "blocks.js",
    "mana.css",
    "css/base.css",
    "css/themes/dark.css",
    "mana-blocks.css",
    "cdn/mana-elements.min.js",
    "cdn/mana.min.css",
    "cdn/mana-base.min.css",
    "cdn/themes/dark.min.css",
    "cdn/mana-blocks.min.css",
    "custom-elements.json",
    "vscode.html-custom-data.json",
    "elements-jsx.d.ts",
    "elements-svelte.d.ts",
    "svelte/index.js",
    "svelte/icons/generated.js",
    "svelte/blocks/index.js",
  ].map((rel) => {
    const kb = (fs.statSync(path.join(DIST, rel)).size / 1024).toFixed(1);
    return `  ${rel.padEnd(30)} ${kb} kB`;
  });
  console.log(
    `Built discord-mana-ui distribution (${cemStats.elementCount} custom elements, ${cemStats.attrCount} attrs, ${cemStats.eventCount} events):\n` +
      summary.join("\n"),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
