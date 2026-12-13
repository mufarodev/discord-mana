import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  ActionSheet,
  AlertModal,
  AvatarPile,
  BottomSheet,
  Coachmark,
  FloatingActionButton,
  FloatingTabBar,
  GuildIconPile,
  MobileChatInput,
  MobileDrawer,
  MobileTableRow,
  NavigationStack,
  NavigatorHeader,
  SegmentedControl,
  SplitTextInput,
  StepModal,
  TableCheckboxRow,
  TableRadioGroup,
  TableRadioRow,
  TableRowGroup,
  TableSliderRow,
  TableSwitchRow,
  TwinButtons,
} from "../mobile";

describe("Mana Mobile Web React components", () => {
  it("renders BottomSheet and dismisses on backdrop click", () => {
    const onClose = vi.fn();
    const { container } = render(
      <BottomSheet open contained title="Phoenix Build Active" onClose={onClose}>
        <p>Sheet content</p>
      </BottomSheet>,
    );
    expect(screen.getByText("Phoenix Build Active")).toBeTruthy();
    expect(screen.getByText("Sheet content")).toBeTruthy();
    fireEvent.click(container.querySelector(".mana-sheet-backdrop")!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders ActionSheet quick reactions and action rows", () => {
    const onPress = vi.fn();
    const onReact = vi.fn();
    const onClose = vi.fn();
    render(
      <ActionSheet
        open
        contained
        onClose={onClose}
        reactions={[{ id: "fire", label: "Fire", content: "🔥", onPress: onReact }]}
        actions={[{ id: "copy", label: "Copy Text", onPress }]}
      />,
    );
    fireEvent.click(screen.getByLabelText("Fire"));
    expect(onReact).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("menuitem", { name: "Copy Text" }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("supports TableRowGroup, Switch/Checkbox/Radio/Slider rows", () => {
    const onSwitch = vi.fn();
    const onRadio = vi.fn();
    render(
      <>
        <TableRowGroup title="Preferences">
          <MobileTableRow label="Profile" trailingText="Online" arrow onPress={() => {}} />
          <TableSwitchRow label="Notifications" onChange={onSwitch} />
          <TableCheckboxRow label="Noise Suppression" />
          <TableSliderRow label="Volume" defaultValue={65} />
        </TableRowGroup>
        <TableRadioGroup title="Alerts" defaultValue="all" onChange={onRadio}>
          <TableRadioRow value="all" label="All Messages" />
          <TableRadioRow value="mentions" label="Only @mentions" />
        </TableRadioGroup>
      </>,
    );
    fireEvent.click(screen.getByRole("switch"));
    expect(onSwitch).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getByRole("radio", { name: "Only @mentions" }));
    expect(onRadio).toHaveBeenCalledWith("mentions");
  });

  it("handles SegmentedControl selection and keyboard navigation", () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        items={[
          { id: "a", label: "Members" },
          { id: "b", label: "Roles" },
          { id: "c", label: "Bans" },
        ]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("tab", { name: "Roles" }));
    expect(onChange).toHaveBeenCalledWith("b");
    fireEvent.keyDown(screen.getByRole("tablist"), { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith("c");
  });

  it("renders SplitTextInput with a pressable leading segment and reports changes", () => {
    const onChange = vi.fn();
    const onLeadingPress = vi.fn();
    render(<SplitTextInput leadingText="+1" onLeadingPress={onLeadingPress} onChange={onChange} aria-label="Phone" />);
    fireEvent.click(screen.getByText("+1"));
    expect(onLeadingPress).toHaveBeenCalledTimes(1);
    fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "5551234" } });
    expect(onChange).toHaveBeenCalledWith("5551234");
  });

  it("renders MobileDrawer, FloatingTabBar, NavigatorHeader, FAB, TwinButtons, Piles, Coachmark, AlertModal, StepModal & MobileChatInput", () => {
    const onSend = vi.fn();
    const onBack = vi.fn();
    const onDrawerChange = vi.fn();
    const { container } = render(
      <MobileDrawer open onOpenChange={onDrawerChange} drawer={<div>Drawer Nav</div>}>
        <NavigatorHeader title="#general" backBadge={99} onBack={onBack} />
        <FloatingTabBar
          items={[
            { id: "quests", label: "Quests", icon: <span>Q</span>, unread: true },
            { id: "settings", label: "Settings", icon: <span>S</span> },
          ]}
        />
        <FloatingActionButton label="Compose" />
        <TwinButtons>
          <button type="button">One</button>
          <button type="button">Two</button>
        </TwinButtons>
        <AvatarPile
          items={[
            { id: "1", name: "Alice" },
            { id: "2", name: "Bob" },
            { id: "3", name: "Cara" },
          ]}
          max={2}
        />
        <GuildIconPile items={[{ id: "g1", name: "Mana" }]} />
        <Coachmark title="Tip" body="Swipe right" />
        <MobileChatInput onSend={onSend} />
        <AlertModal open contained title="You own servers!" />
        <StepModal open contained steps={[{ id: "1", title: "Step 1", content: <span>Hi</span> }]} />
      </MobileDrawer>,
    );

    fireEvent.click(screen.getByLabelText("Back"));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".mana-nav-header-badge")?.textContent).toBe("99");
    expect(container.querySelector(".mana-pile-overflow")?.textContent).toBe("+1");
    expect(container.querySelector('[data-mana-component="bottom-tab-bar"]')?.getAttribute("data-variant")).toBe("floating");

    fireEvent.click(container.querySelector(".mana-mobile-drawer-scrim")!);
    expect(onDrawerChange).toHaveBeenCalledWith(false);

    const input = screen.getByPlaceholderText("Message #general");
    fireEvent.change(input, { target: { value: "Hello mobile!" } });
    fireEvent.click(screen.getByLabelText("Send message"));
    expect(onSend).toHaveBeenCalledWith("Hello mobile!");
  });

  it("pushes and pops pages in NavigationStack with parallax layer state", () => {
    const { container } = render(
      <NavigationStack
        initialScreen="root"
        screens={{
          root: {
            title: "Settings",
            render: (_p, nav) => (
              <button type="button" onClick={() => nav.push("account")}>
                Open Account
              </button>
            ),
          },
          account: {
            title: "Account",
            render: (_p, nav) => (
              <button type="button" onClick={() => nav.push("security")}>
                Security
              </button>
            ),
          },
          security: {
            title: "Security",
            render: (_p, nav) => (
              <button type="button" onClick={() => nav.popToRoot()}>
                Home
              </button>
            ),
          },
        }}
      />,
    );

    expect(screen.getByText("Settings")).toBeTruthy();
    fireEvent.click(screen.getByText("Open Account"));
    expect(screen.getByText("Account")).toBeTruthy();

    const screens = container.querySelectorAll('[data-mana-component="navigator-screen"]');
    expect(screens.length).toBe(2);
    expect(screens[0].getAttribute("data-layer")).toBe("under");
    expect(screens[1].getAttribute("data-layer")).toBe("top");
    expect(screens[1].getAttribute("data-has-shadow")).toBe("true");
    const topNodeBeforePop = screens[1];

    fireEvent.click(screen.getByLabelText("Back"));
    const afterPop = container.querySelectorAll('[data-mana-component="navigator-screen"]');
    expect(afterPop[0].getAttribute("data-layer")).toBe("top");
    expect(afterPop[1].getAttribute("data-layer")).toBe("exiting");
    // Exiting screen must reuse the exact same DOM node (no remount/flash on pop).
    expect(afterPop[1]).toBe(topNodeBeforePop);
  });
});
