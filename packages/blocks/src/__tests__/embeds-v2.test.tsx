import React from "react";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Embed, MessageComponents, MediaMosaic, MessageItem, fit, initMarkdown, type ApiComponent } from "../index";

const WASM = resolve("packages/blocks/assets/discord_markdown_wasm_bg.wasm");
const img = (n: number) => ({ url: `https://x.test/${n}.png`, width: 600, height: 400, content_type: "image/png" });

describe("fit (client's image fitting)", () => {
  it("scales to max width, then max height", () => {
    expect(fit({ width: 800, height: 400, maxWidth: 400, maxHeight: 300 })).toEqual({ width: 400, height: 200 });
    expect(fit({ width: 400, height: 800, maxWidth: 400, maxHeight: 300 })).toEqual({ width: 150, height: 300 });
    expect(fit({ width: 10, height: 10, maxWidth: 400, maxHeight: 300, minWidth: 85, minHeight: 85 })).toEqual({ width: 85, height: 85 });
  });
});

const suite = existsSync(WASM) ? describe : describe.skip;
suite("embeds + Components V2", () => {
  beforeAll(async () => { await initMarkdown(readFileSync(WASM)); });

  it("renders a rich embed with the client's DOM and classes", () => {
    const { container } = render(
      <Embed embed={{
        type: "rich", color: 0x5865f2, title: "T", url: "https://discord.com", description: "**d**",
        author: { name: "A" }, provider: { name: "P" }, footer: { text: "F" }, timestamp: new Date().toISOString(),
        fields: [{ name: "a", value: "1", inline: true }, { name: "b", value: "2", inline: true }, { name: "c", value: "3" }],
        thumbnail: { url: "https://x.test/t.png", width: 200, height: 200 },
      }} />,
    );
    const article = container.querySelector("article.embedFull_XyW1ZT.embed_XyW1ZT.markup_ku1OHH") as HTMLElement;
    expect(article.style.borderLeftColor).toBe("rgb(88, 101, 242)");
    expect(container.querySelector(".gridContainer_XyW1ZT > .grid_XyW1ZT.hasThumbnail_XyW1ZT")).not.toBeNull();
    const cols = [...container.querySelectorAll(".embedField_XyW1ZT")].map((f) => (f as HTMLElement).style.gridColumn);
    expect(cols).toEqual(["1 / 7", "7 / 13", "1 / 13"]);
    expect(container.querySelector(".embedFooterSeparator_XyW1ZT")?.textContent).toBe("•");
    expect(container.querySelector(".embedFooterText_XyW1ZT")?.textContent).not.toContain("Today at");
    expect(container.querySelector(".embedDescription_XyW1ZT strong")?.textContent).toBe("d");
  });

  it("does not crash on a non-ISO embed timestamp", () => {
    const { container } = render(<Embed embed={{ type: "rich", title: "t", footer: { text: "f" }, timestamp: "10:21 AM" }} />);
    expect(container.querySelector(".embedFooterText_XyW1ZT")?.textContent).toBe("f•10:21 AM");
  });

  it("image-only embeds render inline with no card", () => {
    const { container } = render(<Embed embed={{ type: "image", url: "https://x.test", image: img(1) }} />);
    expect(container.querySelector(".inlineMediaEmbed_XyW1ZT")).not.toBeNull();
    expect(container.querySelector("article")).toBeNull();
  });

  it("lays out media mosaics like the client", () => {
    const layout = (n: number) => render(<MediaMosaic items={Array.from({ length: n }, (_, i) => img(i))} />).container;
    expect(layout(1).querySelector(".oneByOneGridSingle_idVBIj")).not.toBeNull();
    expect(layout(2).querySelector(".oneByTwoGrid_idVBIj")).not.toBeNull();
    expect(layout(3).querySelector(".oneByTwoLayoutThreeGrid_idVBIj")).not.toBeNull();
    expect(layout(4).querySelector(".twoByTwoGrid_idVBIj")).not.toBeNull();
    const seven = layout(7);
    expect(seven.querySelectorAll(".oneByOneGridMosaic_idVBIj").length).toBe(1);
    expect(seven.querySelector(".threeByThreeGrid_idVBIj")?.children.length).toBe(6);
  });

  it("renders Components V2 with Container accent, Section, Separator and buttons", () => {
    const components: ApiComponent[] = [{
      type: 17, accent_color: 0x57f287,
      components: [
        { type: 9, components: [{ type: 10, content: "# hi" }], accessory: { type: 2, style: 3, label: "Go" } },
        { type: 14, divider: true, spacing: 2 },
        { type: 1, components: [{ type: 2, style: 1, label: "A" }, { type: 2, style: 5, label: "B", url: "https://discord.com" }, { type: 2, style: 4, label: "C", disabled: true }] },
      ],
    }];
    const { container } = render(<MessageComponents components={components} />);
    expect(container.querySelector(".container_uEFz2z.isComponentsV2_uEFz2z")).not.toBeNull();
    const box = container.querySelector(".container_rc97-L.withAccentColor_rc97-L") as HTMLElement;
    expect(box.style.getPropertyValue("--__accent-color")).toBe("#57f287");
    expect(container.querySelector(".section_5m-AKz .textChildren_5m-AKz.verticallyCenterAlign_5m-AKz")).not.toBeNull();
    expect(container.querySelector(".root_KNAhcP.sizeReduced_KNAhcP.markdownContainer_UknCYp, .markdownContainer_UknCYp.root_KNAhcP")).not.toBeNull();
    expect(container.querySelector(".divider_pdtj88.spacingLarge_pdtj88")).not.toBeNull();
    const btns = [...container.querySelectorAll("button.button_9OQtot")];
    expect(btns.map((b) => b.className.match(/color\w+_9OQtot/)?.[0])).toEqual(["colorGreen_9OQtot", "colorBrand_9OQtot", "colorPrimary_9OQtot", "colorRed_9OQtot"]);
    expect(btns[2].getAttribute("role")).toBe("link");
    expect((btns[3] as HTMLButtonElement).disabled).toBe(true);
  });

  it("legacy (non-V2) component messages get no V2 wrapper class", () => {
    const { container } = render(<MessageComponents components={[{ type: 1, components: [{ type: 2, style: 1, label: "A" }] }]} />);
    expect(container.querySelector(".isComponentsV2_uEFz2z")).toBeNull();
    expect(container.querySelector(".container_J1RNcC .children_J1RNcC")).not.toBeNull();
  });

  it("MessageItem puts embeds/components in the client's accessories container", () => {
    const { container } = render(<MessageItem author="Bot" embeds={[{ type: "rich", title: "x" }]} components={[{ type: 10, content: "v2" }]} />);
    const acc = container.querySelector(".container_YUQhib");
    expect(acc?.querySelector("article.embedFull_XyW1ZT")).not.toBeNull();
    expect(acc?.querySelector(".isComponentsV2_uEFz2z")).not.toBeNull();
  });
});
