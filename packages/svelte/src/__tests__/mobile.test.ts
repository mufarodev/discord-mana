import { describe, expect, it, vi } from "vitest";
import { createRawSnippet, tick } from "svelte";
import { fireEvent, render } from "@testing-library/svelte";
import {
  ActionSheet,
  AvatarPile,
  BottomSheet,
  BottomTabBar,
  FloatingActionButton,
  MobileChatInput,
  NavigationStack,
  NavigatorHeader,
  SegmentedControl,
  SplitTextInput,
  TableRadioGroup,
  TableSwitchRow,
  type NavigationStackContext,
  type NavigationStackEntry,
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

  it("NavigationStack swipe-back keeps exiting DOM node, keeps back button, and transitions to translateX(100%)", async () => {
    let navCtx: NavigationStackContext | null = null;
    const screenSnippet = createRawSnippet<[() => NavigationStackEntry, () => NavigationStackContext]>((getEntry, getCtx) => ({
      render: () => `<div class="test-screen">${getEntry().id}</div>`,
      setup: () => {
        navCtx = getCtx();
      },
    }));

    const { container } = render(NavigationStack, {
      props: {
        initialScreen: "home",
        initialTitle: "Home",
        gestureResponseDistance: Infinity,
        screen: screenSnippet,
      },
    });

    navCtx!.push("details", undefined, { title: "Details" });
    await tick();

    const root = container.querySelector<HTMLElement>('[data-mana-component="navigation-stack"]')!;
    vi.spyOn(root, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 400,
      bottom: 800,
      width: 400,
      height: 800,
      toJSON: () => ({}),
    });

    const beforeScreens = container.querySelectorAll<HTMLElement>('[data-mana-component="navigator-screen"]');
    expect(beforeScreens.length).toBe(2);
    const underNode = beforeScreens[0];
    const topNode = beforeScreens[1];
    expect(topNode.querySelector('button[aria-label="Back"]')).toBeTruthy();

    // Simulate a left-to-right swipe past the pop threshold
    const makePointer = (type: string, clientX: number, clientY: number) =>
      Object.assign(new MouseEvent(type, { clientX, clientY, button: 0, bubbles: true }), { pointerId: 1 });
    fireEvent(root, makePointer("pointerdown", 60, 200));
    fireEvent(root, makePointer("pointermove", 260, 200));
    await tick();
    expect(topNode.style.transform).toBe("translateX(50%)");

    fireEvent(root, makePointer("pointerup", 260, 200));
    await tick();

    const afterScreens = container.querySelectorAll<HTMLElement>('[data-mana-component="navigator-screen"]');
    expect(afterScreens.length).toBe(2);
    expect(afterScreens[0]).toBe(underNode);
    expect(afterScreens[1]).toBe(topNode);
    expect(afterScreens[1].getAttribute("data-layer")).toBe("exiting");
    // Must stay at translateX(100%) (not reverted to "" / translateX(0)) and keep its back button
    expect(afterScreens[1].style.transform).toBe("translateX(100%)");
    expect(afterScreens[1].style.transition).toContain("transform 360ms linear(");
    expect(afterScreens[1].querySelector('button[aria-label="Back"]')).toBeTruthy();
    // Returning under screen must settle in lockstep
    expect(afterScreens[0].style.transform).toBe("translateX(0%)");
    expect(afterScreens[0].style.transition).toBe(afterScreens[1].style.transition);

    // Completing transition removes the exiting screen cleanly
    const ev = new Event("transitionend") as TransitionEvent;
    Object.defineProperty(ev, "propertyName", { value: "transform" });
    afterScreens[1].dispatchEvent(ev);
    await tick();
    expect(container.querySelectorAll('[data-mana-component="navigator-screen"]').length).toBe(1);
  });
});
