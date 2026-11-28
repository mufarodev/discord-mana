import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, "../../..");
const REACT_ICONS = path.join(ROOT, "packages/react/src/icons.tsx");
const REACT_ICONS_ALL = path.join(ROOT, "packages/react/src/icons.all.tsx");
const OUT_FILE = path.join(SCRIPT_DIR, "../src/lib/icons/generated.ts");

function parseManualIcons(source) {
  const results = [];
  const fnRe = /export function (\w+Icon)\([^)]*\)\s*\{([\s\S]*?)^\}/gm;
  for (const m of source.matchAll(fnRe)) {
    const name = m[1];
    const body = m[2];
    const els = [];
    const tagRe = /<(path|circle|rect|polygon|line|ellipse)\s+([^>]+?)\/>/g;
    for (const tm of body.matchAll(tagRe)) {
      const tag = tm[1];
      const attrStr = tm[2];
      const attrs = {};
      const attrRe = /(\w+)="([^"]+)"/g;
      for (const am of attrStr.matchAll(attrRe)) {
        const key = am[1];
        if (key === "fill") continue;
        const svgKey =
          key === "fillRule"
            ? "fill-rule"
            : key === "clipRule"
              ? "clip-rule"
              : key === "strokeWidth"
                ? "stroke-width"
                : key === "strokeLinecap"
                  ? "stroke-linecap"
                  : key === "strokeLinejoin"
                    ? "stroke-linejoin"
                    : key;
        attrs[svgKey] = am[2];
      }
      els.push([tag, attrs]);
    }
    if (els.length > 0) results.push([name, els]);
  }
  return results;
}

function parseGeneratedIcons(source) {
  const results = [];
  const lineRe = /^export const (\w+Icon) = (?:\/\*#__PURE__\*\/ )?mk\((\[.*\])\);$/gm;
  for (const m of source.matchAll(lineRe)) {
    const name = m[1];
    const rawArr = m[2]
      .replace(/fillRule:/g, '"fill-rule":')
      .replace(/clipRule:/g, '"clip-rule":')
      .replace(/strokeWidth:/g, '"stroke-width":')
      .replace(/strokeLinecap:/g, '"stroke-linecap":')
      .replace(/strokeLinejoin:/g, '"stroke-linejoin":')
      .replace(/([,{]\s*)([a-zA-Z0-9_-]+):/g, '$1"$2":');
    results.push([name, JSON.parse(rawArr)]);
  }
  return results;
}

// `export const FooIcon = makeIcon(['d…', 'd…'], evenOdd?)` helpers in react/src/icons.tsx
function parseMakeIconConsts(source) {
  const results = [];
  const re = /^export const (\w+Icon) = makeIcon\((\[[^\]]*\])(?:,\s*(true|false))?\);$/gm;
  for (const m of source.matchAll(re)) {
    const paths = JSON.parse(m[2].replace(/'/g, '"'));
    const evenOdd = m[3] === "true";
    results.push([m[1], paths.map((d) => ["path", evenOdd ? { d, "fill-rule": "evenodd", "clip-rule": "evenodd" } : { d }])]);
  }
  return results;
}

const reactIconsSource = fs.readFileSync(REACT_ICONS, "utf8");
const manual = [...parseManualIcons(reactIconsSource), ...parseMakeIconConsts(reactIconsSource)];
const generated = parseGeneratedIcons(fs.readFileSync(REACT_ICONS_ALL, "utf8"));

const seen = new Set();
const all = [];
for (const [name, els] of [...manual, ...generated]) {
  if (seen.has(name)) continue;
  seen.add(name);
  all.push([name, els]);
}

const lines = [
  'import { makeIcon, type ManaIconProps } from "./makeIcon.js";',
  'import type { Component } from "svelte";',
  "",
  ...all.map(
    ([name, els]) =>
      `export const ${name}: Component<ManaIconProps> = /*#__PURE__*/ makeIcon(${JSON.stringify(els)});`,
  ),
  "",
  `export const ALL_ICON_NAMES = ${JSON.stringify(all.map(([n]) => n).sort())} as const;`,
  "",
];

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, lines.join("\n"));
console.log(`Generated ${all.length} Svelte 5 icons -> ${path.relative(ROOT, OUT_FILE)}`);
