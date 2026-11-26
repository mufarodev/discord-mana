export * from "./i18n";
export * from "./announcer";
export * from "./focusLock";
export * from "./toastStore";
export * from "./modalManager";
export * from "./floating";
export * from "./calendar";

export function cx(...classes: Array<string | false | null | undefined | Record<string, boolean | undefined>>): string {
  const out: string[] = [];
  for (const c of classes) {
    if (!c) continue;
    if (typeof c === "string") {
      out.push(c);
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
