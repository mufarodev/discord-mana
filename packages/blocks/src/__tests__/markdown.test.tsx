import React from "react";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Markdown, MessageItem, MESSAGE_SYNTAX, SyntaxFlags, initMarkdown, isJumboable, parseMarkdown, type MdNode } from "../index";

const WASM = resolve("packages/blocks/assets/discord_markdown_wasm_bg.wasm");
const suite = existsSync(WASM) ? describe : describe.skip;

suite("Discord markdown (discord_markdown_wasm)", () => {
  beforeAll(async () => { await initMarkdown(readFileSync(WASM)); });
  const ctx = { users: { "1": { name: "Mufaro", color: "#c58af9" } }, roles: { "10": { name: "Core Team", color: 0x5865f2 } }, channels: { "100": { name: "general" } } };

  it("parses Discord's node types", () => {
    const ast = parseMarkdown("# h\n**b** *i* ||s|| <@1> <#100> <t:1700000000:R> `c`\n> q\n- a\n-# sub", MESSAGE_SYNTAX) as MdNode[];
    const types = JSON.stringify(ast, (_k, v) => (typeof v === "bigint" ? String(v) : v));
    for (const t of ["heading", "bold", "italic", "spoiler", "mention", "timestamp", "code", "quote", "list", "subtext"]) expect(types).toContain(`"type":"${t}"`);
  });

  it("honours the syntax bitmask", () => {
    const off = JSON.stringify(parseMarkdown("**b** ||s||", MESSAGE_SYNTAX & ~SyntaxFlags.SPOILER));
    expect(off).not.toContain('"spoiler"');
    expect(off).toContain('"bold"');
  });

  it("renders mentions, formatting and code with the client's classes", () => {
    const { container } = render(<Markdown content={"**bold** *it* <@1> <@&10> <#100> `code`\n```ts\nconst a = 1\n```"} {...ctx} />);
    expect(container.querySelector(".markup_ku1OHH strong")?.textContent).toBe("bold");
    const mentions = [...container.querySelectorAll(".mention")].map((m) => m.textContent);
    expect(mentions).toEqual(["@Mufaro", "@Core Team", "general"]);
    expect(container.querySelector("code.inline")?.textContent).toBe("code");
    expect(container.querySelector("pre .codeContainer_ku1OHH code.hljs")).not.toBeNull();
  });

  it("spoilers hide until clicked", () => {
    render(<Markdown content="a ||secret||" />);
    const btn = screen.getByRole("button", { name: "Spoiler" });
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(btn);
    expect(screen.queryByRole("button", { name: "Spoiler" })).toBeNull();
    expect(screen.getByText("secret")).toBeTruthy();
  });

  it("only allows safe link protocols", () => {
    const { container } = render(<Markdown content="[ok](https://discord.com) [bad](javascript:alert(1))" />);
    const hrefs = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(["https://discord.com/"]);
  });

  it("jumbos emoji-only messages", () => {
    expect(isJumboable(parseMarkdown("🎉🎉", MESSAGE_SYNTAX))).toBe(true);
    expect(isJumboable(parseMarkdown("hi 🎉", MESSAGE_SYNTAX))).toBe(false);
  });

  it("MessageItem renders Discord's message DOM with markdown content", () => {
    const { container } = render(<MessageItem author="Nadia" timestamp="Today at 1:00 PM" content="**hi** <@1>" markdown={ctx} />);
    expect(container.querySelector(".wrapper_2i8Bfm.cozy_2i8Bfm .contents_2i8Bfm h3.header_2i8Bfm")).not.toBeNull();
    expect(container.querySelector(".markup_ku1OHH.messageContent_2i8Bfm strong")?.textContent).toBe("hi");
  });

  it("shows a Mana Tooltip when hovering a Discord timestamp", () => {
    const { container } = render(<Markdown content="Launch <t:1700000000:R>" />);
    const ts = container.querySelector(".timestamp_ku1OHH") as HTMLElement;
    expect(ts).not.toBeNull();
    expect(ts.getAttribute("title")).toBeNull();
    fireEvent.mouseEnter(ts.parentElement!);
    const tip = screen.getByRole("tooltip", { hidden: true });
    expect(tip.textContent).toContain("2023");
  });
});
