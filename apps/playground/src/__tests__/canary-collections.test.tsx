import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ManaProvider } from "@mana/react";
import { PLAYGROUND_COLLECTIONS } from "../stories";

const story = (c: string, s: string) =>
  PLAYGROUND_COLLECTIONS.find((x) => x.id === c)!.groups.flatMap((g) => g.stories).find((x) => x.id === s)!;
const mount = (c: string, s: string, props: Record<string, any> = {}) => {
  const st = story(c, s);
  const defaults = Object.fromEntries(Object.entries(st.controls ?? {}).map(([k, d]) => [k, d.defaultValue]));
  const C = st.component;
  return render(<ManaProvider theme="dark"><C {...defaults} {...props} /></ManaProvider>);
};

describe("Canary collections", () => {
  it("lists implemented Canary collections in load order, with Icons last, and omits unimplemented tabs", () => {
    const ids = PLAYGROUND_COLLECTIONS.map((c) => c.id);
    expect(ids.slice(0, 3)).toEqual(["mana", "mfa", "layout-system"]);
    expect(ids).toContain("ai-visual-identity");
    expect(ids.at(-1)).toBe("icons");
    for (const removed of [
      "void",
      "payments",
      "virtual-currency",
      "nitro",
      "identity",
      "video-quest",
      "marketing",
      "slayer-storefront",
    ]) {
      expect(ids).not.toContain(removed);
    }
  });

  it("includes only tabs with implemented stories and ports the Canary collections cleanly", () => {
    for (const c of PLAYGROUND_COLLECTIONS) {
      expect(c.groups.some((g) => g.stories.some((s) => !s.missing))).toBe(true);
    }
    for (const [c, s] of [["core", "countdown-bar"], ["safety", "obscured-surface"], ["ai-visual-identity", "ai-shimmer"]])
      expect(story(c, s).missing).toBeFalsy();
  });

  it("Core: countdown animates for the configured duration", () => {
    const { container } = mount("core", "countdown-bar", { durationMs: 5000 });
    expect((container.querySelector(".pg-countdown-bar-indicator") as HTMLElement).style.animationDuration).toBe("5000ms");
  });

  it("Safety: obscured surface makes content inert and announces the warning", () => {
    const { container } = mount("safety", "obscured-surface");
    expect(container.querySelector(".pg-obscured-content")?.hasAttribute("inert")).toBe(true);
    expect(screen.getByRole("status").textContent).toContain("Age-Restricted Content");
  });

  it("Layout System: ports every story with zero missing placeholders and renders cleanly", () => {
    const ls = PLAYGROUND_COLLECTIONS.find((x) => x.id === "layout-system")!;
    const stories = ls.groups.flatMap((g) => g.stories);
    expect(stories.length).toBe(31);
    expect(stories.filter((s) => s.missing)).toEqual([]);

    for (const s of stories) {
      const { unmount } = mount("layout-system", s.id);
      unmount();
    }
  });

  it("Layout System: resolves intl strings and renders Layout Builder JSON editor + SubLayout tree", () => {
    mount("layout-system", "layout-system-string");
    expect(screen.getByText(/Resolved:\s*Shop the Collection/)).toBeTruthy();

    const { container } = mount("layout-system", "layout-builder");
    expect(container.querySelector(".layoutEditorContainer_5VXxDu")).toBeTruthy();
    expect(container.querySelector(".hero_pM2RE8")).toBeTruthy();
    expect(container.querySelectorAll(".collection_pz5eUz").length).toBe(2);
    expect(container.querySelectorAll('[data-testid="collectibles-shop-product-card"]').length).toBeGreaterThan(10);
  });
});
