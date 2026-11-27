import { describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@testing-library/svelte";
import {
  ActionSheet,
  AvatarPile,
  BottomSheet,
  BottomTabBar,
  FloatingActionButton,
  MobileChatInput,
  NavigatorHeader,
  SegmentedControl,
  SplitTextInput,
  TableRadioGroup,
  TableSwitchRow,
} from "../lib/mobile/index.js";

describe("Native Svelte 5 Mobile Components", () => {
  it("renders BottomSheet and closes on backdrop click", async () => {
    const onclose = vi.fn();
    const { container, getByText } = render(BottomSheet, {
      props: { open: true, contained: true, title: "Svelte Sheet", onclose },
    });
    expect(getByText("Svelte Sheet")).toBeTruthy();
    await fireEvent.click(container.querySelector(".mana-sheet-backdrop")!);
    expect(onclose).toHaveBeenCalledTimes(1);
  });

  it("renders ActionSheet and emits onaction", async () => {
    const onaction = vi.fn();
    const { getByRole } = render(ActionSheet, {
      props: {
        open: true,
        contained: true,
        title: "Actions",
        actions: [{ id: "pin", label: "Pin Message" }],
        onaction,
      },
    });
    await fireEvent.click(getByRole("menuitem", { name: "Pin Message" }));
    expect(onaction).toHaveBeenCalledWith({ id: "pin", label: "Pin Message" });
  });

  it("handles SegmentedControl, TableSwitchRow, TableRadioGroup, BottomTabBar, NavigatorHeader, FAB, SplitTextInput, AvatarPile, MobileChatInput", async () => {
    const onSeg = vi.fn();
    const seg = render(SegmentedControl, {
      props: {
        items: [
          { id: "a", label: "Alpha" },
          { id: "b", label: "Beta" },
        ],
        onchange: onSeg,
      },
    });
    await fireEvent.click(seg.getByRole("tab", { name: "Beta" }));
    expect(onSeg).toHaveBeenCalledWith("b");

    const onSwitch = vi.fn();
    const sw = render(TableSwitchRow, { props: { label: "Haptics", onchange: onSwitch } });
    await fireEvent.click(sw.getByRole("switch"));
    expect(onSwitch).toHaveBeenCalledWith(true);

    const onRadio = vi.fn();
    const radio = render(TableRadioGroup, {
      props: {
        options: [
          { value: "x", label: "Option X" },
          { value: "y", label: "Option Y" },
        ],
        value: "x",
        onchange: onRadio,
      },
    });
    await fireEvent.click(radio.getByRole("radio", { name: "Option Y" }));
    expect(onRadio).toHaveBeenCalledWith("y");

    const onSend = vi.fn();
    const chat = render(MobileChatInput, { props: { onsend: onSend } });
    const input = chat.getByPlaceholderText("Message #general");
    await fireEvent.input(input, { target: { value: "Svelte mobile!" } });
    await fireEvent.click(chat.getByLabelText("Send message"));
    expect(onSend).toHaveBeenCalledWith("Svelte mobile!");

    const pile = render(AvatarPile, {
      props: {
        max: 2,
        items: [
          { id: "1", name: "A" },
          { id: "2", name: "B" },
          { id: "3", name: "C" },
        ],
      },
    });
    expect(pile.container.querySelector(".mana-pile-overflow")?.textContent).toBe("+1");

    const onBack = vi.fn();
    const nav = render(NavigatorHeader, { props: { title: "Settings", onback: onBack } });
    await fireEvent.click(nav.getByLabelText("Back"));
    expect(onBack).toHaveBeenCalledTimes(1);

    const onTab = vi.fn();
    const tabs = render(BottomTabBar, {
      props: {
        items: [
          { id: "home", label: "Home" },
          { id: "you", label: "You", badgeCount: 2 },
        ],
        onselect: onTab,
      },
    });
    await fireEvent.click(tabs.getByRole("tab", { name: /You/ }));
    expect(onTab).toHaveBeenCalledWith("you");

    const fab = render(FloatingActionButton, { props: { label: "New Chat" } });
    expect(fab.getByRole("button", { name: "New Chat" })).toBeTruthy();

    const onChange = vi.fn();
    const split = render(SplitTextInput, { props: { leadingText: "+1", label: "Phone", onchange: onChange } });
    expect(split.container.querySelector(".mana-split-input-leading")?.textContent).toBe("+1");
    await fireEvent.input(split.getByLabelText("Phone"), { target: { value: "5551234" } });
    expect(onChange).toHaveBeenCalledWith("5551234");
  });
});
