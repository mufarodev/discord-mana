import { el, emitEvent, ICON_PATHS, iconSvg, isActivateKey, ManaElement, parseJsonAttr, setBoolAttr, svgEl } from "./utils";

export interface SidebarNavItem {
  id: string;
  label: string;
  badge?: string;
  disabled?: boolean;
  variant?: "default" | "destructive";
}

export interface SidebarNavGroup {
  id: string;
  label?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  items: SidebarNavItem[];
}

export interface HeaderBarActionDef {
  id: string;
  label: string;
  active?: boolean;
  dot?: boolean;
}

export interface GuildRailItemDef {
  type?: "item";
  id: string;
  name: string;
  iconSrc?: string;
  acronym?: string;
  color?: string;
  unread?: boolean;
  mentions?: number;
  action?: boolean;
}

export interface GuildRailFolderDef {
  type: "folder";
  id: string;
  name: string;
  color?: string;
  defaultExpanded?: boolean;
  items: GuildRailItemDef[];
}

export type GuildRailEntryDef = GuildRailItemDef | GuildRailFolderDef;

export interface ChannelItemDef {
  id: string;
  name: string;
  kind?: "text" | "voice" | "announcement" | "forum" | "stage" | "custom";
  unread?: boolean;
  muted?: boolean;
  mentions?: number;
}

export interface ChannelCategoryDef {
  id: string;
  label: string;
  defaultCollapsed?: boolean;
  channels: ChannelItemDef[];
}

export interface MemberItemDef {
  id: string;
  name: string;
  nameColor?: string;
  avatarSrc?: string;
  avatarFallback?: string;
  avatarColor?: string;
  status?: "online" | "idle" | "dnd" | "offline";
  subtitle?: string;
}

export interface MemberGroupDef {
  id: string;
  label: string;
  count?: number;
  items: MemberItemDef[];
}

export interface MessageReactionDef {
  id: string;
  emoji: string;
  count: number;
  active?: boolean;
}

export interface EmbedFieldDef {
  name: string;
  value: string;
  inline?: boolean;
}

export interface SettingsSectionDef {
  id: string;
  label?: string;
  items: { id: string; label: string; content?: string }[];
}

function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function avatarDataUrl(name: string): string {
  const hue = [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="hsl(${hue} 55% 45%)"/><text x="40" y="52" font-family="sans-serif" font-size="34" font-weight="700" fill="#fff" text-anchor="middle">${name.slice(0, 1).toUpperCase()}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function twemojiUrl(emoji: string): string {
  const cp = [...emoji].map((c) => c.codePointAt(0)!.toString(16));
  const cleaned = cp.includes("200d") ? cp : cp.filter((c) => c !== "fe0f");
  return `https://cdn.jsdelivr.net/gh/jdecked/twemoji@latest/assets/svg/${cleaned.join("-")}.svg`;
}

export class ManaAppShellElement extends ManaElement {
  static observedAttributes = [
    "surface-style",
    "sidebar-style",
    "framed",
    "height",
    "sidebar-width",
    "aside-width",
    "aside-open",
  ];

  private slots: Record<string, Node[]> = {
    "top-bar": [],
    rail: [],
    sidebar: [],
    dock: [],
    header: [],
    aside: [],
    "status-bar": [],
    default: [],
  };
  private captured = false;

  protected onConnect(): void {
    if (!this.captured) {
      this.captured = true;
      for (const node of Array.from(this.childNodes)) {
        const slotName = node instanceof HTMLElement ? node.getAttribute("slot") : null;
        if (slotName && slotName in this.slots) this.slots[slotName].push(node);
        else this.slots.default.push(node);
      }
    }
  }

  protected render(): void {
    const surfaceStyle = this.getAttribute("surface-style") ?? "inset";
    const sidebarStyle = this.getAttribute("sidebar-style") ?? "outer";
    const framed = this.hasAttribute("framed");
    const height = this.getAttribute("height");
    const sidebarWidth = this.getAttribute("sidebar-width") ?? "220";
    const asideWidth = this.getAttribute("aside-width") ?? "320";
    const asideOpen = this.getAttribute("aside-open") !== "false";

    const root = el("div", {
      class: "mana-app-shell",
      "data-framed": framed ? "true" : undefined,
      "data-surface-style": surfaceStyle,
      "data-has-statusbar": this.slots["status-bar"].length > 0 ? "true" : undefined,
    });
    root.style.setProperty("--mana-sidebar-width", `${sidebarWidth}px`);
    root.style.setProperty("--mana-aside-width", `${asideWidth}px`);
    if (height) root.style.height = /^\d+$/.test(height) ? `${height}px` : height;

    for (const n of this.slots["top-bar"]) root.append(n);

    const body = el("div", { class: "mana-shell-body" });
    const hasNav = this.slots.rail.length > 0 || this.slots.sidebar.length > 0 || this.slots.dock.length > 0;
    if (hasNav) {
      const nav = el("div", {
        class: "mana-shell-nav",
        "data-has-rail": this.slots.rail.length > 0 ? "true" : "false",
        "data-sidebar-style": sidebarStyle,
      });
      if (this.slots.rail.length > 0) nav.append(el("div", { class: "mana-shell-nav-rail" }, this.slots.rail));
      if (this.slots.sidebar.length > 0) nav.append(el("div", { class: "mana-shell-nav-sidebar" }, this.slots.sidebar));
      if (this.slots.dock.length > 0) nav.append(el("div", { class: "mana-shell-dock-slot" }, this.slots.dock));
      body.append(nav);
    }

    const primary = el("div", { class: "mana-shell-primary" }, [
      ...this.slots.header,
      el("main", { class: "mana-shell-content" }, this.slots.default),
    ]);
    const surfaceChildren: HTMLElement[] = [primary];
    if (this.slots.aside.length > 0 && asideOpen) {
      surfaceChildren.push(el("aside", { class: "mana-shell-aside" }, this.slots.aside));
    }
    body.append(el("div", { class: "mana-shell-surface-wrap" }, [el("div", { class: "mana-shell-surface" }, surfaceChildren)]));
    root.append(body);

    for (const n of this.slots["status-bar"]) root.append(n);
    this.replaceChildren(root);
  }
}

export class ManaAppTopBarElement extends ManaElement {
  static observedAttributes = ["center-align", "height"];
  private leadingNodes: Node[] = [];
  private centerNodes: Node[] = [];
  private trailingNodes: Node[] = [];
  private captured = false;

  protected onConnect(): void {
    if (!this.captured) {
      this.captured = true;
      for (const n of Array.from(this.childNodes)) {
        const s = n instanceof HTMLElement ? n.getAttribute("slot") : null;
        if (s === "center") this.centerNodes.push(n);
        else if (s === "trailing") this.trailingNodes.push(n);
        else this.leadingNodes.push(n);
      }
    }
  }

  protected render(): void {
    const header = el("header", {
      class: "mana-app-topbar",
      "data-center-align": this.getAttribute("center-align") ?? "start",
    }, [
      el("div", { class: "mana-app-topbar-leading" }, this.leadingNodes),
      this.centerNodes.length ? el("div", { class: "mana-app-topbar-center" }, this.centerNodes) : null,
      el("div", { class: "mana-app-topbar-trailing" }, this.trailingNodes),
    ]);
    const h = this.getAttribute("height");
    if (h) header.style.height = `${h}px`;
    this.replaceChildren(header);
  }
}

export class ManaAppStatusBarElement extends ManaElement {
  static observedAttributes = [];
  private leadingNodes: Node[] = [];
  private trailingNodes: Node[] = [];
  private captured = false;

  protected onConnect(): void {
    if (!this.captured) {
      this.captured = true;
      for (const n of Array.from(this.childNodes)) {
        const s = n instanceof HTMLElement ? n.getAttribute("slot") : null;
        if (s === "trailing") this.trailingNodes.push(n);
        else this.leadingNodes.push(n);
      }
    }
  }

  protected render(): void {
    this.replaceChildren(
      el("footer", { class: "mana-app-statusbar" }, [
        el("div", { class: "mana-app-statusbar-leading" }, this.leadingNodes),
        this.trailingNodes.length ? el("div", { class: "mana-app-statusbar-trailing" }, this.trailingNodes) : null,
      ]),
    );
  }
}

export class ManaAppSidebarElement extends ManaElement {
  static observedAttributes = ["groups", "active-id", "searchable", "search-placeholder", "aria-label"];
  private _groups: SidebarNavGroup[] | null = null;
  private collapsed = new Set<string>();
  private query = "";

  get groups(): SidebarNavGroup[] {
    return this._groups ?? parseJsonAttr<SidebarNavGroup[]>(this, "groups", []);
  }
  set groups(v: SidebarNavGroup[]) {
    this._groups = v;
    if (this.mounted) this.render();
  }

  protected render(): void {
    const activeId = this.getAttribute("active-id") ?? "";
    const searchable = this.hasAttribute("searchable");
    const q = this.query.trim().toLowerCase();
    const filtered = q
      ? this.groups
          .map((g) => ({ ...g, items: g.items.filter((i) => i.label.toLowerCase().includes(q)) }))
          .filter((g) => g.items.length > 0)
      : this.groups;

    const nav = el("nav", { class: "mana-app-sidebar", "aria-label": this.getAttribute("aria-label") ?? "Navigation" });
    if (searchable) {
      const sb = document.createElement("mana-search-bar");
      sb.setAttribute("size", "sm");
      sb.setAttribute("placeholder", this.getAttribute("search-placeholder") ?? "Filter…");
      sb.setAttribute("value", this.query);
      sb.addEventListener("input", (ev) => {
        ev.stopPropagation();
        this.query = (ev as CustomEvent<{ value: string }>).detail.value;
        this.render();
      });
      nav.append(el("div", { class: "mana-app-sidebar-search" }, [sb]));
    }

    const scroller = el("div", { class: "mana-scroller mana-app-sidebar-scroller", "data-orientation": "vertical", "data-variant": "thin", "data-fade": "" });
    for (const group of filtered) {
      const isCollapsed = Boolean(group.collapsible && this.collapsed.has(group.id) && !q);
      const sec = el("section", { class: "mana-app-sidebar-group", "data-collapsed": isCollapsed ? "true" : undefined });
      if (group.label) {
        const hdr = el("div", { class: "mana-app-sidebar-group-header" });
        if (group.collapsible) {
          const toggle = el("button", { type: "button", class: "mana-app-sidebar-group-toggle", "aria-expanded": String(!isCollapsed) }, [
            el("span", { class: "mana-app-sidebar-group-caret", "aria-hidden": "true" }, [iconSvg([...ICON_PATHS.chevronDown], 12)]),
            el("span", { class: "mana-text-body-xs-medium" }, [group.label]),
          ]);
          toggle.addEventListener("click", () => {
            if (this.collapsed.has(group.id)) this.collapsed.delete(group.id);
            else this.collapsed.add(group.id);
            this.render();
          });
          hdr.append(toggle);
        } else {
          hdr.append(el("span", { class: "mana-app-sidebar-group-label mana-text-body-xs-medium" }, [group.label]));
        }
        sec.append(hdr);
      }

      if (!isCollapsed) {
        const ul = el("ul", { class: "mana-app-sidebar-list" });
        for (const item of group.items) {
          const active = item.id === activeId;
          const btn = el(
            "button",
            {
              type: "button",
              class: "mana-app-sidebar-item",
              disabled: Boolean(item.disabled),
              "data-active": active ? "true" : undefined,
              "data-variant": item.variant ?? "default",
              "aria-current": active ? "page" : undefined,
            },
            [
              el("span", { class: "mana-app-sidebar-item-label mana-text-body-sm-medium" }, [item.label]),
              item.badge ? el("span", { class: "mana-app-sidebar-item-badge" }, [item.badge]) : null,
            ],
          );
          btn.addEventListener("click", () => {
            if (item.disabled) return;
            this.setAttribute("active-id", item.id);
            emitEvent(this, "select", { id: item.id, item });
          });
          ul.append(el("li", {}, [btn]));
        }
        sec.append(ul);
      }
      scroller.append(sec);
    }

    nav.append(scroller);
    this.replaceChildren(nav);
  }
}

export class ManaHeaderBarElement extends ManaElement {
  static observedAttributes = ["title", "topic", "searchable", "search-placeholder", "actions"];
  private _actions: HeaderBarActionDef[] | null = null;

  get actions(): HeaderBarActionDef[] {
    return this._actions ?? parseJsonAttr<HeaderBarActionDef[]>(this, "actions", []);
  }
  set actions(v: HeaderBarActionDef[]) {
    this._actions = v;
    if (this.mounted) this.render();
  }

  protected render(): void {
    const title = this.getAttribute("title") ?? "";
    const topic = this.getAttribute("topic");
    const searchable = this.hasAttribute("searchable");

    const leading = el("div", { class: "mana-header-bar-leading" }, [
      el("h1", { class: "mana-header-bar-title mana-text-heading-sm-semibold mana-heading-default-color" }, [title]),
      topic ? el("span", { class: "mana-header-bar-divider", "aria-hidden": "true" }) : null,
      topic ? el("span", { class: "mana-header-bar-topic mana-text-body-sm-normal" }, [topic]) : null,
    ]);

    const trailing = el("div", { class: "mana-header-bar-trailing" });
    for (const act of this.actions) {
      const btn = el(
        "button",
        {
          type: "button",
          class: "mana-header-bar-action",
          "aria-label": act.label,
          "aria-pressed": act.active != null ? String(act.active) : undefined,
          "data-active": act.active ? "true" : undefined,
        },
        [
          el("span", { class: "mana-text-body-xs-semibold" }, [act.label.slice(0, 1)]),
          act.dot ? el("span", { class: "mana-header-bar-action-dot", "aria-hidden": "true" }) : null,
        ],
      );
      btn.addEventListener("click", () => emitEvent(this, "action", { id: act.id, action: act }));
      trailing.append(btn);
    }

    if (searchable) {
      const sb = document.createElement("mana-search-bar");
      sb.setAttribute("size", "sm");
      sb.setAttribute("placeholder", this.getAttribute("search-placeholder") ?? "Search");
      sb.addEventListener("input", (ev) => {
        ev.stopPropagation();
        emitEvent(this, "search", (ev as CustomEvent<{ value: string }>).detail);
      });
      trailing.append(el("div", { class: "mana-header-bar-search" }, [sb]));
    }

    this.replaceChildren(el("header", { class: "mana-header-bar" }, [leading, trailing]));
  }
}

export class ManaGuildRailElement extends ManaElement {
  static observedAttributes = ["items", "active-id", "has-dock", "aria-label"];
  private _items: GuildRailEntryDef[] | null = null;
  private expandedFolders = new Set<string>();

  get items(): GuildRailEntryDef[] {
    return this._items ?? parseJsonAttr<GuildRailEntryDef[]>(this, "items", []);
  }
  set items(v: GuildRailEntryDef[]) {
    this._items = v;
    if (this.mounted) this.render();
  }

  private renderItem(item: GuildRailItemDef, activeId: string): HTMLElement {
    const active = item.id === activeId;
    const btn = el(
      "button",
      {
        type: "button",
        class: "mana-guild-btn",
        "aria-label": item.name,
        "aria-current": active ? "page" : undefined,
        "data-active": active ? "true" : undefined,
        "data-action": item.action ? "true" : undefined,
      },
      [item.iconSrc ? el("img", { src: item.iconSrc, alt: "" }) : el("span", {}, [item.acronym ?? initials(item.name)])],
    );
    if (item.color && !active) {
      btn.style.backgroundColor = item.color;
      btn.style.color = "var(--white)";
    }
    btn.addEventListener("click", () => {
      if (!item.action) this.setAttribute("active-id", item.id);
      emitEvent(this, "select", { id: item.id, item });
    });

    const row = el(
      "div",
      {
        class: "mana-guild-item",
        "data-active": active ? "true" : undefined,
        "data-unread": !active && (item.unread || (item.mentions ?? 0) > 0) ? "true" : undefined,
      },
      [
        !item.action ? el("span", { class: "mana-guild-pill", "aria-hidden": "true" }, [el("span", { class: "mana-guild-pill-bar" })]) : null,
        btn,
        item.mentions && item.mentions > 0
          ? el("span", { class: "mana-guild-badge", "aria-label": `${item.mentions} mentions` }, [
              (() => {
                const nb = document.createElement("mana-number-badge");
                nb.setAttribute("count", String(item.mentions));
                return nb;
              })(),
            ])
          : null,
      ],
    );
    return row;
  }

  protected render(): void {
    const activeId = this.getAttribute("active-id") ?? "";
    const nav = el("nav", { class: "mana-guild-rail", "aria-label": this.getAttribute("aria-label") ?? "Servers" });
    const list = el("div", { class: "mana-guild-rail-scroller" });
    if (this.hasAttribute("has-dock")) list.style.paddingBottom = "72px";

    for (const entry of this.items) {
      if (entry.type === "folder") {
        const expanded = this.expandedFolders.has(entry.id);
        const folderEl = el("div", { class: "mana-guild-folder", "data-expanded": expanded ? "true" : undefined });
        if (entry.color) folderEl.style.setProperty("--mana-folder-color", entry.color);
        const btn = el("button", { type: "button", class: "mana-guild-folder-btn", "aria-label": entry.name, "aria-expanded": String(expanded) }, [
          expanded
            ? iconSvg([...ICON_PATHS.folder], 18)
            : el(
                "span",
                { class: "mana-guild-folder-preview", "aria-hidden": "true" },
                entry.items.slice(0, 4).map((it) => el("span", { class: "mana-guild-folder-mini" }, [(it.acronym ?? initials(it.name)).slice(0, 2)])),
              ),
        ]);
        btn.addEventListener("click", () => {
          if (this.expandedFolders.has(entry.id)) this.expandedFolders.delete(entry.id);
          else this.expandedFolders.add(entry.id);
          this.render();
        });
        folderEl.append(
          el("div", { class: "mana-guild-folder-bg", "aria-hidden": "true" }),
          el("div", { class: "mana-guild-item" }, [btn]),
        );
        if (expanded) {
          folderEl.append(
            el("div", { class: "mana-guild-folder-items", role: "group", "aria-label": entry.name }, entry.items.map((it) => this.renderItem(it, activeId))),
          );
        }
        list.append(folderEl);
      } else {
        list.append(this.renderItem(entry, activeId));
      }
    }

    nav.append(list);
    this.replaceChildren(nav);
  }
}

export class ManaChannelSidebarElement extends ManaElement {
  static observedAttributes = ["title", "categories", "active-channel-id", "aria-label"];
  private _categories: ChannelCategoryDef[] | null = null;
  private collapsed = new Set<string>();

  get categories(): ChannelCategoryDef[] {
    return this._categories ?? parseJsonAttr<ChannelCategoryDef[]>(this, "categories", []);
  }
  set categories(v: ChannelCategoryDef[]) {
    this._categories = v;
    if (this.mounted) this.render();
  }

  protected render(): void {
    const title = this.getAttribute("title") ?? "";
    const activeId = this.getAttribute("active-channel-id") ?? "";

    const aside = el("aside", { class: "mana-channel-sidebar", "aria-label": this.getAttribute("aria-label") ?? "Channels" });
    aside.append(
      el("div", { class: "mana-channel-sidebar-header" }, [
        el("span", { class: "mana-channel-sidebar-title-wrap" }, [
          el("span", { class: "mana-channel-sidebar-title mana-text-heading-sm-semibold" }, [title]),
        ]),
      ]),
    );

    const scroller = el("div", { class: "mana-scroller mana-channel-sidebar-scroller", "data-orientation": "vertical", "data-variant": "thin", "data-fade": "" });
    for (const cat of this.categories) {
      const isCollapsed = this.collapsed.has(cat.id);
      const sec = el("section", { class: "mana-sidebar-category", "data-collapsed": isCollapsed ? "true" : undefined });
      const toggle = el("button", { type: "button", class: "mana-sidebar-category-toggle", "aria-expanded": String(!isCollapsed) }, [
        el("span", { class: "mana-sidebar-category-caret", "aria-hidden": "true" }, [iconSvg([...ICON_PATHS.chevronDown], 12)]),
        el("span", { class: "mana-text-body-xs-semibold" }, [cat.label]),
      ]);
      toggle.addEventListener("click", () => {
        if (this.collapsed.has(cat.id)) this.collapsed.delete(cat.id);
        else this.collapsed.add(cat.id);
        this.render();
      });
      sec.append(el("div", { class: "mana-sidebar-category-header" }, [toggle]));

      const visible = isCollapsed ? cat.channels.filter((c) => c.id === activeId || c.unread) : cat.channels;
      const ul = el("ul", { class: "mana-sidebar-channel-list" });
      for (const ch of visible) {
        const active = ch.id === activeId;
        const iconPath = ch.kind === "voice" ? ICON_PATHS.voice : ICON_PATHS.hash;
        const btn = el(
          "button",
          {
            type: "button",
            class: "mana-sidebar-channel",
            "data-active": active ? "true" : undefined,
            "data-unread": !active && ch.unread ? "true" : undefined,
            "data-muted": ch.muted ? "true" : undefined,
            "aria-current": active ? "page" : undefined,
          },
          [
            el("span", { class: "mana-sidebar-channel-icon", "aria-hidden": "true" }, [iconSvg([...iconPath], 18)]),
            el("span", { class: "mana-sidebar-channel-name mana-text-body-md-medium" }, [ch.name]),
          ],
        );
        btn.addEventListener("click", () => {
          this.setAttribute("active-channel-id", ch.id);
          emitEvent(this, "select", { channelId: ch.id, channel: ch });
        });
        ul.append(el("li", {}, [btn]));
      }
      sec.append(ul);
      scroller.append(sec);
    }

    aside.append(scroller);
    this.replaceChildren(aside);
  }
}

export class ManaUserDockElement extends ManaElement {
  static observedAttributes = ["name", "username", "status", "status-text", "avatar-src", "muted", "deafened"];

  protected render(): void {
    const name = this.getAttribute("name") ?? "User";
    const status = this.getAttribute("status") ?? "online";
    const statusText = this.getAttribute("status-text") ?? status;
    const avatarSrc = this.getAttribute("avatar-src");
    const muted = this.hasAttribute("muted");
    const deafened = this.hasAttribute("deafened");

    const profileBtn = el("button", { type: "button", class: "mana-user-dock-profile" }, [
      el("span", { class: "mana-user-dock-avatar-wrap" }, [
        el("span", { class: "mana-user-dock-avatar", "aria-hidden": "true" }, [
          avatarSrc ? el("img", { src: avatarSrc, alt: "" }) : initials(name),
        ]),
        el("span", { class: "mana-user-dock-status-dot", "data-status": status }),
      ]),
      el("span", { class: "mana-user-dock-identity" }, [
        el("span", { class: "mana-user-dock-name mana-text-body-sm-semibold mana-heading-default-color" }, [name]),
        el("span", { class: "mana-user-dock-subtext mana-text-body-xs-normal" }, [statusText]),
      ]),
    ]);
    profileBtn.addEventListener("click", () => emitEvent(this, "profile-click"));

    const muteBtn = el(
      "button",
      { type: "button", class: "mana-user-dock-ctrl-btn", "aria-label": muted ? "Unmute" : "Mute", "aria-pressed": String(muted), "data-active": muted ? "true" : undefined },
      [iconSvg([...(muted ? ICON_PATHS.micOff : ICON_PATHS.mic)], 18)],
    );
    muteBtn.addEventListener("click", () => {
      setBoolAttr(this, "muted", !muted, "");
      emitEvent(this, "mute-toggle", { muted: !muted });
    });

    const deafenBtn = el(
      "button",
      { type: "button", class: "mana-user-dock-ctrl-btn", "aria-label": deafened ? "Undeafen" : "Deafen", "aria-pressed": String(deafened), "data-active": deafened ? "true" : undefined },
      [iconSvg([...ICON_PATHS.headphones], 18)],
    );
    deafenBtn.addEventListener("click", () => {
      setBoolAttr(this, "deafened", !deafened, "");
      emitEvent(this, "deafen-toggle", { deafened: !deafened });
    });

    const settingsBtn = el("button", { type: "button", class: "mana-user-dock-ctrl-btn", "aria-label": "User Settings" }, [
      iconSvg([...ICON_PATHS.settings], 18),
    ]);
    settingsBtn.addEventListener("click", () => emitEvent(this, "settings-click"));

    this.replaceChildren(
      el("section", { class: "mana-user-dock", "aria-label": "User area" }, [
        el("div", { class: "mana-user-dock-main" }, [
          profileBtn,
          el("div", { class: "mana-user-dock-controls" }, [muteBtn, deafenBtn, settingsBtn]),
        ]),
      ]),
    );
  }
}

export class ManaMemberListElement extends ManaElement {
  static observedAttributes = ["groups", "aria-label"];
  private _groups: MemberGroupDef[] | null = null;

  get groups(): MemberGroupDef[] {
    return this._groups ?? parseJsonAttr<MemberGroupDef[]>(this, "groups", []);
  }
  set groups(v: MemberGroupDef[]) {
    this._groups = v;
    if (this.mounted) this.render();
  }

  protected render(): void {
    const root = el("div", { class: "mana-member-list", role: "region", "aria-label": this.getAttribute("aria-label") ?? "Members" });
    for (const group of this.groups) {
      const ul = el("ul", { class: "mana-member-group-items" });
      for (const m of group.items) {
        const status = m.status ?? "online";
        const offline = status === "offline";
        const avatar = el("span", { class: "mana-user-dock-avatar", "aria-hidden": "true" }, [
          m.avatarSrc ? el("img", { src: m.avatarSrc, alt: "" }) : (m.avatarFallback ?? initials(m.name)),
        ]);
        if (m.avatarColor) avatar.style.backgroundColor = m.avatarColor;
        const nameEl = el("span", { class: "mana-member-name mana-text-body-sm-medium" }, [m.name]);
        if (m.nameColor) nameEl.style.color = m.nameColor;
        const btn = el("button", { type: "button", class: "mana-member-row", "data-offline": offline ? "true" : undefined }, [
          el("span", { class: "mana-user-dock-avatar-wrap" }, [
            avatar,
            !offline ? el("span", { class: "mana-user-dock-status-dot", "data-status": status, "aria-hidden": "true" }) : null,
          ]),
          el("span", { class: "mana-member-info" }, [
            el("span", { class: "mana-member-name-row" }, [nameEl]),
            m.subtitle ? el("span", { class: "mana-member-subtext mana-text-body-xs-normal" }, [m.subtitle]) : null,
          ]),
        ]);
        btn.addEventListener("click", () => emitEvent(this, "select", { member: m }));
        ul.append(el("li", {}, [btn]));
      }
      root.append(
        el("section", { class: "mana-member-group", "aria-label": group.label }, [
          el("div", { class: "mana-member-group-header" }, [`${group.label} — ${group.count ?? group.items.length}`]),
          ul,
        ]),
      );
    }
    this.replaceChildren(root);
  }
}

export class ManaAppTagElement extends ManaElement {
  static observedAttributes = ["label", "verified"];

  protected render(): void {
    const label = this.getAttribute("label") ?? "APP";
    const verified = this.hasAttribute("verified");
    this.className = "botTag_feVUtO botTagRegular_feVUtO rem_feVUtO botTag_2i8Bfm botTagCozy_2i8Bfm";
    const nodes: Node[] = [];
    if (verified) {
      nodes.push(
        svgEl("svg", { class: "botTagVerified_feVUtO", "aria-label": "Verified App", width: 16, height: 16, viewBox: "0 0 16 15.2" }, [
          svgEl("path", { d: "M7.4,11.17,4,8.62,5,7.26l2,1.53L10.64,4l1.36,1Z", fill: "currentColor" }),
        ]),
      );
    }
    nodes.push(el("span", { class: "botText_feVUtO" }, [label]));
    this.replaceChildren(...nodes);
  }
}

export class ManaServerTagElement extends ManaElement {
  static observedAttributes = ["label", "icon-src", "clickable"];

  protected onConnect(): void {
    this.addEventListener("keydown", this.onKeyDown);
  }
  protected onDisconnect(): void {
    this.removeEventListener("keydown", this.onKeyDown);
  }
  private onKeyDown = (e: KeyboardEvent) => {
    if (this.hasAttribute("clickable") && isActivateKey(e)) {
      e.preventDefault();
      this.click();
    }
  };

  protected render(): void {
    const label = this.getAttribute("label") ?? "";
    const iconSrc = this.getAttribute("icon-src");
    const clickable = this.hasAttribute("clickable");

    this.className = `chipletContainerInner_k8jyN7 chipletContainerInline_k8jyN7 clanTagChiplet_2i8Bfm${clickable ? " clickable_k8jyN7" : ""}`;
    if (clickable) {
      this.setAttribute("role", "button");
      this.setAttribute("tabindex", "0");
    } else {
      this.removeAttribute("role");
      this.removeAttribute("tabindex");
    }
    this.replaceChildren(
      el("span", { class: "text_k8jyN7" }, [
        iconSrc ? el("span", { class: "badge_k8jyN7", "aria-hidden": "true" }, [el("img", { src: iconSrc, alt: "", width: 12, height: 12 })]) : null,
        el("span", { class: "tagText_k8jyN7" }, [label]),
      ]),
    );
  }
}

export class ManaMessageDividerElement extends ManaElement {
  static observedAttributes = ["label", "unread", "unread-label"];

  protected render(): void {
    const label = this.getAttribute("label");
    const unread = this.hasAttribute("unread");
    const unreadLabel = this.getAttribute("unread-label") ?? "new";

    const div = el("div", {
      role: "separator",
      class: ["divider_4TfzT5", unread ? "isUnread_4TfzT5" : "", label ? "hasContent_4TfzT5" : ""].filter(Boolean).join(" "),
    }, [
      label ? el("span", { class: "content_4TfzT5" }, [label]) : null,
      unread
        ? el("span", { class: "unreadPill_4TfzT5 endCap_4TfzT5" }, [
            svgEl("svg", { class: "unreadPillCap_4TfzT5", width: 8, height: 13, viewBox: "0 0 8 13", "aria-hidden": "true" }, [
              svgEl("path", {
                class: "unreadPillCapStroke_4TfzT5",
                stroke: "currentColor",
                fill: "transparent",
                d: "M8.16639 0.5H9C10.933 0.5 12.5 2.067 12.5 4V9C12.5 10.933 10.933 12.5 9 12.5H8.16639C7.23921 12.5 6.34992 12.1321 5.69373 11.4771L0.707739 6.5L5.69373 1.52292C6.34992 0.86789 7.23921 0.5 8.16639 0.5Z",
              }),
            ]),
            unreadLabel,
          ])
        : null,
    ]);
    this.replaceChildren(div);
  }
}

export class ManaMessageListElement extends ManaElement {
  static observedAttributes = ["aria-label"];
  private innerEl: HTMLDivElement | null = null;

  protected onConnect(): void {
    if (!this.innerEl) {
      const existing = Array.from(this.childNodes);
      this.innerEl = el("div", { role: "list", class: "cv-message-list-inner" });
      for (const n of existing) this.innerEl.append(n);
      this.append(el("div", { class: "cv-message-list", role: "log", "aria-label": this.getAttribute("aria-label") ?? "Messages" }, [this.innerEl]));
    }
  }

  protected render(): void {
    const log = this.querySelector<HTMLElement>(".cv-message-list");
    if (log) log.setAttribute("aria-label", this.getAttribute("aria-label") ?? "Messages");
  }
}

export class ManaMessageElement extends ManaElement {
  static observedAttributes = [
    "author",
    "author-color",
    "avatar-src",
    "timestamp",
    "iso-timestamp",
    "compact-timestamp",
    "grouped",
    "mentioned",
    "selected",
    "edited",
    "content",
    "reply-author",
    "reply-preview",
    "reactions",
    "show-add-reaction",
  ];
  private _reactions: MessageReactionDef[] | null = null;
  private badgeNodes: Node[] = [];
  private accessoryNodes: Node[] = [];
  private captured = false;

  get reactions(): MessageReactionDef[] {
    return this._reactions ?? parseJsonAttr<MessageReactionDef[]>(this, "reactions", []);
  }
  set reactions(v: MessageReactionDef[]) {
    this._reactions = v;
    if (this.mounted) this.render();
  }

  protected onConnect(): void {
    if (!this.captured) {
      this.captured = true;
      for (const n of Array.from(this.childNodes)) {
        const s = n instanceof HTMLElement ? n.getAttribute("slot") : null;
        if (s === "badges") this.badgeNodes.push(n);
        else if (s === "accessory") this.accessoryNodes.push(n);
      }
    }
  }

  protected render(): void {
    const author = this.getAttribute("author") ?? "User";
    const authorColor = this.getAttribute("author-color");
    const avatarSrc = this.getAttribute("avatar-src") ?? avatarDataUrl(author);
    const timestamp = this.getAttribute("timestamp");
    const iso = this.getAttribute("iso-timestamp");
    const compactTs = this.getAttribute("compact-timestamp") ?? timestamp;
    const grouped = this.hasAttribute("grouped");
    const mentioned = this.hasAttribute("mentioned");
    const selected = this.hasAttribute("selected");
    const edited = this.hasAttribute("edited");
    const content = this.getAttribute("content") ?? "";
    const replyAuthor = this.getAttribute("reply-author");
    const replyPreview = this.getAttribute("reply-preview");
    const reactions = this.reactions;
    const showAddReaction = this.hasAttribute("show-add-reaction");
    const showHeader = !grouped || Boolean(replyAuthor);

    const contents = el("div", { class: "contents_2i8Bfm" });
    if (showHeader) {
      const av = el("img", { src: avatarSrc, alt: " ", "aria-hidden": "true", class: "avatar_2i8Bfm clickable_2i8Bfm" });
      av.addEventListener("click", () => emitEvent(this, "author-click", { author }));
      const uname = el("span", { class: "username_2i8Bfm clickable_2i8Bfm" }, [author]);
      if (authorColor) uname.style.color = authorColor;
      uname.addEventListener("click", () => emitEvent(this, "author-click", { author }));

      const headerText = el("span", { class: "headerText_2i8Bfm" }, [uname, ...this.badgeNodes]);
      const h3 = el("h3", { class: "header_2i8Bfm" }, [
        headerText,
        timestamp
          ? el("span", { class: "timestamp_2i8Bfm timestampInline_2i8Bfm" }, [
              el("time", { datetime: iso ?? undefined }, [el("i", { class: "separator_2i8Bfm", "aria-hidden": "true" }, [" — "]), timestamp]),
            ])
          : null,
      ]);
      contents.append(av, h3);
    } else if (compactTs) {
      contents.append(
        el("span", { class: "timestamp_2i8Bfm alt_2i8Bfm timestampVisibleOnHover_2i8Bfm", "data-slot": "timestamp-alt" }, [
          el("time", { datetime: iso ?? undefined }, [
            el("i", { class: "separator_2i8Bfm", "aria-hidden": "true" }, ["["]),
            compactTs,
            el("i", { class: "separator_2i8Bfm", "aria-hidden": "true" }, ["]"]),
          ]),
        ]),
      );
    }

    const body = el("div", { class: "markup_ku1OHH messageContent_2i8Bfm" }, [
      content,
      edited
        ? el("span", { class: "timestamp_2i8Bfm timestampInline_2i8Bfm" }, [
            el("time", {}, [el("span", { class: "edited_2i8Bfm" }, ["(edited)"])]),
          ])
        : null,
    ]);
    contents.append(body);

    const wrapperChildren: HTMLElement[] = [];
    if (replyAuthor) {
      wrapperChildren.push(
        el("div", { class: "repliedMessage_2i8Bfm messageSpine_2i8Bfm" }, [
          el("img", { src: avatarDataUrl(replyAuthor), alt: " ", "aria-hidden": "true", class: "replyAvatar_2i8Bfm" }),
          el("span", { class: "username_2i8Bfm" }, [`@${replyAuthor}`]),
          replyPreview
            ? el("span", { class: "repliedTextPreview_2i8Bfm" }, [el("span", { class: "repliedTextContent_2i8Bfm" }, [replyPreview])])
            : null,
        ]),
      );
    }
    wrapperChildren.push(contents);

    if (this.accessoryNodes.length > 0 || reactions.length > 0 || showAddReaction) {
      const container = el("div", { class: "container_YUQhib" }, this.accessoryNodes);
      if (reactions.length > 0 || showAddReaction) {
        const group = el("div", { class: "reactions_UNkajC", role: "group", "aria-label": "Reactions" });
        for (const r of reactions) {
          const minWidth = Math.max(1, Math.ceil(Math.log10(Math.max(1, r.count) + 1))) * 12;
          const img = el("img", { class: "emoji", src: twemojiUrl(r.emoji), alt: r.emoji, draggable: "false" });
          img.addEventListener("error", () => img.replaceWith(el("span", { class: "emoji-text" }, [r.emoji])));
          const countEl = el("div", { class: "reactionCount_UNkajC" }, [String(r.count)]);
          countEl.style.minWidth = `${minWidth}px`;
          const pill = el(
            "div",
            {
              role: "button",
              tabindex: 0,
              "aria-pressed": String(Boolean(r.active)),
              class: `reaction_UNkajC reactionInner_UNkajC${r.active ? " reactionMe_UNkajC" : ""}`,
            },
            [img, countEl],
          );
          const trigger = () => emitEvent(this, "reaction-click", { reaction: r });
          pill.addEventListener("click", trigger);
          pill.addEventListener("keydown", (e) => {
            if (isActivateKey(e)) {
              e.preventDefault();
              trigger();
            }
          });
          group.append(pill);
        }
        if (showAddReaction) {
          const addBtn = el("div", { role: "button", tabindex: 0, "aria-label": "Add Reaction", class: "reactionBtn_UNkajC" }, [
            iconSvg([...ICON_PATHS.reactionPlus], 18, "0 0 24 24", "icon_UNkajC"),
          ]);
          const triggerAdd = () => emitEvent(this, "add-reaction");
          addBtn.addEventListener("click", triggerAdd);
          addBtn.addEventListener("keydown", (e) => {
            if (isActivateKey(e)) {
              e.preventDefault();
              triggerAdd();
            }
          });
          group.append(addBtn);
        }
        container.append(group);
      }
      wrapperChildren.push(container);
    }

    const row = el(
      "div",
      {
        role: "listitem",
        class: "cv-message",
        "data-group-start": showHeader ? "true" : undefined,
        "data-mentioned": mentioned ? "true" : undefined,
        "data-selected": selected ? "true" : undefined,
      },
      [
        el("div", { class: `wrapper_2i8Bfm cozy_2i8Bfm zalgo_2i8Bfm${replyAuthor ? " hasReply_2i8Bfm" : ""}`, role: "article", tabindex: -1 }, wrapperChildren),
      ],
    );
    this.replaceChildren(row);
  }
}

export class ManaMessageComposerElement extends ManaElement {
  static observedAttributes = ["value", "placeholder", "disabled", "reply-author", "show-send-button"];
  private areaEl: HTMLTextAreaElement | null = null;

  get value(): string {
    return this.areaEl ? this.areaEl.value : (this.getAttribute("value") ?? "");
  }
  set value(v: string) {
    this.setAttribute("value", v);
    if (this.areaEl) this.areaEl.value = v;
  }

  protected render(): void {
    const val = this.getAttribute("value") ?? "";
    const placeholder = this.getAttribute("placeholder") ?? "Message…";
    const disabled = this.hasAttribute("disabled");
    const replyAuthor = this.getAttribute("reply-author");
    const showSend = this.getAttribute("show-send-button") !== "false";

    const area = el("textarea", {
      rows: 1,
      class: "mana-composer-input",
      placeholder,
      "aria-label": placeholder,
      disabled,
    });
    area.value = val;
    this.areaEl = area;

    const sendBtn = el("button", { type: "button", class: "mana-composer-btn", "aria-label": "Send message", disabled: disabled || !val.trim() }, [
      iconSvg([...ICON_PATHS.send], 16),
    ]);

    const doSend = () => {
      const trimmed = area.value.trim();
      if (!trimmed || disabled) return;
      emitEvent(this, "submit", { value: trimmed });
      area.value = "";
      this.setAttribute("value", "");
      sendBtn.disabled = true;
    };

    area.addEventListener("input", () => {
      sendBtn.disabled = disabled || !area.value.trim();
      emitEvent(this, "input", { value: area.value });
    });
    area.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        doSend();
      }
    });
    sendBtn.addEventListener("click", doSend);

    const composerChildren: HTMLElement[] = [];
    if (replyAuthor) {
      const cancelBtn = el("button", { type: "button", class: "mana-composer-btn", "aria-label": "Cancel reply" }, [
        iconSvg([...ICON_PATHS.x], 14),
      ]);
      cancelBtn.addEventListener("click", () => emitEvent(this, "reply-cancel"));
      composerChildren.push(
        el("div", { class: "mana-composer-reply-bar" }, [
          el("span", { class: "mana-text-body-xs-medium" }, ["Replying to ", el("strong", {}, [`@${replyAuthor}`])]),
          cancelBtn,
        ]),
      );
    }

    composerChildren.push(
      el("div", { class: "mana-composer-row" }, [
        area,
        el("div", { class: "mana-composer-trailing" }, [showSend ? sendBtn : null]),
      ]),
    );

    this.replaceChildren(el("div", { class: "mana-composer-wrap" }, [el("div", { class: "mana-composer" }, composerChildren)]));
  }
}

export class ManaEmbedElement extends ManaElement {
  static observedAttributes = [
    "title",
    "description",
    "url",
    "color",
    "provider",
    "author-name",
    "author-icon",
    "footer",
    "footer-icon",
    "timestamp",
    "thumbnail-src",
    "image-src",
    "fields",
  ];
  private _fields: EmbedFieldDef[] | null = null;

  get fields(): EmbedFieldDef[] {
    return this._fields ?? parseJsonAttr<EmbedFieldDef[]>(this, "fields", []);
  }
  set fields(v: EmbedFieldDef[]) {
    this._fields = v;
    if (this.mounted) this.render();
  }

  protected render(): void {
    const title = this.getAttribute("title");
    const description = this.getAttribute("description");
    const url = this.getAttribute("url");
    const color = this.getAttribute("color");
    const provider = this.getAttribute("provider");
    const authorName = this.getAttribute("author-name");
    const authorIcon = this.getAttribute("author-icon");
    const footer = this.getAttribute("footer");
    const footerIcon = this.getAttribute("footer-icon");
    const timestamp = this.getAttribute("timestamp");
    const thumb = this.getAttribute("thumbnail-src");
    const image = this.getAttribute("image-src");
    const fields = this.fields;

    const inner = el("div", { class: "grid_XyW1ZT" });
    if (provider) inner.append(el("div", { class: "embedProvider_XyW1ZT embedMargin_XyW1ZT" }, [provider]));
    if (authorName) {
      inner.append(
        el("div", { class: "embedAuthor_XyW1ZT embedMargin_XyW1ZT" }, [
          authorIcon ? el("img", { class: "embedAuthorIcon_XyW1ZT", src: authorIcon, alt: "" }) : null,
          el("span", { class: "embedAuthorName_XyW1ZT" }, [authorName]),
        ]),
      );
    }
    if (title) {
      inner.append(
        el("div", { class: "embedTitle_XyW1ZT embedMargin_XyW1ZT" }, [
          url ? el("a", { class: "embedTitleLink_XyW1ZT", href: url, target: "_blank", rel: "noopener noreferrer" }, [title]) : title,
        ]),
      );
    }
    if (description) inner.append(el("div", { class: "embedDescription_XyW1ZT embedMargin_XyW1ZT" }, [description]));
    if (fields.length > 0) {
      const fWrap = el("div", { class: "embedFields_XyW1ZT" });
      for (const f of fields) {
        const fEl = el("div", { class: "embedField_XyW1ZT" }, [
          el("div", { class: "embedFieldName_XyW1ZT" }, [f.name]),
          el("div", { class: "embedFieldValue_XyW1ZT" }, [f.value]),
        ]);
        fEl.style.gridColumn = f.inline ? "span 4" : "1 / -1";
        fWrap.append(fEl);
      }
      inner.append(fWrap);
    }
    if (thumb) {
      inner.append(el("div", { class: "embedThumbnail_XyW1ZT" }, [el("img", { src: thumb, alt: "", style: "max-width:80px;max-height:80px;border-radius:4px" })]));
    }
    if (image) {
      inner.append(el("div", { class: "embedMedia_XyW1ZT embedImage_XyW1ZT" }, [el("img", { src: image, alt: "", style: "max-width:100%;border-radius:4px" })]));
    }
    if (footer || timestamp) {
      inner.append(
        el("div", { class: "embedFooter_XyW1ZT embedMargin_XyW1ZT" }, [
          footerIcon ? el("img", { class: "embedFooterIcon_XyW1ZT", src: footerIcon, alt: "" }) : null,
          el("span", { class: "embedFooterText_XyW1ZT" }, [
            footer ?? "",
            footer && timestamp ? el("span", { class: "embedFooterSeparator_XyW1ZT" }, ["•"]) : null,
            timestamp ?? "",
          ]),
        ]),
      );
    }

    const article = el("article", { class: "embedFull_XyW1ZT embed_XyW1ZT markup_ku1OHH" }, [
      el("div", { class: "gridContainer_XyW1ZT" }, [inner]),
    ]);
    if (color) article.style.borderColor = color;
    this.replaceChildren(article);
  }
}

export class ManaSettingsModalElement extends ManaElement {
  static observedAttributes = ["open", "inline", "sections", "active-id", "searchable", "unsaved", "aria-label"];
  private _sections: SettingsSectionDef[] | null = null;
  private query = "";

  get sections(): SettingsSectionDef[] {
    return this._sections ?? parseJsonAttr<SettingsSectionDef[]>(this, "sections", []);
  }
  set sections(v: SettingsSectionDef[]) {
    this._sections = v;
    if (this.mounted) this.render();
  }

  protected render(): void {
    const inline = this.hasAttribute("inline");
    const open = this.hasAttribute("open") || inline;
    if (!open) {
      this.replaceChildren();
      return;
    }

    const sections = this.sections;
    const allItems = sections.flatMap((s) => s.items);
    const activeId = this.getAttribute("active-id") ?? allItems[0]?.id ?? "";
    const activeItem = allItems.find((i) => i.id === activeId);
    const q = this.query.trim().toLowerCase();

    const sidebar = el("aside", { class: "mana-settings-sidebar" });
    if (this.hasAttribute("searchable")) {
      const sb = document.createElement("mana-search-bar");
      sb.setAttribute("size", "sm");
      sb.setAttribute("placeholder", "Search");
      sb.setAttribute("value", this.query);
      sb.addEventListener("input", (ev) => {
        ev.stopPropagation();
        this.query = (ev as CustomEvent<{ value: string }>).detail.value;
        this.render();
      });
      sidebar.append(el("div", { class: "mana-settings-search" }, [sb]));
    }

    const nav = el("nav", { class: "mana-settings-nav" });
    for (const sec of sections) {
      const items = q ? sec.items.filter((it) => it.label.toLowerCase().includes(q)) : sec.items;
      if (!items.length) continue;
      if (sec.label) nav.append(el("div", { class: "mana-settings-section-label mana-text-body-xs-semibold" }, [sec.label]));
      for (const item of items) {
        const active = item.id === activeId;
        const btn = el(
          "button",
          { type: "button", class: "mana-settings-item", "data-active": active ? "true" : undefined, "aria-current": active ? "page" : undefined },
          [el("span", { class: "mana-text-body-md-medium" }, [item.label])],
        );
        btn.addEventListener("click", () => {
          this.setAttribute("active-id", item.id);
          emitEvent(this, "section-change", { id: item.id, item });
        });
        nav.append(btn);
      }
    }
    sidebar.append(nav);

    const closeBtn = document.createElement("mana-close-button");
    closeBtn.addEventListener("click", () => {
      this.removeAttribute("open");
      emitEvent(this, "close");
    });

    const content = el("div", { class: "mana-settings-content" }, [
      el("div", { class: "mana-settings-content-header" }, [
        el("h2", { class: "mana-text-heading-lg-semibold mana-heading-default-color" }, [activeItem?.label ?? "Settings"]),
        closeBtn,
      ]),
      el("div", { class: "mana-settings-content-body mana-text-body-md-normal" }, [activeItem?.content ?? ""]),
    ]);

    if (this.hasAttribute("unsaved")) {
      const resetBtn = document.createElement("mana-text-button");
      resetBtn.setAttribute("variant", "secondary");
      resetBtn.textContent = "Reset";
      resetBtn.addEventListener("click", () => emitEvent(this, "reset"));

      const saveBtn = document.createElement("mana-button");
      saveBtn.setAttribute("variant", "active");
      saveBtn.setAttribute("size", "sm");
      saveBtn.textContent = "Save Changes";
      saveBtn.addEventListener("click", () => emitEvent(this, "save"));

      content.append(
        el("div", { class: "mana-settings-save-notice" }, [
          el("div", { class: "mana-settings-save-flex" }, [
            el("span", { class: "mana-settings-save-message mana-text-body-sm-medium" }, ["Careful — you have unsaved changes!"]),
            el("div", { class: "mana-settings-save-actions" }, [resetBtn, saveBtn]),
          ]),
        ]),
      );
    }

    const shell = el(
      "div",
      {
        class: "mana-settings-modal",
        "data-mana-component": "layer-modal",
        role: "dialog",
        "aria-modal": inline ? undefined : "true",
        "aria-label": this.getAttribute("aria-label") ?? "Settings",
      },
      [el("div", { class: "mana-settings-layout" }, [sidebar, content])],
    );

    if (inline) {
      this.replaceChildren(shell);
    } else {
      const backdrop = el("div", { class: "mana-modal-backdrop" }, [el("div", { class: "mana-modal-outer" }, [shell])]);
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) {
          this.removeAttribute("open");
          emitEvent(this, "close");
        }
      });
      this.replaceChildren(backdrop);
    }
  }
}
