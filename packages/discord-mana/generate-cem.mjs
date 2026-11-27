import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const BOOLEAN_ATTRS = new Set([
  "disabled",
  "loading",
  "full-width",
  "rounded",
  "pressed",
  "checked",
  "indeterminate",
  "required",
  "read-only",
  "clearable",
  "removable",
  "selected",
  "scrollable",
  "open",
  "dismissable",
  "dismissible",
  "force-open",
  "show-days",
  "high-contrast",
  "reduced-motion",
  "underline-links",
  "wrap",
  "cutout",
  "compact",
  "muted",
  "deafened",
  "animated",
  "tabular",
  "line-clamp-none",
  "show-on-focus",
  "interactive",
  "sortable",
  "sticky",
  "collapsed",
  "active",
  "verified",
  "bot",
  "system",
  "pinned",
  "edited",
  "ephemeral",
  "mentioned",
  "unread",
  "has-icon",
  "show-value",
  "range",
  "show-handle",
  "show-close-button",
  "contained",
  "arrow",
  "show-back",
  "scrolled",
  "bordered",
  "translucent",
  "drawer-open",
  "gesture-enabled",
]);

const KNOWN_ENUMS = {
  theme: ["light", "dark", "darker", "midnight"],
  density: ["compact", "default", "spacious"],
  orientation: ["horizontal", "vertical"],
  direction: ["horizontal", "vertical", "row", "column"],
  placement: ["top", "bottom", "left", "right", "top-start", "top-end", "bottom-start", "bottom-end"],
  position: ["top", "bottom", "left", "right", "top-left", "top-right", "bottom-left", "bottom-right"],
  "selection-mode": ["single", "multiple", "none"],
  align: ["start", "center", "end", "stretch", "baseline"],
  justify: ["start", "center", "end", "space-between", "space-around", "space-evenly"],
  level: ["1", "2", "3", "4", "5", "6"],
};

function kebabToCamel(s) {
  return s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function humanizeTag(tag) {
  return tag
    .replace(/^mana-/, "")
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function parseSource(filePath) {
  const text = fs.readFileSync(filePath, "utf8");
  return ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
}

function extractManaElementsMap(indexFile) {
  const sf = parseSource(indexFile);
  const importMap = new Map();
  const elements = [];

  for (const stmt of sf.statements) {
    if (ts.isImportDeclaration(stmt) && ts.isStringLiteral(stmt.moduleSpecifier)) {
      const mod = stmt.moduleSpecifier.text;
      const bindings = stmt.importClause?.namedBindings;
      if (bindings && ts.isNamedImports(bindings)) {
        for (const spec of bindings.elements) {
          importMap.set(spec.name.text, mod);
        }
      }
    }
    if (ts.isVariableStatement(stmt)) {
      for (const decl of stmt.declarationList.declarations) {
        if (ts.isIdentifier(decl.name) && decl.name.text === "MANA_ELEMENTS" && decl.initializer) {
          let obj = decl.initializer;
          if (ts.isAsExpression(obj)) obj = obj.expression;
          if (ts.isObjectLiteralExpression(obj)) {
            for (const prop of obj.properties) {
              if (ts.isPropertyAssignment(prop) && ts.isStringLiteral(prop.name) && ts.isIdentifier(prop.initializer)) {
                const tagName = prop.name.text;
                const className = prop.initializer.text;
                const mod = importMap.get(className) ?? "./index";
                elements.push({ tagName, className, module: mod });
              }
            }
          }
        }
      }
    }
  }
  return elements;
}

function analyzeElementClass(sf, className) {
  let clsNode = null;
  for (const stmt of sf.statements) {
    if (ts.isClassDeclaration(stmt) && stmt.name?.text === className) {
      clsNode = stmt;
      break;
    }
  }
  if (!clsNode) {
    return { attributes: [], events: [], members: [], attrEnums: {} };
  }

  const attributes = [];
  const events = new Set();
  const members = [];
  const attrEnums = {};

  for (const member of clsNode.members) {
    const isStatic = member.modifiers?.some((m) => m.kind === ts.SyntaxKind.StaticKeyword);
    const isPrivateOrProtected = member.modifiers?.some(
      (m) => m.kind === ts.SyntaxKind.PrivateKeyword || m.kind === ts.SyntaxKind.ProtectedKeyword,
    );

    if (
      isStatic &&
      ts.isPropertyDeclaration(member) &&
      ts.isIdentifier(member.name) &&
      member.name.text === "observedAttributes" &&
      member.initializer &&
      ts.isArrayLiteralExpression(member.initializer)
    ) {
      for (const el of member.initializer.elements) {
        if (ts.isStringLiteral(el)) attributes.push(el.text);
      }
      continue;
    }

    if (
      isStatic &&
      ts.isGetAccessorDeclaration(member) &&
      ts.isIdentifier(member.name) &&
      member.name.text === "observedAttributes" &&
      member.body
    ) {
      for (const stmt of member.body.statements) {
        if (ts.isReturnStatement(stmt) && stmt.expression && ts.isArrayLiteralExpression(stmt.expression)) {
          for (const el of stmt.expression.elements) {
            if (ts.isStringLiteral(el)) attributes.push(el.text);
          }
        }
      }
      continue;
    }

    if (!isStatic && !isPrivateOrProtected && member.name && ts.isIdentifier(member.name)) {
      const name = member.name.text;
      if (
        name === "connectedCallback" ||
        name === "disconnectedCallback" ||
        name === "attributeChangedCallback"
      ) {
        continue;
      }
      if (ts.isGetAccessorDeclaration(member) || ts.isSetAccessorDeclaration(member)) {
        if (!members.some((m) => m.name === name)) {
          const typeText = member.type ? member.type.getText(sf) : "unknown";
          members.push({ kind: "field", name, type: { text: typeText } });
        }
      } else if (ts.isMethodDeclaration(member)) {
        members.push({ kind: "method", name });
      }
    }
  }

  function visit(node) {
    if (ts.isCallExpression(node)) {
      if (ts.isIdentifier(node.expression) && node.expression.text === "emitEvent") {
        const eventArg = node.arguments[1];
        if (eventArg && ts.isStringLiteral(eventArg)) {
          events.add(eventArg.text);
        }
      } else if (
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.text === "dispatchEvent" &&
        node.arguments[0] &&
        ts.isNewExpression(node.arguments[0])
      ) {
        const firstArg = node.arguments[0].arguments?.[0];
        if (firstArg && ts.isStringLiteral(firstArg)) {
          events.add(firstArg.text);
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(clsNode);

  for (const attr of attributes) {
    if (KNOWN_ENUMS[attr]) {
      attrEnums[attr] = KNOWN_ENUMS[attr];
    }
  }

  return {
    attributes,
    events: Array.from(events).sort(),
    members,
    attrEnums,
  };
}

export function generateCustomElementsArtifacts({ rootDir, distDir }) {
  const elementsSrcDir = path.join(rootDir, "packages/elements/src");
  const indexFile = path.join(elementsSrcDir, "index.ts");
  const entries = extractManaElementsMap(indexFile);

  const parsedModules = new Map();
  const byModule = new Map();
  const detailed = [];

  for (const entry of entries) {
    const modBase = entry.module.replace(/^\.\//, "");
    const modPath = path.join(elementsSrcDir, `${modBase}.ts`);
    if (!parsedModules.has(modPath)) {
      parsedModules.set(modPath, parseSource(modPath));
    }
    const info = analyzeElementClass(parsedModules.get(modPath), entry.className);
    const record = { ...entry, modBase, ...info };
    detailed.push(record);
    if (!byModule.has(modBase)) byModule.set(modBase, []);
    byModule.get(modBase).push(record);
  }

  const cem = {
    schemaVersion: "2.1.0",
    readme: "README.md",
    modules: Array.from(byModule.entries()).map(([modBase, items]) => ({
      kind: "javascript-module",
      path: `dist/types/elements/${modBase}.d.ts`,
      declarations: items.map((item) => ({
        kind: "class",
        description: `Mana ${humanizeTag(item.tagName)} web component (<${item.tagName}>).`,
        name: item.className,
        tagName: item.tagName,
        customElement: true,
        superclass: {
          name: "ManaElement",
          module: "dist/types/elements/utils.d.ts",
        },
        attributes: item.attributes.map((attr) => {
          const isBool = BOOLEAN_ATTRS.has(attr);
          const enumVals = item.attrEnums[attr];
          const typeText = isBool
            ? "boolean"
            : enumVals
              ? enumVals.map((v) => `"${v}"`).join(" | ")
              : "string";
          return {
            name: attr,
            fieldName: kebabToCamel(attr),
            type: { text: typeText },
          };
        }),
        events: item.events.map((ev) => ({
          name: ev,
          type: { text: "CustomEvent" },
        })),
        members: item.members,
      })),
      exports: [
        ...items.map((item) => ({
          kind: "js",
          name: item.className,
          declaration: {
            name: item.className,
            module: `dist/types/elements/${modBase}.d.ts`,
          },
        })),
        ...items.map((item) => ({
          kind: "custom-element-definition",
          name: item.tagName,
          declaration: {
            name: item.className,
            module: `dist/types/elements/${modBase}.d.ts`,
          },
        })),
      ],
    })),
  };

  fs.writeFileSync(path.join(distDir, "custom-elements.json"), JSON.stringify(cem, null, 2) + "\n");

  const vscodeData = {
    version: 1.1,
    tags: detailed.map((item) => ({
      name: item.tagName,
      description: `Mana ${humanizeTag(item.tagName)} web component (${item.className}).${
        item.events.length ? ` Events: ${item.events.join(", ")}.` : ""
      }`,
      attributes: item.attributes.map((attr) => {
        const entry = { name: attr };
        if (BOOLEAN_ATTRS.has(attr)) {
          entry.valueSet = "v";
        } else if (item.attrEnums[attr]) {
          entry.values = item.attrEnums[attr].map((name) => ({ name }));
        }
        return entry;
      }),
    })),
  };

  fs.writeFileSync(
    path.join(distDir, "vscode.html-custom-data.json"),
    JSON.stringify(vscodeData, null, 2) + "\n",
  );

  const importLines = [];
  for (const [modBase, items] of byModule.entries()) {
    const names = items.map((i) => i.className).sort().join(", ");
    importLines.push(`import type { ${names} } from "./${modBase}.js";`);
  }

  const tagMapBody = detailed.map((item) => `    "${item.tagName}": ${item.className};`).join("\n");
  const tagMapDts = [
    ...importLines,
    "",
    "declare global {",
    "  interface HTMLElementTagNameMap {",
    tagMapBody,
    "  }",
    "}",
    "",
    "export {};",
    "",
  ].join("\n");

  const tagMapDir = path.join(distDir, "types/elements");
  fs.mkdirSync(tagMapDir, { recursive: true });
  fs.writeFileSync(path.join(tagMapDir, "tag-map.d.ts"), tagMapDts);

  const jsxImportLines = [];
  for (const [modBase, items] of byModule.entries()) {
    const names = items.map((i) => i.className).sort().join(", ");
    jsxImportLines.push(`import type { ${names} } from "./types/elements/${modBase}.js";`);
  }

  const jsxEntries = detailed.map((item) => {
    const attrProps = item.attributes.map((attr) => {
      const isBool = BOOLEAN_ATTRS.has(attr);
      const enumVals = item.attrEnums[attr];
      const tsType = isBool
        ? 'boolean | "" | "true" | "false"'
        : enumVals
          ? `${enumVals.map((v) => `"${v}"`).join(" | ")} | (string & {})`
          : "string | number";
      return `    "${attr}"?: ${tsType};`;
    });
    const eventProps = item.events.map((ev) => `    "on${ev}"?: (event: CustomEvent) => void;`);
    const lines = [...attrProps, ...eventProps];
    if (lines.length === 0) {
      return `  "${item.tagName}": ManaCustomElementAttributes<${item.className}>;`;
    }
    return [
      `  "${item.tagName}": ManaCustomElementAttributes<${item.className}> & {`,
      ...lines,
      "  };",
    ].join("\n");
  });

  const elementsJsxDts = [
    ...jsxImportLines,
    "",
    "export interface ManaCustomElementAttributes<T extends HTMLElement = HTMLElement> {",
    "  id?: string;",
    "  class?: string;",
    "  className?: string;",
    "  style?: string | Record<string, string | number | undefined>;",
    "  slot?: string;",
    "  title?: string;",
    "  hidden?: boolean;",
    "  tabIndex?: number;",
    "  tabindex?: number | string;",
    "  role?: string;",
    '  "aria-label"?: string;',
    '  "aria-labelledby"?: string;',
    '  "aria-describedby"?: string;',
    '  "aria-hidden"?: boolean | "true" | "false";',
    "  children?: unknown;",
    "  ref?: ((instance: T | null) => void) | { current: T | null } | null;",
    "  [key: `data-${string}`]: string | number | boolean | undefined;",
    "  [key: `aria-${string}`]: string | number | boolean | undefined;",
    "}",
    "",
    "export interface ManaIntrinsicElements {",
    ...jsxEntries,
    "}",
    "",
    "declare global {",
    "  interface HTMLElementTagNameMap {",
    tagMapBody,
    "  }",
    "  namespace JSX {",
    "    interface IntrinsicElements extends ManaIntrinsicElements {}",
    "  }",
    "}",
    "",
    'declare module "react" {',
    "  namespace JSX {",
    "    interface IntrinsicElements extends ManaIntrinsicElements {}",
    "  }",
    "}",
    "",
  ].join("\n");

  fs.writeFileSync(path.join(distDir, "elements-jsx.d.ts"), elementsJsxDts);

  const elementsSvelteDts = [
    'import type { ManaIntrinsicElements } from "./elements-jsx.js";',
    "",
    'declare module "svelte/elements" {',
    "  interface SvelteHTMLElements extends ManaIntrinsicElements {}",
    "}",
    "",
    "export {};",
    "",
  ].join("\n");

  fs.writeFileSync(path.join(distDir, "elements-svelte.d.ts"), elementsSvelteDts);

  return {
    elementCount: detailed.length,
    eventCount: detailed.reduce((sum, d) => sum + d.events.length, 0),
    attrCount: detailed.reduce((sum, d) => sum + d.attributes.length, 0),
  };
}
