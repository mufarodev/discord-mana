// @vitest-environment node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../dist");

describe("discord-mana-ui distribution", () => {
  it("marks client entrypoints with 'use client' and keeps server-safe entrypoints pure", () => {
    for (const file of ["index.js", "elements.js", "react.js", "blocks.js"]) {
      const firstLine = fs.readFileSync(path.join(DIST, file), "utf8").split("\n")[0].trim();
      expect(firstLine, `${file} should start with "use client";`).toBe('"use client";');
    }
    for (const file of ["tokens.js", "core.js", "icons.js"]) {
      const firstLine = fs.readFileSync(path.join(DIST, file), "utf8").split("\n")[0].trim();
      expect(firstLine, `${file} should stay RSC-compatible`).not.toBe('"use client";');
    }
  });

  it("imports every entrypoint cleanly in Node SSR without DOM globals", async () => {
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");
    expect(typeof HTMLElement).toBe("undefined");

    const [root, tokens, core, elements, icons, reactPkg, blocks] = await Promise.all([
      import(path.join(DIST, "index.js")),
      import(path.join(DIST, "tokens.js")),
      import(path.join(DIST, "core.js")),
      import(path.join(DIST, "elements.js")),
      import(path.join(DIST, "icons.js")),
      import(path.join(DIST, "react.js")),
      import(path.join(DIST, "blocks.js")),
    ]);

    expect(Object.keys(elements.MANA_ELEMENTS)).toHaveLength(96);
    expect(typeof root.registerManaElements).toBe("function");
    expect(typeof tokens.applyThemeAttributes).toBe("function");
    expect(typeof core.showToast).toBe("function");
    expect(typeof icons.SparklesIcon).toBe("function");
    expect(typeof reactPkg.Button).toBe("function");
    expect(typeof blocks.AppShell).toBe("function");

    expect(() => elements.registerManaElements()).not.toThrow();
  });

  it("renders React components, icons, and blocks cleanly via renderToString", async () => {
    const reactPkg = await import(path.join(DIST, "react.js"));
    const icons = await import(path.join(DIST, "icons.js"));
    const blocks = await import(path.join(DIST, "blocks.js"));

    const html = renderToString(
      React.createElement(
        reactPkg.ManaProvider,
        { theme: "dark", density: "default", applyToDocument: true },
        React.createElement(reactPkg.Heading, { variant: "heading-lg/bold" }, "Mana SSR"),
        React.createElement(reactPkg.Text, { variant: "text-md/normal" }, "Server rendered"),
        React.createElement(reactPkg.Button, { variant: "primary", text: "Deploy" }),
        React.createElement(reactPkg.Badge, { type: "new" }),
        React.createElement(reactPkg.Switch, { checked: true, label: "Enable", onChange: () => {} }),
        React.createElement(reactPkg.Checkbox, { checked: false, label: "Agree", onChange: () => {} }),
        React.createElement(reactPkg.TextInput, { value: "hello", onChange: () => {}, label: "Name" }),
        React.createElement(reactPkg.Spinner, {}),
        React.createElement(reactPkg.Card, {}, "Card body"),
        React.createElement(icons.SparklesIcon, { size: "sm" }),
        React.createElement(blocks.MessageItem, { author: "Wumpus", content: "Hello SSR", timestamp: "Today" }),
        React.createElement(blocks.Embed, { embed: { title: "Release", description: "SSR ok" } }),
        React.createElement(blocks.Markdown, { content: "hello **world**" }),
        React.createElement(
          blocks.AppShell,
          { rail: React.createElement(blocks.GuildRail, { items: [{ id: "g1", name: "Mana" }] }) },
          "Main",
        ),
      ),
    );

    expect(html).toContain("Mana SSR");
    expect(html).toContain("Deploy");
    expect(html).toContain("Hello SSR");
    expect(html).toContain('data-theme="dark"');
  });

  it("emits modular per-theme CSS bundles without unresolved @imports", () => {
    const baseCss = fs.readFileSync(path.join(DIST, "css/base.css"), "utf8");
    const darkCss = fs.readFileSync(path.join(DIST, "css/themes/dark.css"), "utf8");
    const lightCss = fs.readFileSync(path.join(DIST, "css/themes/light.css"), "utf8");
    const darkerCss = fs.readFileSync(path.join(DIST, "css/themes/darker.css"), "utf8");
    const midnightCss = fs.readFileSync(path.join(DIST, "css/themes/midnight.css"), "utf8");
    const hcCss = fs.readFileSync(path.join(DIST, "css/themes/high-contrast.css"), "utf8");

    for (const css of [baseCss, darkCss, lightCss, darkerCss, midnightCss, hcCss]) {
      expect(css).not.toMatch(/@import\s+/);
      expect(css.length).toBeGreaterThan(1000);
    }
    expect(baseCss).not.toContain(".theme-midnight");
    expect(darkCss).toContain(".theme-dark");
    expect(lightCss).toContain(".theme-light");
    expect(darkerCss).toContain(".theme-darker");
    expect(midnightCss).toContain(".theme-midnight");
    expect(hcCss).toContain(".high-contrast-mode");

    expect(fs.existsSync(path.join(DIST, "cdn/mana-base.min.css"))).toBe(true);
    expect(fs.existsSync(path.join(DIST, "cdn/themes/dark.min.css"))).toBe(true);
  });

  it("emits IDE autocomplete manifests and JSX/DOM declarations for all 96 elements", () => {
    const cem = JSON.parse(fs.readFileSync(path.join(DIST, "custom-elements.json"), "utf8"));
    const vscode = JSON.parse(fs.readFileSync(path.join(DIST, "vscode.html-custom-data.json"), "utf8"));
    const jsxDts = fs.readFileSync(path.join(DIST, "elements-jsx.d.ts"), "utf8");
    const tagMapDts = fs.readFileSync(path.join(DIST, "types/elements/tag-map.d.ts"), "utf8");

    expect(cem.schemaVersion).toBe("2.1.0");
    const totalDecls = cem.modules.reduce((sum: number, m: { declarations: unknown[] }) => sum + m.declarations.length, 0);
    expect(totalDecls).toBe(96);
    expect(vscode.version).toBe(1.1);
    expect(vscode.tags).toHaveLength(96);
    expect(jsxDts).toContain("interface ManaIntrinsicElements");
    expect(jsxDts).toContain('"mana-button"');
    expect(jsxDts).toContain('"mana-bottom-sheet"');
    expect(tagMapDts).toContain("interface HTMLElementTagNameMap");
    expect(tagMapDts).toContain('"mana-settings-modal": ManaSettingsModalElement');
    expect(tagMapDts).toContain('"mana-bottom-sheet": ManaBottomSheetElement');

    const svelteDts = fs.readFileSync(path.join(DIST, "elements-svelte.d.ts"), "utf8");
    expect(svelteDts).toContain('declare module "svelte/elements"');
    expect(svelteDts).toContain("interface SvelteHTMLElements extends ManaIntrinsicElements");
  });

  it("packages native Svelte 5 entrypoints and 667 icons with zero @mana/* workspace leaks", () => {
    const svelteDir = path.join(DIST, "svelte");
    expect(fs.existsSync(path.join(svelteDir, "index.js"))).toBe(true);
    expect(fs.existsSync(path.join(svelteDir, "index.d.ts"))).toBe(true);
    expect(fs.existsSync(path.join(svelteDir, "icons/index.js"))).toBe(true);
    expect(fs.existsSync(path.join(svelteDir, "blocks/index.js"))).toBe(true);
    expect(fs.existsSync(path.join(svelteDir, "mobile/index.js"))).toBe(true);

    const walk = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const full = path.join(dir, e.name);
        return e.isDirectory() ? walk(full) : [full];
      });

    const files = walk(svelteDir);
    expect(files.filter((f) => f.endsWith(".svelte")).length).toBeGreaterThanOrEqual(70);
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      expect(content, `${file} must not leak @mana/* workspace specifiers`).not.toMatch(/from\s+["']@mana\//);
    }
  });
});
