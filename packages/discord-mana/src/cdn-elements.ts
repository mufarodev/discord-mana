import { registerManaElements } from "@mana/elements";

export * from "@mana/tokens";
export * from "@mana/core";
export * from "@mana/elements";

if (typeof window !== "undefined" && typeof customElements !== "undefined") {
  registerManaElements();
}
