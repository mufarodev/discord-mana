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
  it("lists every Canary collection in load order, with Icons last", () => {
    const ids = PLAYGROUND_COLLECTIONS.map((c) => c.id);
    expect(ids.slice(0, 3)).toEqual(["mana", "void", "payments"]);
    expect(ids).toContain("ai-visual-identity");
    expect(ids.at(-1)).toBe("icons");
    expect(ids.length).toBeGreaterThanOrEqual(18);
  });

  it("marks product-coupled stories as missing and ports the rest", () => {
    expect(story("nitro", "burst-reactions-upsell").missing).toBe(true);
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
});
