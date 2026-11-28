export * from "./i18n";
export * from "./announcer";
export * from "./focusLock";
export * from "./toastStore";
export * from "./modalManager";
export * from "./floating";
export * from "./calendar";
export * from "./sheet";

export type ClassInput =
  | string
  | number
  | bigint
  | boolean
  | null
  | undefined
  | Record<string, unknown>
  | readonly ClassInput[];

export function cx(...classes: ClassInput[]): string {
  const out: string[] = [];
  for (const c of classes) {
    if (!c || c === true) continue;
    if (typeof c === "string" || typeof c === "number" || typeof c === "bigint") {
      out.push(String(c));
    } else if (Array.isArray(c)) {
      const inner = cx(...c);
      if (inner) out.push(inner);
    } else {
      for (const [k, v] of Object.entries(c)) {
        if (v) out.push(k);
      }
    }
  }
  return out.join(" ");
}

export function kebabCase(str: string): string {
  return str
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/_/g, "-")
    .toLowerCase();
}

// Framework-agnostic Markdown pieces (parser bridge, AST types/helpers) shared by the React and Svelte blocks.
export * from "./markdown/ast";
export * from "./markdown/syntax";
export * from "./markdown/wasm";
export * from "./markdown/link";
export * from "./markdown/timestamp";
export * from "./chat/media";
export * from "./chat/embed";
export * from "./chat/components";
export * from "./expressiveGlow.riv";
