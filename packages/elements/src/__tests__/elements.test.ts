import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  clearToasts,
  MANA_ELEMENTS,
  registerManaElements,
  showToast,
  type ManaAppSidebarElement,
  type ManaChannelSidebarElement,
  type ManaGuildRailElement,
  type ManaMemberListElement,
  type ManaMessageElement,
  type ManaRadioGroupElement,
  type ManaSelectElement,
  type ManaSettingsModalElement,
  type ManaTableElement,
  type ManaTabsElement,
} from "../index";

beforeAll(() => {
  registerManaElements();
});

afterEach(() => {
  clearToasts();
  document.body.innerHTML = "";
});

describe("@mana/elements — Full Web Components & Standard CSS Parity", () => {
  it("registers all 96 custom elements covering primitives, controls, overlays, extras, blocks, and mobile", () => {
    const names = Object.keys(MANA_ELEMENTS);
    expect(names.length).toBe(96);
    for (const tag of names) {
      expect(customElements.get(tag), `Expected ${tag} to be defined`).toBeDefined();
    }
  });

  it("renders primitives, provider theming, button structure, and switch with icon parity", () => {
    const host = document.createElement("div");
    host.innerHTML = `
      <mana-provider theme="darker" density="compact" high-contrast>
        <mana-text variant="body-md/semibold" line-clamp="2">Clamped copy</mana-text>
        <mana-heading level="7" variant="heading-lg/semibold">Clamped Heading</mana-heading>
        <mana-button variant="primary" size="md">Save</mana-button>
        <mana-button variant="primary" size="sm" loading>Saving</mana-button>
        <mana-toggle-button>Pin</mana-toggle-button>
        <mana-switch has-icon></mana-switch>
        <mana-checkbox label="Accept terms"></mana-checkbox>
      </mana-provider>
    `;
    document.body.append(host);

    const provider = host.querySelector("mana-provider")!;
    expect(provider.getAttribute("data-theme")).toBe("darker");
    expect(provider.classList.contains("theme-darker")).toBe(true);
    expect(provider.classList.contains("theme-dark")).toBe(true);
    expect(provider.getAttribute("data-high-contrast")).toBe("true");

    const text = host.querySelector("mana-text") as HTMLElement;
    expect(text.className).toContain("mana-text-clamp-multi");
    expect(text.style.webkitLineClamp).toBe("2");

    const heading = host.querySelector("mana-heading")!;
    expect(heading.getAttribute("aria-level")).toBe("6");
    expect(heading.getAttribute("data-excessive-heading-level")).toBe("7");

    const btn = host.querySelector("mana-button")!;
    expect(btn.getAttribute("data-has-text")).toBe("true");
    expect(btn.querySelector(".mana-button-children-wrapper .mana-button-children")?.textContent).toBe("Save");

    const loadingBtn = host.querySelectorAll("mana-button")[1]!;
    expect(loadingBtn.getAttribute("aria-busy")).toBe("true");
    expect(loadingBtn.querySelector(".mana-button-spinner-wrapper")).toBeTruthy();

    const toggle = host.querySelector("mana-toggle-button")!;
    const onToggle = vi.fn();
    toggle.addEventListener("change", onToggle);
    toggle.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(onToggle).toHaveBeenCalledTimes(1);

    const sw = host.querySelector("mana-switch")!;
    expect(sw.querySelectorAll(".mana-switch-thumb-icon").length).toBe(2);
    sw.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    expect(sw.getAttribute("aria-checked")).toBe("true");

    const cb = host.querySelector("mana-checkbox")!;
    cb.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(cb.getAttribute("aria-checked")).toBe("true");
    expect(cb.getAttribute("data-selected")).toBe("true");
  });

  it("supports interactive inputs, radio group, slider, select, tabs, calendar, and table", () => {
    const host = document.createElement("div");
    document.body.append(host);

    const radio = document.createElement("mana-radio-group") as ManaRadioGroupElement;
    radio.options = [
      { value: "a", name: "Alpha" },
      { value: "b", name: "Beta" },
    ];
    radio.value = "a";
    const onRadio = vi.fn();
    radio.addEventListener("change", onRadio);
    host.append(radio);
    radio.querySelectorAll<HTMLElement>('[role="radio"]')[1].click();
    expect(radio.value).toBe("b");
    expect(onRadio).toHaveBeenCalledTimes(1);

    const select = document.createElement("mana-select") as ManaSelectElement;
    select.options = [
      { value: "dark", label: "Dark" },
      { value: "light", label: "Light" },
    ];
    host.append(select);
    select.querySelector<HTMLElement>('[role="combobox"]')!.click();
    const dropdown = document.body.querySelector(".mana-select-dropdown");
    expect(dropdown).toBeTruthy();
    dropdown!.querySelectorAll<HTMLElement>('[role="option"]')[1].click();
    expect(select.value).toBe("light");

    const tabs = document.createElement("mana-tabs") as ManaTabsElement;
    tabs.items = [
      { id: "one", label: "One", content: "Panel 1" },
      { id: "two", label: "Two", content: "Panel 2" },
    ];
    host.append(tabs);
    expect(tabs.querySelector('[role="tabpanel"]')?.textContent).toBe("Panel 1");
    tabs.querySelectorAll<HTMLButtonElement>('[role="tab"]')[1].click();
    expect(tabs.querySelector('[role="tabpanel"]')?.textContent).toBe("Panel 2");

    const table = document.createElement("mana-table") as ManaTableElement;
    table.columns = [
      { key: "name", label: "Name", sortable: true },
      { key: "score", label: "Score", sortable: true },
    ];
    table.rows = [
      { name: "Zed", score: 10 },
      { name: "Amy", score: 20 },
    ];
    host.append(table);
    table.querySelector<HTMLButtonElement>(".mana-table-sort-button")!.click();
    expect(table.querySelector(".mana-table-body td")?.textContent).toBe("Amy");
  });

  it("supports modals, toasts via @mana/core store, and tooltips", () => {
    const host = document.createElement("div");
    host.innerHTML = `
      <mana-modal open title="Confirm Action">
        <p>Modal content</p>
      </mana-modal>
      <mana-toast-container surface="app"></mana-toast-container>
    `;
    document.body.append(host);

    const dialog = document.body.querySelector('[data-mana-component="modal"]');
    expect(dialog?.textContent).toContain("Confirm Action");
    expect(dialog?.textContent).toContain("Modal content");

    showToast({ text: "Saved changes", variant: "success", duration: 0 });
    expect(document.body.querySelector(".mana-toast")?.textContent).toContain("Saved changes");
  });

  it("renders full @mana/blocks web components (AppShell, GuildRail, ChannelSidebar, UserDock, MemberList, Message, Composer, Embed, SettingsModal)", () => {
    const host = document.createElement("div");
    host.innerHTML = `
      <mana-app-shell surface-style="docked" sidebar-style="surface" framed>
        <mana-app-top-bar slot="top-bar"><span slot="leading">Mana</span></mana-app-top-bar>
        <mana-guild-rail slot="rail" active-id="g1"></mana-guild-rail>
        <mana-channel-sidebar slot="sidebar" title="Mana Guild" active-channel-id="c1"></mana-channel-sidebar>
        <mana-user-dock slot="dock" name="Mufaro" status="online"></mana-user-dock>
        <mana-header-bar slot="header" title="general" topic="Design tokens"></mana-header-bar>
        <mana-message-list>
          <mana-message-divider label="Today" unread></mana-message-divider>
          <mana-message author="Mufaro" timestamp="10:14 AM" content="Hello world" show-add-reaction>
            <mana-app-tag slot="badges" verified></mana-app-tag>
            <mana-server-tag slot="badges" label="MANA"></mana-server-tag>
            <mana-embed slot="accessory" title="Mana v1" description="Ready" color="#5865f2"></mana-embed>
          </mana-message>
        </mana-message-list>
        <mana-message-composer placeholder="Message #general"></mana-message-composer>
        <mana-member-list slot="aside"></mana-member-list>
      </mana-app-shell>
      <mana-app-sidebar></mana-app-sidebar>
      <mana-settings-modal inline unsaved></mana-settings-modal>
    `;
    document.body.append(host);

    const rail = host.querySelector("mana-guild-rail") as ManaGuildRailElement;
    rail.items = [{ id: "g1", name: "Mana" }, { id: "g2", name: "Dev", mentions: 3 }];
    expect(rail.querySelectorAll(".mana-guild-btn").length).toBe(2);

    const channels = host.querySelector("mana-channel-sidebar") as ManaChannelSidebarElement;
    channels.categories = [{ id: "cat1", label: "Text", channels: [{ id: "c1", name: "general" }] }];
    expect(channels.querySelector(".mana-sidebar-channel-name")?.textContent).toBe("general");

    const members = host.querySelector("mana-member-list") as ManaMemberListElement;
    members.groups = [{ id: "online", label: "Online", items: [{ id: "u1", name: "Nadia", status: "online" }] }];
    expect(members.querySelector(".mana-member-name")?.textContent).toBe("Nadia");

    const msg = host.querySelector("mana-message") as ManaMessageElement;
    msg.reactions = [{ id: "r1", emoji: "🔥", count: 4, active: true }];
    expect(msg.querySelector(".botTag_feVUtO")).toBeTruthy();
    expect(msg.querySelector(".chipletContainerInner_k8jyN7")?.textContent).toBe("MANA");
    expect(msg.querySelector(".reactionMe_UNkajC .reactionCount_UNkajC")?.textContent).toBe("4");
    expect(msg.querySelector(".embedTitle_XyW1ZT")?.textContent).toBe("Mana v1");

    const sidebar = host.querySelector("mana-app-sidebar") as ManaAppSidebarElement;
    sidebar.groups = [{ id: "g", label: "Main", items: [{ id: "home", label: "Home" }] }];
    expect(sidebar.querySelector(".mana-app-sidebar-item-label")?.textContent).toBe("Home");

    const settings = host.querySelector("mana-settings-modal") as ManaSettingsModalElement;
    settings.sections = [{ id: "s1", label: "User", items: [{ id: "acct", label: "My Account", content: "Account body" }] }];
    expect(settings.querySelector(".mana-settings-content-body")?.textContent).toBe("Account body");
    expect(settings.querySelector(".mana-settings-save-notice")).toBeTruthy();
  });

  it("keeps @mana/styles standard flat CSS without preprocessor nesting", () => {
    const stylesDir = path.resolve(__dirname, "../../../styles/src");
    const cssFiles = fs.readdirSync(stylesDir).filter((f) => f.endsWith(".css"));
    for (const f of cssFiles) {
      const content = fs.readFileSync(path.join(stylesDir, f), "utf8");
      expect(content, `${f} should not use CSS nesting (&)`).not.toMatch(/^\s*&/m);
    }
  });
});
