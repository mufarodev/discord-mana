/**
 * React <-> Svelte parity: renders the same component with the same props in both frameworks and
 * requires the DOM tree (tags, mana classes, data-* / aria-* / role attributes, text) to be identical.
 * Cases live in `cases.react.tsx` / `Parity.svelte`; run `pnpm --filter ... dev` and open
 * `/react.html?case=<name>` next to `/?case=<name>` to look at them in a browser.
 */
import React from "react";
import { cleanup, render as renderReact } from "@testing-library/react";
import { render as renderSvelte } from "@testing-library/svelte";
import { afterEach, describe, expect, it } from "vitest";
import { ManaProvider } from "@mana/react";
import { CASE_NAMES, ReactCases } from "../cases.react";
import Parity from "../Parity.svelte";

/** Cases whose public API intentionally differs between the frameworks (children vs snippets, wasm, live announcer). */
const KNOWN_DIFFERENT = new Set([
  "modal", // React renders a live-announcer region + no aria-label; Svelte has bindable `open` => always a close button
  "confirm-modal", // same as modal
  "menu", // React clones the trigger element, Svelte wraps a trigger snippet in a span
  "date-picker", // Svelte keeps the typed ISO text input inside the same field structure
  "button-expressive", // Rive needs a real canvas (compare in the browser harness)
  "toast", // global toast store, not a component API
]);

const SKIP_ATTR = new Set(["class", "style", "id", "for", "tabindex", "autocomplete", "name", "checked", "value", "aria-labelledby", "aria-describedby", "aria-controls", "aria-owns"]);

function children(e: Element, depth: number): string[] {
  // React splits `a {b}` into several text nodes where Svelte emits one; compare merged text runs.
  const parts: string[] = [];
  let run = "";
  const flush = () => {
    const t = run.replace(/\s+/g, " ").trim();
    if (t) parts.push(`${"  ".repeat(depth)}"${t}"`);
    run = "";
  };
  if (e.tagName.toLowerCase() !== "textarea") {
    for (const c of e.childNodes) {
      if (c.nodeType === 3) run += c.textContent ?? "";
      else {
        flush();
        const k = ser(c, depth);
        if (k) parts.push(k);
      }
    }
    flush();
  }
  return parts;
}

function ser(el: Node, depth: number): string {
  if (el.nodeType !== 1) return "";
  const e = el as Element;
  const tag = e.tagName.toLowerCase();
  if (tag === "style" || tag === "script") return "";
  const cls = [...e.classList].filter((c) => !/^svelte-/.test(c)).sort().join(".");
  const attrs = [...e.attributes]
    .filter((a) => !SKIP_ATTR.has(a.name) && !a.name.startsWith("on") && !/^data-(react|svelte)/.test(a.name))
    .map((a) => a.name + (a.value === "" ? "" : "=" + a.value))
    .sort()
    .join(" ");
  const line = `${"  ".repeat(depth)}${tag}${cls ? "." + cls : ""}${attrs ? ` [${attrs}]` : ""}`;
  return [line, ...children(e, depth + 1)].join("\n");
}

function snapshot(root: Element): string {
  const caseRoot = root.querySelector("#case-root")!;
  const portals = [...document.body.children].filter((c) => c !== root && c.tagName !== "SCRIPT" && c.tagName !== "STYLE" && !c.contains(caseRoot) && !c.contains(root));
  const text = children(caseRoot, 0).join("\n");
  return [text, ...portals.map((p) => ser(p, 0))].join("\n---\n");
}

const settle = () => new Promise((r) => setTimeout(r, 450));

describe("React/Svelte DOM parity", () => {
  afterEach(() => cleanup());

  for (const name of CASE_NAMES) {
    if (KNOWN_DIFFERENT.has(name)) continue;
    it(`${name} renders the same DOM in both frameworks`, async () => {
      const r = renderReact(
        <ManaProvider>
          <div id="case-root">
            <ReactCases name={name} />
          </div>
        </ManaProvider>,
      );
      await settle();
      const reactTree = snapshot(r.container);
      r.unmount();
      document.body.innerHTML = "";

      const s = renderSvelte(Parity, { props: { name } });
      await settle();
      const svelteTree = snapshot(s.container);
      expect(reactTree.length).toBeGreaterThan(20); // guard against both sides rendering nothing
      expect(svelteTree.split("\n")).toEqual(reactTree.split("\n"));
    }, 10_000);
  }
});
