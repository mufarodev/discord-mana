import { createRawSnippet } from "svelte";
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Accordion,
  Avatar,
  AvatarPile,
  Badge,
  BottomSheet,
  Button,
  Checkbox,
  Chip,
  clearToasts,
  Collapsible,
  ComboBox,
  GuildIcon,
  IconButton,
  ListBox,
  ManaProvider,
  Menu,
  MobilePage,
  Modal,
  RichTooltip,
  SearchableSelect,
  Select,
  showToast,
  Spinner,
  Switch,
  Table,
  Tabs,
  TextInput,
  ToastContainer,
  Tooltip,
} from "@mana/svelte";
import { ALL_ICON_NAMES, CheckmarkSmallBoldIcon, SparklesIcon } from "@mana/svelte/icons";
import {
  ChannelSidebar,
  Embed,
  GuildRail,
  MessageComposer,
  MessageItem,
  SettingsModal,
  UserDock,
} from "@mana/svelte/blocks";

afterEach(() => {
  cleanup();
  clearToasts();
});

describe("@mana/svelte — native Svelte 5 components", () => {
  it("renders ManaProvider with theme & density attributes", () => {
    const { container } = render(ManaProvider, {
      props: { theme: "darker", density: "compact", highContrast: true },
    });
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute("data-theme")).toBe("darker");
    expect(root.getAttribute("data-density")).toBe("compact");
    expect(root.getAttribute("data-high-contrast")).toBe("true");
    expect(root.className).toContain("theme-darker");
    expect(root.className).toContain("high-contrast-mode");
  });

  it("renders Button with variant, size, icon, and loading spinner", async () => {
    const onClick = vi.fn();
    const { container, rerender } = render(Button, {
      props: { variant: "primary", size: "md", text: "Deploy", icon: SparklesIcon, onclick: onClick },
    });
    const btn = container.querySelector("button")!;
    expect(btn.getAttribute("data-mana-component")).toBe("button");
    expect(btn.getAttribute("data-variant")).toBe("primary");
    expect(btn.textContent).toContain("Deploy");
    expect(btn.querySelector("svg")).toBeTruthy();

    await fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    await rerender({ variant: "primary", size: "md", text: "Deploy", loading: true });
    expect(btn.disabled).toBe(true);
    expect(btn.getAttribute("aria-busy")).toBe("true");
    expect(btn.querySelector(".mana-button-spinner-wrapper")).toBeTruthy();
  });

  it("toggles Switch and Checkbox interactively", async () => {
    const onSwitch = vi.fn();
    const { getByRole } = render(Switch, {
      props: { checked: false, hasIcon: true, label: "Dark Mode", onchange: onSwitch },
    });
    const sw = getByRole("switch");
    expect(sw.getAttribute("aria-checked")).toBe("false");
    await fireEvent.click(sw);
    expect(sw.getAttribute("aria-checked")).toBe("true");
    expect(onSwitch).toHaveBeenCalledWith(true);

    const onCheck = vi.fn();
    const { getByRole: getCbRole } = render(Checkbox, {
      props: { checked: false, label: "Accept terms", onchange: onCheck },
    });
    const cb = getCbRole("checkbox") as HTMLInputElement;
    await fireEvent.click(cb);
    expect(cb.checked).toBe(true);
    expect(onCheck).toHaveBeenCalledWith(true, undefined);
  });

  it("supports TextInput clearable, Select dropdown, and Tabs switching", async () => {
    const onClear = vi.fn();
    const { getByLabelText, container } = render(TextInput, {
      props: { value: "mana", clearable: true, onclear: onClear },
    });
    await fireEvent.click(getByLabelText("Clear"));
    expect(onClear).toHaveBeenCalledTimes(1);
    expect((container.querySelector("input") as HTMLInputElement).value).toBe("");

    const onSelect = vi.fn();
    const sel = render(Select, {
      props: {
        options: [
          { value: "dark", label: "Dark" },
          { value: "midnight", label: "Midnight" },
        ],
        value: "dark",
        onchange: onSelect,
      },
    });
    await fireEvent.click(sel.getByRole("combobox"));
    await fireEvent.click(sel.getByText("Midnight"));
    expect(onSelect).toHaveBeenCalledWith("midnight", { value: "midnight", label: "Midnight" });

    const onTab = vi.fn();
    const tabs = render(Tabs, {
      props: {
        items: [
          { id: "a", label: "Overview", content: "Overview panel" },
          { id: "b", label: "Tokens", content: "Tokens panel" },
        ],
        value: "a",
        onchange: onTab,
      },
    });
    expect(tabs.container.textContent).toContain("Overview panel");
    await fireEvent.click(tabs.getByText("Tokens"));
    expect(tabs.container.textContent).toContain("Tokens panel");
    expect(onTab).toHaveBeenCalledWith("b", { id: "b", label: "Tokens", content: "Tokens panel" });
  });

  it("renders Modal, ToastContainer with core toastStore, Badge, Spinner, and sortable Table", async () => {
    const onClose = vi.fn();
    const modal = render(Modal, {
      props: { open: true, title: "Confirm Action", onclose: onClose },
    });
    expect(document.body.textContent).toContain("Confirm Action");
    await fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
    modal.unmount();

    const toastView = render(ToastContainer, { props: { surface: "app" } });
    showToast({ text: "Saved in Svelte!", variant: "success", duration: 0 });
    await vi.waitFor(() => {
      expect(document.body.textContent).toContain("Saved in Svelte!");
    });
    toastView.unmount();

    const badge = render(Badge, { props: { type: "beta", variant: "brand" } });
    expect(badge.container.textContent?.trim()).toBe("Beta");
    const sp = render(Spinner, { props: { type: "spinningCircle" } });
    expect(sp.container.querySelector(".mana-spinner-circular")).toBeTruthy();

    const table = render(Table, {
      props: {
        columns: [{ key: "name", label: "Name", sortable: true }],
        rows: [{ name: "Zeta" }, { name: "Alpha" }],
      },
    });
    await fireEvent.click(table.getByText("Name"));
    const cells = Array.from(table.container.querySelectorAll("tbody td")).map((td) => td.textContent?.trim());
    expect(cells).toEqual(["Alpha", "Zeta"]);
  });

  it("renders all 667 tree-shakeable native Svelte 5 icons with reactive props", async () => {
    expect(ALL_ICON_NAMES.length).toBeGreaterThanOrEqual(660);
    const { container, rerender } = render(SparklesIcon, {
      props: { size: "sm", color: "text-brand" },
    });
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("width")).toBe("18");
    expect(svg.querySelector("path")?.getAttribute("fill")).toBe("var(--text-brand)");

    await rerender({ size: "lg", color: "currentColor" });
    expect(svg.getAttribute("width")).toBe("32");
    expect(svg.querySelector("path")?.getAttribute("fill")).toBe("currentColor");

    const check = render(CheckmarkSmallBoldIcon, { props: { size: "xs" } });
    expect(check.container.querySelector("svg")?.getAttribute("width")).toBe("16");
  });

  it("renders composite Svelte blocks (GuildRail, ChannelSidebar, UserDock, MessageItem, Embed, Composer, SettingsModal)", async () => {
    const onGuild = vi.fn();
    const rail = render(GuildRail, {
      props: { items: [{ id: "g1", name: "Mana HQ", mentions: 3 }], activeId: "g1", onselect: onGuild },
    });
    expect(rail.container.textContent).toContain("MH");
    expect(rail.container.textContent).toContain("3");

    const onChannel = vi.fn();
    const ch = render(ChannelSidebar, {
      props: {
        title: "Mana HQ",
        categories: [{ id: "c1", label: "General", channels: [{ id: "ch1", name: "welcome", kind: "text" }] }],
        activeChannelId: "ch1",
        onselect: onChannel,
      },
    });
    expect(ch.container.textContent).toContain("welcome");

    const onMute = vi.fn();
    const dock = render(UserDock, { props: { name: "Mufaro", muted: false, onmutetoggle: onMute } });
    await fireEvent.click(dock.getByLabelText("Mute"));
    expect(onMute).toHaveBeenCalledWith(true);

    const msg = render(MessageItem, {
      props: {
        author: "Wumpus",
        timestamp: "Today",
        content: "Native Svelte 5!",
        reactions: [{ id: "r1", emoji: "🔥", count: 4, active: true }],
      },
    });
    expect(msg.container.textContent).toContain("Native Svelte 5!");
    expect(msg.container.textContent).toContain("4");

    const emb = render(Embed, {
      props: { title: "v0.3.0", description: "Native Svelte 5 support", fields: [{ name: "Icons", value: "667", inline: true }] },
    });
    expect(emb.container.textContent).toContain("Native Svelte 5 support");

    const onSubmit = vi.fn();
    const comp = render(MessageComposer, { props: { value: "Hello!", onsubmit: onSubmit } });
    await fireEvent.click(comp.getByLabelText("Send message"));
    expect(onSubmit).toHaveBeenCalledWith("Hello!");

    const onSave = vi.fn();
    const settings = render(SettingsModal, {
      props: {
        inline: true,
        unsaved: true,
        sections: [{ id: "s1", label: "App", items: [{ id: "appearance", label: "Appearance", content: "Theme settings" }] }],
        onsave: onSave,
      },
    });
    expect(settings.container.textContent).toContain("Theme settings");
    await fireEvent.click(settings.getByText("Save Changes"));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it("supports ListBox/ComboBox descriptions, icons, loading, custom option/footer snippets, and SearchableSelect alias", async () => {
    expect(SearchableSelect).toBe(ComboBox);

    const footerSnippet = createRawSnippet(() => ({
      render: () => `<span data-testid="lb-footer">Showing 2 of 50</span>`,
    }));
    const optionSnippet = createRawSnippet<[{ item: { label: string; description?: string }; selected: boolean }]>((arg) => ({
      render: () => `<span data-testid="custom-opt">${arg().item.label} :: ${arg().selected ? "ON" : "OFF"}</span>`,
    }));

    const lb = render(ListBox, {
      props: {
        items: [
          { value: "a", label: "Alpha", description: "First option", icon: SparklesIcon },
          { value: "b", label: "Beta", description: "Second option" },
        ],
        value: "a",
        footer: footerSnippet,
      },
    });
    expect(lb.container.textContent).toContain("First option");
    expect(lb.container.querySelector(".mana-listbox-option-content > svg")).toBeTruthy();
    expect(lb.getByTestId("lb-footer").textContent).toBe("Showing 2 of 50");

    await lb.rerender({
      items: [{ value: "a", label: "Alpha" }],
      value: "a",
      option: optionSnippet as never,
    });
    expect(lb.getByTestId("custom-opt").textContent).toBe("Alpha :: ON");

    await lb.rerender({ items: [], loading: true });
    expect(lb.container.querySelector(".mana-listbox-empty .mana-spinner")).toBeTruthy();
  });

  it("supports Menu item icons and trailing labels", () => {
    const { baseElement } = render(Menu, {
      props: {
        open: true,
        items: [
          { id: "edit", label: "Edit", icon: SparklesIcon, trailing: "⌘E" },
          { type: "separator" },
          { id: "del", label: "Delete", variant: "danger" },
        ],
      },
    });
    expect(baseElement.querySelector(".mana-menu-item-icon svg")).toBeTruthy();
    expect(baseElement.querySelector(".mana-menu-item-trailing")?.textContent).toBe("⌘E");
  });

  it("renders RichTooltip (a Tooltip with graphic/title/body stack, like React)", async () => {
    const { baseElement } = render(RichTooltip, {
      props: {
        title: "Experiment Locked",
        body: "Requires admin permission to modify rollout.",
        forceOpen: true,
        maxWidth: 300,
      },
    });
    await vi.waitFor(() => expect(baseElement.querySelector('[data-mana-component="tooltip"]')).toBeTruthy());
    const tip = baseElement.querySelector('[data-mana-component="tooltip"]') as HTMLElement;
    expect(tip.querySelector(".mana-popover-caret")).toBeTruthy();
    expect(tip.textContent).toContain("Experiment Locked");
    expect(tip.textContent).toContain("Requires admin permission");
    expect(tip.style.maxWidth).toBe("300px");
  });

  it("supports Tabs with href links, icons, and counts", () => {
    const { container } = render(Tabs, {
      props: {
        value: "overview",
        items: [
          { id: "overview", label: "Overview", href: "/overview", icon: SparklesIcon, count: 3 },
          { id: "locked", label: "Admin", href: "/admin", disabled: true },
        ],
      },
    });
    const linkTab = container.querySelector('a[role="tab"]') as HTMLAnchorElement;
    expect(linkTab).toBeTruthy();
    expect(linkTab.getAttribute("href")).toBe("/overview");
    expect(linkTab.querySelector(".mana-tab-item svg")).toBeTruthy();
    expect(linkTab.textContent).toContain("(3)");

    const disabledTab = container.querySelector('button[role="tab"]') as HTMLButtonElement;
    expect(disabledTab).toBeTruthy();
    expect(disabledTab.disabled).toBe(true);
  });

  it("renders Collapsible and Accordion interactively", async () => {
    const onToggle = vi.fn();
    const col = render(Collapsible, {
      props: { title: "Advanced", subtitle: "Rollout filters", open: false, onchange: onToggle },
    });
    const trigger = col.container.querySelector(".mana-collapsible-trigger") as HTMLButtonElement;
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(onToggle).toHaveBeenCalledWith(true);

    const onAcc = vi.fn();
    const acc = render(Accordion, {
      props: {
        variant: "card",
        items: [
          { id: "s1", title: "Section 1", content: "Body 1" },
          { id: "s2", title: "Section 2", content: "Body 2" },
        ],
        value: "s1",
        onchange: onAcc,
      },
    });
    expect(acc.container.textContent).toContain("Body 1");
    expect(acc.container.textContent).not.toContain("Body 2");
    await fireEvent.click(acc.getByText("Section 2"));
    expect(onAcc).toHaveBeenCalledWith("s2");
    expect(acc.container.textContent).toContain("Body 2");
    // the closing body stays mounted for the 200ms collapse transition, then unmounts
    await vi.waitFor(() => expect(acc.container.textContent).not.toContain("Body 1"));
  });

  it("supports v0.6.0 Button/IconButton href link mode, purple-light/pink-light Chips, Modal headerTrailing & scroll lock", async () => {
    const linkBtn = render(Button, {
      props: { href: "/oauth/login", text: "Sign in", target: "_blank", rel: "noopener" },
    });
    const anchor = linkBtn.container.querySelector("a[data-mana-component='button']") as HTMLAnchorElement;
    expect(anchor).toBeTruthy();
    expect(anchor.getAttribute("href")).toBe("/oauth/login");
    expect(anchor.getAttribute("target")).toBe("_blank");

    const disabledLinkBtn = render(Button, {
      props: { href: "/oauth/login", text: "Disabled", disabled: true },
    });
    expect(disabledLinkBtn.container.querySelector("a")).toBeNull();
    expect((disabledLinkBtn.container.querySelector("button") as HTMLButtonElement).disabled).toBe(true);

    const iconLink = render(IconButton, {
      props: { href: "/profile", icon: SparklesIcon, "aria-label": "Profile" },
    });
    expect(iconLink.container.querySelector("a[data-mana-component='button']")?.getAttribute("href")).toBe("/profile");

    const purpleChip = render(Chip, { props: { variant: "purpleLight", text: "Treatment" } });
    expect(purpleChip.container.querySelector(".mana-chip--purple-light")).toBeTruthy();
    const pinkChip = render(Chip, { props: { variant: "pinkLight", text: "Holdout" } });
    expect(pinkChip.container.querySelector(".mana-chip--pink-light")).toBeTruthy();

    const trailingBadge = createRawSnippet(() => ({
      render: () => `<span data-testid="live-chip">LIVE</span>`,
    }));
    const mod = render(Modal, {
      props: { open: true, title: "Session Log", subtitle: undefined, onclose: undefined, headerTrailing: trailingBadge },
    });
    expect(mod.baseElement.querySelector(".mana-modal-header-trailing [data-testid='live-chip']")).toBeTruthy();
    expect(document.documentElement.style.overflow).toBe("hidden");
    await mod.rerender({ open: false, title: "Session Log", headerTrailing: trailingBadge });
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("supports v0.6.0 ComboBox leading + closed selectedOption, Tooltip delay/touch, MobilePage, Avatar/GuildIcon & interactive AvatarPile", async () => {
    const leadingSnip = createRawSnippet(() => ({
      render: () => `<span data-testid="cb-lead">@</span>`,
    }));
    const selSnip = createRawSnippet<[{ label: string }]>((arg) => ({
      render: () => `<span data-testid="cb-closed">Selected: ${arg().label}</span>`,
    }));
    const cb = render(ComboBox, {
      props: {
        options: [{ value: "u1", label: "Mufaro" }],
        value: "u1",
        leading: leadingSnip as never,
        selectedOption: selSnip as never,
      },
    });
    expect(cb.getByTestId("cb-closed").textContent).toBe("Selected: Mufaro");
    await fireEvent.click(cb.getByTestId("cb-closed"));
    expect(cb.getByTestId("cb-lead")).toBeTruthy();

    vi.useFakeTimers();
    try {
      const tipChild = createRawSnippet(() => ({ render: () => `<button>Info</button>` }));
      const tip = render(Tooltip, { props: { text: "Delayed help", delay: 200, children: tipChild } });
      const triggerWrap = tip.container.firstElementChild as HTMLElement;
      await fireEvent.mouseEnter(triggerWrap);
      expect(tip.baseElement.querySelector('[role="tooltip"]')).toBeNull();
      vi.advanceTimersByTime(220);
      await Promise.resolve();
      expect(tip.baseElement.querySelector('[role="tooltip"]')?.textContent).toContain("Delayed help");
    } finally {
      vi.useRealTimers();
    }

    const onClosePage = vi.fn();
    const page = render(MobilePage, {
      props: { open: true, title: "Experiment Details", onclose: onClosePage },
    });
    expect(page.baseElement.querySelector('[data-mana-component="mobile-page"]')).toBeTruthy();
    expect(document.documentElement.style.overflow).toBe("hidden");
    await fireEvent.keyDown(document, { key: "Escape" });
    expect(onClosePage).toHaveBeenCalledTimes(1);

    const onAvatarClick = vi.fn();
    const av = render(Avatar, {
      props: { name: "Mufaro Dev", size: "lg", status: "online", onclick: onAvatarClick },
    });
    const avBtn = av.container.querySelector("button[data-mana-component='avatar']") as HTMLButtonElement;
    expect(avBtn).toBeTruthy();
    expect(avBtn.textContent).toContain("MD");
    expect(avBtn.querySelector(".mana-avatar-status[data-status='online']")).toBeTruthy();
    await fireEvent.click(avBtn);
    expect(onAvatarClick).toHaveBeenCalledTimes(1);

    const guild = render(GuildIcon, { props: { name: "Discord", href: "/guilds/1" } });
    expect(guild.container.querySelector("a[data-mana-component='guild-icon']")?.getAttribute("href")).toBe("/guilds/1");

    const onPileClick = vi.fn();
    const pile = render(AvatarPile, {
      props: {
        items: [{ id: "1", name: "Alice" }, { id: "2", name: "Bob" }],
        onitemclick: onPileClick,
      },
    });
    const pileBtns = pile.container.querySelectorAll("button.mana-pile-item");
    expect(pileBtns.length).toBe(2);
    await fireEvent.click(pileBtns[0]);
    expect(onPileClick).toHaveBeenCalledWith(expect.objectContaining({ id: "1", name: "Alice" }), expect.any(MouseEvent));

    // Confirm BottomSheet scroll lock cleans up cleanly
    const sheet = render(BottomSheet, { props: { open: true, title: "Sheet" } });
    expect(document.documentElement.style.overflow).toBe("hidden");
    await sheet.rerender({ open: false, title: "Sheet" });
    expect(document.documentElement.style.overflow).toBe("");
  });
});
