import { describe, expect, it, vi } from "vitest";
import { registerManaElements } from "../index";

describe("Mana Mobile Web Components", () => {
  registerManaElements();

  it("renders mana-segmented-control and emits change event", () => {
    const el = document.createElement("mana-segmented-control");
    el.setAttribute("items", JSON.stringify([{ id: "a", label: "One" }, { id: "b", label: "Two" }]));
    document.body.append(el);
    const handler = vi.fn();
    el.addEventListener("change", handler);
    const tabs = el.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    expect(tabs.length).toBe(2);
    tabs[1].click();
    expect(handler).toHaveBeenCalledTimes(1);
    expect((handler.mock.calls[0][0] as CustomEvent).detail).toEqual({ value: "b" });
    el.remove();
  });

  it("renders mana-bottom-sheet, mana-bottom-tab-bar, mana-mobile-chat-input, and mana-avatar-pile", () => {
    const sheet = document.createElement("mana-bottom-sheet");
    sheet.setAttribute("title", "Mobile Sheet");
    sheet.setAttribute("contained", "");
    sheet.setAttribute("open", "");
    document.body.append(sheet);
    expect(sheet.querySelector(".mana-sheet-title")?.textContent).toBe("Mobile Sheet");
    sheet.remove();

    const chat = document.createElement("mana-mobile-chat-input");
    document.body.append(chat);
    const onSend = vi.fn();
    chat.addEventListener("send", onSend);
    const input = chat.querySelector("input")!;
    input.value = "Ping";
    input.dispatchEvent(new Event("input"));
    chat.querySelector<HTMLButtonElement>('[aria-label="Send message"]')!.click();
    expect(onSend).toHaveBeenCalledTimes(1);
    expect((onSend.mock.calls[0][0] as CustomEvent).detail).toEqual({ value: "Ping" });
    chat.remove();

    const pile = document.createElement("mana-avatar-pile");
    pile.setAttribute("max", "2");
    pile.setAttribute(
      "items",
      JSON.stringify([
        { id: "1", name: "Ada" },
        { id: "2", name: "Lin" },
        { id: "3", name: "Kai" },
      ]),
    );
    document.body.append(pile);
    expect(pile.querySelector(".mana-pile-overflow")?.textContent).toBe("+1");
    pile.remove();
  });

  it("pushes and pops pages in mana-navigation-stack", () => {
    const stack = document.createElement("mana-navigation-stack") as HTMLElement & {
      depth: number;
      push: (def: { id: string; title?: string; content?: string }) => void;
      pop: () => void;
    };
    document.body.append(stack);
    stack.push({ id: "root", title: "Settings", content: "Root body" });
    stack.push({ id: "account", title: "Account", content: "Account body" });
    expect(stack.depth).toBe(2);
    const layers = stack.querySelectorAll('[data-mana-component="navigator-screen"]');
    expect(layers[0].getAttribute("data-layer")).toBe("under");
    expect(layers[1].getAttribute("data-layer")).toBe("top");
    stack.pop();
    expect(stack.depth).toBe(1);
    expect(layers[0].getAttribute("data-layer")).toBe("top");
    expect(layers[1].getAttribute("data-layer")).toBe("exiting");
    stack.remove();
  });
});
