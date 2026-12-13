import {
  attachHorizontalDrawerDrag,
  attachSheetDragHandle,
  attachStackSwipeBack,
  focusFirstOrContainer,
  focusLockStack,
  NAV_SCRIM_OPACITY,
  NAV_SPRING,
  settleStackExit,
  settleStackReturn,
  type SnapPoint,
} from "@mana/core";
import {
  el,
  emitEvent,
  ICON_PATHS,
  iconSvg,
  ManaElement,
  nextUid,
  parseJsonAttr,
  setBoolAttr,
} from "./utils";

export class ManaDragHandleElement extends ManaElement {
  static observedAttributes = ["label"];

  protected render(): void {
    this.setAttribute("data-mana-component", "drag-handle");
    this.setAttribute("role", "separator");
    this.setAttribute("aria-orientation", "horizontal");
    this.setAttribute("aria-label", this.getAttribute("label") ?? "Drag to resize sheet");
    if (!this.querySelector(".mana-drag-handle-pill")) {
      this.replaceChildren(el("span", { class: "mana-drag-handle-pill", "aria-hidden": "true" }));
    }
  }
}

export class ManaBottomSheetElement extends ManaElement {
  static observedAttributes = [
    "open",
    "title",
    "subtitle",
    "dismissible",
    "show-handle",
    "show-close-button",
    "snap-points",
    "snap-index",
    "contained",
  ];
  private lockId = nextUid("mana-sheet");
  private backdropEl: HTMLDivElement | null = null;
  private detachDrag: (() => void) | null = null;
  private exitTimer: ReturnType<typeof setTimeout> | null = null;
  private bodyNodes: Node[] = [];
  private footerNodes: Node[] = [];
  private captured = false;

  protected onConnect(): void {
    if (!this.captured) {
      this.captured = true;
      for (const node of Array.from(this.childNodes)) {
        if (node instanceof HTMLElement && node.getAttribute("slot") === "footer") {
          this.footerNodes.push(node);
        } else {
          this.bodyNodes.push(node);
        }
      }
      this.replaceChildren();
    }
  }

  protected onDisconnect(): void {
    this.teardownImmediate();
  }

  close(): void {
    this.removeAttribute("open");
    emitEvent(this, "close");
    emitEvent(this, "open-change", { open: false });
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (!this.backdropEl) return;
    if (e.key === "Escape" && this.getAttribute("dismissible") !== "false") {
      e.preventDefault();
      this.close();
    }
  };

  private teardownImmediate(): void {
    if (this.exitTimer) {
      clearTimeout(this.exitTimer);
      this.exitTimer = null;
    }
    this.detachDrag?.();
    this.detachDrag = null;
    if (this.backdropEl) {
      this.backdropEl.remove();
      this.backdropEl = null;
      document.removeEventListener("keydown", this.onKeyDown);
      focusLockStack.remove(this.lockId);
    }
  }

  private animateOut(): void {
    if (!this.backdropEl) return;
    this.detachDrag?.();
    this.detachDrag = null;
    const backdrop = this.backdropEl;
    const sheet = backdrop.querySelector<HTMLElement>('[data-mana-component="bottom-sheet"]');
    backdrop.setAttribute("data-state", "exit");
    sheet?.setAttribute("data-state", "exit");
    this.exitTimer = setTimeout(() => this.teardownImmediate(), 210);
  }

  protected render(): void {
    const open = this.hasAttribute("open") && this.getAttribute("open") !== "false";
    if (!open) {
      this.animateOut();
      return;
    }

    this.teardownImmediate();
    const contained = this.hasAttribute("contained") && this.getAttribute("contained") !== "false";
    const dismissible = this.getAttribute("dismissible") !== "false";
    const showHandle = this.getAttribute("show-handle") !== "false";
    const showClose = this.hasAttribute("show-close-button") && this.getAttribute("show-close-button") !== "false";
    const snapPoints = parseJsonAttr<SnapPoint[]>(this, "snap-points", []);
    const snapIndex = Math.max(0, Number(this.getAttribute("snap-index") ?? "0") || 0);
    const title = this.getAttribute("title");
    const subtitle = this.getAttribute("subtitle");

    const backdrop = el("div", {
      class: "mana-sheet-backdrop",
      "data-contained": contained ? "true" : undefined,
      "data-state": "enter",
    });
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop && dismissible) this.close();
    });

    const sheet = el("div", {
      "data-mana-component": "bottom-sheet",
      "data-state": "enter",
      role: "dialog",
      "aria-modal": contained ? undefined : "true",
      tabindex: "-1",
    });

    const snap = snapPoints[Math.min(snapIndex, Math.max(0, snapPoints.length - 1))];
    if (snap !== undefined) {
      sheet.style.height = typeof snap === "number" ? (snap <= 1 ? `${snap * 100}%` : `${snap}px`) : snap;
    }

    const dragZone = el("div", { class: "mana-sheet-drag-zone" });
    if (showHandle) {
      dragZone.append(
        el("div", { "data-mana-component": "drag-handle", role: "separator" }, [
          el("span", { class: "mana-drag-handle-pill", "aria-hidden": "true" }),
        ]),
      );
    }

    if (title || subtitle || showClose) {
      const textWrap = el("div", { class: "mana-sheet-header-text" }, [
        title ? el("h2", { class: "mana-sheet-title" }, [title]) : null,
        subtitle ? el("p", { class: "mana-sheet-subtitle" }, [subtitle]) : null,
      ]);
      const header = el("div", { class: "mana-sheet-header", "data-centered": "true" }, [textWrap]);
      if (showClose) {
        const closeBtn = el("button", { type: "button", class: "mana-nav-header-action", "aria-label": "Close" }, [
          iconSvg([...ICON_PATHS.x], 18),
        ]);
        closeBtn.addEventListener("click", () => this.close());
        header.append(closeBtn);
      }
      dragZone.append(header);
    }

    sheet.append(dragZone);
    this.detachDrag = attachSheetDragHandle(dragZone, sheet, {
      getContainerHeight: () => backdrop.clientHeight || window.innerHeight || 800,
      getSnapPoints: () => (snapPoints.length ? snapPoints : ["60%"]),
      getCurrentSnapIndex: () => snapIndex,
      isDismissible: () => dismissible,
      onDragOffset: (offsetY, progress) => {
        sheet.style.transform = offsetY ? `translateY(${offsetY}px)` : "";
        backdrop.style.opacity = progress > 0 ? String(Math.max(0.15, 1 - progress * 0.85)) : "";
      },
      onSnapChange: (idx) => {
        this.setAttribute("snap-index", String(idx));
        emitEvent(this, "snap-change", { index: idx });
      },
      onDismiss: () => this.close(),
    });

    const body = el("div", { class: "mana-sheet-body" });
    for (const node of this.bodyNodes) body.append(node);
    sheet.append(body);

    if (this.footerNodes.length) {
      const footer = el("div", { class: "mana-sheet-footer" });
      for (const node of this.footerNodes) footer.append(node);
      sheet.append(footer);
    }

    backdrop.append(sheet);
    if (contained) {
      this.replaceChildren(backdrop);
    } else {
      document.body.append(backdrop);
      focusLockStack.add(this.lockId, () => {});
      focusFirstOrContainer(sheet);
      document.addEventListener("keydown", this.onKeyDown);
    }
    this.backdropEl = backdrop;
  }
}

interface ActionSheetItemDef {
  id: string;
  label: string;
  sublabel?: string;
  variant?: "default" | "danger";
  disabled?: boolean;
}

export class ManaActionSheetElement extends ManaElement {
  static observedAttributes = ["open", "title", "subtitle", "actions", "cancel-label", "contained"];
  private backdropEl: HTMLDivElement | null = null;
  private detachDrag: (() => void) | null = null;
  private exitTimer: ReturnType<typeof setTimeout> | null = null;

  protected onDisconnect(): void {
    this.teardownImmediate();
  }

  private teardownImmediate(): void {
    if (this.exitTimer) {
      clearTimeout(this.exitTimer);
      this.exitTimer = null;
    }
    this.detachDrag?.();
    this.detachDrag = null;
    if (this.backdropEl) {
      this.backdropEl.remove();
      this.backdropEl = null;
    }
  }

  private animateOut(): void {
    if (!this.backdropEl) return;
    this.detachDrag?.();
    this.detachDrag = null;
    const backdrop = this.backdropEl;
    backdrop.setAttribute("data-state", "exit");
    backdrop.querySelector<HTMLElement>('[data-mana-component="action-sheet"]')?.setAttribute("data-state", "exit");
    this.exitTimer = setTimeout(() => this.teardownImmediate(), 210);
  }

  close(): void {
    this.removeAttribute("open");
    emitEvent(this, "close");
  }

  protected render(): void {
    const open = this.hasAttribute("open") && this.getAttribute("open") !== "false";
    if (!open) {
      this.animateOut();
      return;
    }
    this.teardownImmediate();

    const contained = this.hasAttribute("contained") && this.getAttribute("contained") !== "false";
    const actions = parseJsonAttr<ActionSheetItemDef[]>(this, "actions", []);
    const title = this.getAttribute("title");
    const subtitle = this.getAttribute("subtitle");
    const cancelLabel = this.getAttribute("cancel-label");

    const backdrop = el("div", {
      class: "mana-sheet-backdrop",
      "data-contained": contained ? "true" : undefined,
      "data-state": "enter",
    });
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) this.close();
    });

    const sheet = el("div", { "data-mana-component": "action-sheet", "data-state": "enter", role: "dialog" });
    const dragZone = el("div", { class: "mana-sheet-drag-zone" }, [
      el("div", { "data-mana-component": "drag-handle" }, [
        el("span", { class: "mana-drag-handle-pill", "aria-hidden": "true" }),
      ]),
    ]);

    if (title || subtitle) {
      dragZone.append(
        el("div", { class: "mana-sheet-header", "data-centered": "true" }, [
          el("div", { class: "mana-sheet-header-text" }, [
            title ? el("h2", { class: "mana-sheet-title" }, [title]) : null,
            subtitle ? el("p", { class: "mana-sheet-subtitle" }, [subtitle]) : null,
          ]),
        ]),
      );
    }
    sheet.append(dragZone);

    this.detachDrag = attachSheetDragHandle(dragZone, sheet, {
      getContainerHeight: () => backdrop.clientHeight || window.innerHeight || 800,
      getSnapPoints: () => ["55%"],
      getCurrentSnapIndex: () => 0,
      isDismissible: () => true,
      onDragOffset: (offsetY, progress) => {
        sheet.style.transform = offsetY ? `translateY(${offsetY}px)` : "";
        backdrop.style.opacity = progress > 0 ? String(Math.max(0.15, 1 - progress * 0.85)) : "";
      },
      onSnapChange: () => {},
      onDismiss: () => this.close(),
    });

    const section = el("div", { class: "mana-action-sheet-section", role: "menu" });
    for (const act of actions) {
      const btn = el(
        "button",
        {
          type: "button",
          role: "menuitem",
          class: "mana-action-sheet-row",
          "data-variant": act.variant,
          disabled: Boolean(act.disabled),
        },
        [
          el("span", { class: "mana-action-sheet-row-content" }, [
            el("span", {}, [act.label]),
            act.sublabel ? el("span", { class: "mana-action-sheet-row-sublabel" }, [act.sublabel]) : null,
          ]),
        ],
      );
      btn.addEventListener("click", () => {
        emitEvent(this, "action", { id: act.id });
        this.close();
      });
      section.append(btn);
    }

    sheet.append(el("div", { class: "mana-sheet-body" }, [section]));

    if (cancelLabel) {
      const cancelBtn = el(
        "button",
        { type: "button", "data-mana-component": "button", "data-variant": "secondary", "data-full-width": "true" },
        [cancelLabel],
      );
      cancelBtn.addEventListener("click", () => this.close());
      sheet.append(el("div", { class: "mana-sheet-footer" }, [cancelBtn]));
    }

    backdrop.append(sheet);
    if (contained) this.replaceChildren(backdrop);
    else document.body.append(backdrop);
    this.backdropEl = backdrop;
  }
}

export class ManaTableRowGroupElement extends ManaElement {
  static observedAttributes = ["title", "helper-text"];
  private rowNodes: Node[] = [];
  private captured = false;

  protected onConnect(): void {
    if (!this.captured) {
      this.captured = true;
      this.rowNodes = Array.from(this.childNodes);
    }
  }

  protected render(): void {
    this.setAttribute("data-mana-component", "table-row-group");
    const title = this.getAttribute("title");
    const helper = this.getAttribute("helper-text");
    const card = el("div", { class: "mana-table-row-group-card" });
    for (const n of this.rowNodes) card.append(n);

    this.replaceChildren(
      ...(title ? [el("div", { class: "mana-table-row-group-header" }, [title])] : []),
      card,
      ...(helper ? [el("div", { class: "mana-table-row-group-helper" }, [helper])] : []),
    );
  }
}

export class ManaTableRowElement extends ManaElement {
  static observedAttributes = ["label", "sublabel", "trailing-text", "arrow", "variant", "disabled", "interactive"];

  protected render(): void {
    const label = this.getAttribute("label") ?? "";
    const sublabel = this.getAttribute("sublabel");
    const trailingText = this.getAttribute("trailing-text");
    const arrow = this.hasAttribute("arrow") && this.getAttribute("arrow") !== "false";
    const variant = this.getAttribute("variant");
    const disabled = this.hasAttribute("disabled") && this.getAttribute("disabled") !== "false";
    const interactive = this.hasAttribute("interactive") || arrow;

    const tag = interactive ? "button" : "div";
    const row = el(
      tag,
      {
        type: interactive ? "button" : undefined,
        disabled: interactive && disabled ? true : undefined,
        "data-mana-component": "table-row",
        "data-interactive": interactive ? "true" : undefined,
        "data-disabled": disabled ? "true" : undefined,
        "data-variant": variant ?? undefined,
      },
      [
        el("span", { class: "mana-table-row-content" }, [
          el("span", { class: "mana-table-row-label" }, [label]),
          sublabel ? el("span", { class: "mana-table-row-sublabel" }, [sublabel]) : null,
        ]),
        trailingText || arrow
          ? el("span", { class: "mana-table-row-trailing" }, [
              trailingText ? el("span", {}, [trailingText]) : null,
              arrow ? el("span", { class: "mana-table-row-arrow" }, [iconSvg([...ICON_PATHS.chevronRight], 16)]) : null,
            ])
          : null,
      ],
    );

    if (interactive && !disabled) {
      row.addEventListener("click", () => emitEvent(this, "press", { label }));
    }
    this.replaceChildren(row);
  }
}

interface SegmentDef {
  id: string;
  label: string;
  disabled?: boolean;
}

export class ManaSegmentedControlElement extends ManaElement {
  static observedAttributes = ["items", "value", "variant"];

  protected render(): void {
    const items = parseJsonAttr<SegmentDef[]>(this, "items", []);
    const value = this.getAttribute("value") ?? items[0]?.id ?? "";
    const variant = this.getAttribute("variant") ?? "default";
    const activeIndex = Math.max(
      0,
      items.findIndex((i) => i.id === value),
    );

    this.setAttribute("data-mana-component", "segmented-control");
    this.setAttribute("role", "tablist");
    setBoolAttr(this, "data-variant", variant !== "default", variant);

    const indicator = el("span", { class: "mana-segmented-indicator", "aria-hidden": "true" });
    indicator.style.width = `calc((100% - 8px) / ${Math.max(1, items.length)})`;
    indicator.style.transform = `translateX(${activeIndex * 100}%)`;

    const buttons = items.map((item) => {
      const selected = item.id === value;
      const btn = el(
        "button",
        {
          type: "button",
          role: "tab",
          class: "mana-segmented-item",
          "aria-selected": selected ? "true" : "false",
          tabindex: selected ? "0" : "-1",
          disabled: Boolean(item.disabled),
        },
        [item.label],
      );
      btn.addEventListener("click", () => {
        this.setAttribute("value", item.id);
        emitEvent(this, "change", { value: item.id });
      });
      return btn;
    });

    this.replaceChildren(indicator, ...buttons);
  }
}

export class ManaFabElement extends ManaElement {
  static observedAttributes = ["label", "variant", "size", "position", "collapsed", "disabled"];

  protected render(): void {
    const label = this.getAttribute("label");
    const variant = this.getAttribute("variant") ?? "primary";
    const size = this.getAttribute("size") ?? "md";
    const position = this.getAttribute("position") ?? "inline";
    const collapsed = (this.hasAttribute("collapsed") && this.getAttribute("collapsed") !== "false") || !label;
    const disabled = this.hasAttribute("disabled") && this.getAttribute("disabled") !== "false";

    const btn = el(
      "button",
      {
        type: "button",
        "data-mana-component": "floating-action-button",
        "data-variant": variant,
        "data-size": size,
        "data-position": position,
        "data-collapsed": collapsed ? "true" : undefined,
        disabled,
        "aria-label": label ?? "Action",
      },
      [iconSvg([...ICON_PATHS.plus], 22), label ? el("span", { class: "mana-fab-label" }, [label]) : null],
    );
    btn.addEventListener("click", () => emitEvent(this, "press"));
    this.replaceChildren(btn);
  }
}

export class ManaTwinButtonsElement extends ManaElement {
  static observedAttributes = [];

  protected render(): void {
    this.setAttribute("data-mana-component", "twin-buttons");
  }
}

export class ManaNavigatorHeaderElement extends ManaElement {
  static observedAttributes = [
    "title",
    "subtitle",
    "show-back",
    "leading-action",
    "back-badge",
    "align",
    "scrolled",
    "bordered",
    "translucent",
  ];

  protected render(): void {
    const title = this.getAttribute("title") ?? "";
    const subtitle = this.getAttribute("subtitle");
    const showBack = this.hasAttribute("show-back") && this.getAttribute("show-back") !== "false";
    const leadingAction = this.getAttribute("leading-action") === "close" ? "close" : "back";
    const backBadge = this.getAttribute("back-badge");
    const align = this.getAttribute("align") ?? "start";
    const scrolled = this.hasAttribute("scrolled") && this.getAttribute("scrolled") !== "false";
    const bordered = this.hasAttribute("bordered") && this.getAttribute("bordered") !== "false";
    const translucent = this.hasAttribute("translucent") && this.getAttribute("translucent") !== "false";

    const backBtn = showBack
      ? el(
          "button",
          { type: "button", class: "mana-nav-header-action", "aria-label": leadingAction === "close" ? "Close" : "Back" },
          [
            iconSvg(leadingAction === "close" ? [...ICON_PATHS.x] : [...ICON_PATHS.chevronLeft], 20),
            backBadge ? el("span", { class: "mana-nav-header-badge" }, [backBadge]) : null,
          ],
        )
      : null;
    backBtn?.addEventListener("click", () => emitEvent(this, "back"));

    const header = el(
      "header",
      {
        "data-mana-component": "navigator-header",
        "data-align": align,
        "data-scrolled": scrolled ? "true" : undefined,
        "data-bordered": bordered ? "true" : undefined,
        "data-translucent": translucent ? "true" : undefined,
      },
      [
        el("div", { class: "mana-nav-header-side" }, [backBtn]),
        el("div", { class: "mana-nav-header-center" }, [
          el("div", { class: "mana-nav-header-titles" }, [
            title ? el("h1", { class: "mana-nav-header-title" }, [title]) : null,
            subtitle ? el("span", { class: "mana-nav-header-subtitle" }, [subtitle]) : null,
          ]),
        ]),
        el("div", { class: "mana-nav-header-side mana-nav-header-side--end" }),
      ],
    );
    this.replaceChildren(header);
  }
}

interface BottomTabDef {
  id: string;
  label: string;
  badgeCount?: number;
  unread?: boolean;
  disabled?: boolean;
}

export class ManaBottomTabBarElement extends ManaElement {
  static observedAttributes = ["items", "active-id", "variant"];

  protected render(): void {
    const items = parseJsonAttr<BottomTabDef[]>(this, "items", []);
    const activeId = this.getAttribute("active-id") ?? items[0]?.id ?? "";
    const variant = this.getAttribute("variant") === "docked" ? "docked" : "floating";

    const nav = el("nav", {
      "data-mana-component": "bottom-tab-bar",
      "data-variant": variant,
      role: "tablist",
      "aria-label": "Primary navigation",
    });

    for (const item of items) {
      const selected = item.id === activeId;
      const badge =
        item.badgeCount && item.badgeCount > 0
          ? el("span", { class: "mana-bottom-tab-badge" }, [item.badgeCount > 99 ? "99+" : String(item.badgeCount)])
          : item.unread
            ? el("span", { class: "mana-bottom-tab-dot" })
            : null;
      const btn = el(
        "button",
        {
          type: "button",
          role: "tab",
          class: "mana-bottom-tab-item",
          "aria-selected": selected ? "true" : "false",
          disabled: Boolean(item.disabled),
        },
        [
          el("span", { class: "mana-bottom-tab-icon-wrap" }, [iconSvg([...ICON_PATHS.hash], 20), badge]),
          el("span", { class: "mana-bottom-tab-label" }, [item.label]),
        ],
      );
      btn.addEventListener("click", () => {
        this.setAttribute("active-id", item.id);
        emitEvent(this, "change", { activeId: item.id });
      });
      nav.append(btn);
    }

    this.replaceChildren(nav);
  }
}

export class ManaAlertModalElement extends ManaElement {
  static observedAttributes = ["open", "title", "body", "confirm-label", "cancel-label", "variant", "align", "contained"];
  private backdropEl: HTMLDivElement | null = null;
  private exitTimer: ReturnType<typeof setTimeout> | null = null;

  protected onDisconnect(): void {
    if (this.exitTimer) clearTimeout(this.exitTimer);
    this.backdropEl?.remove();
    this.backdropEl = null;
  }

  close(): void {
    this.removeAttribute("open");
    emitEvent(this, "close");
  }

  protected render(): void {
    const open = this.hasAttribute("open") && this.getAttribute("open") !== "false";
    if (!open) {
      if (this.backdropEl) {
        const b = this.backdropEl;
        b.setAttribute("data-state", "exit");
        b.querySelector<HTMLElement>('[data-mana-component="alert-modal"]')?.setAttribute("data-state", "exit");
        this.exitTimer = setTimeout(() => {
          b.remove();
          if (this.backdropEl === b) this.backdropEl = null;
        }, 300);
      }
      return;
    }

    if (this.exitTimer) clearTimeout(this.exitTimer);
    this.backdropEl?.remove();
    this.backdropEl = null;

    const contained = this.hasAttribute("contained") && this.getAttribute("contained") !== "false";
    const title = this.getAttribute("title") ?? "Alert";
    const body = this.getAttribute("body");
    const confirmLabel = this.getAttribute("confirm-label") ?? "Okay";
    const cancelLabel = this.getAttribute("cancel-label");
    const variant = this.getAttribute("variant") ?? "primary";
    const align = this.getAttribute("align");

    const backdrop = el("div", {
      class: "mana-sheet-backdrop",
      "data-contained": contained ? "true" : undefined,
      "data-state": "enter",
    });
    backdrop.style.alignItems = "center";
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) this.close();
    });

    const confirmBtn = el(
      "button",
      { type: "button", "data-mana-component": "button", "data-variant": variant, "data-full-width": "true" },
      [confirmLabel],
    );
    confirmBtn.addEventListener("click", () => {
      emitEvent(this, "confirm");
      this.close();
    });

    const actions = el("div", { class: "mana-alert-modal-actions" }, [confirmBtn]);
    if (cancelLabel) {
      const cancelBtn = el(
        "button",
        { type: "button", "data-mana-component": "button", "data-variant": "secondary", "data-full-width": "true" },
        [cancelLabel],
      );
      cancelBtn.addEventListener("click", () => {
        emitEvent(this, "cancel");
        this.close();
      });
      actions.append(cancelBtn);
    }

    const dialog = el(
      "div",
      {
        "data-mana-component": "alert-modal",
        "data-align": align ?? undefined,
        "data-state": "enter",
        role: "alertdialog",
      },
      [
        el("h2", { class: "mana-alert-modal-title" }, [title]),
        body ? el("p", { class: "mana-alert-modal-body" }, [body]) : null,
        actions,
      ],
    );

    backdrop.append(dialog);
    if (contained) this.replaceChildren(backdrop);
    else document.body.append(backdrop);
    this.backdropEl = backdrop;
  }
}

interface StepDef {
  id: string;
  title: string;
  subtitle?: string;
  body?: string;
}

export class ManaStepModalElement extends ManaElement {
  static observedAttributes = ["open", "steps", "step-index", "contained"];
  private backdropEl: HTMLDivElement | null = null;
  private exitTimer: ReturnType<typeof setTimeout> | null = null;

  protected onDisconnect(): void {
    if (this.exitTimer) clearTimeout(this.exitTimer);
    this.backdropEl?.remove();
    this.backdropEl = null;
  }

  close(): void {
    this.removeAttribute("open");
    emitEvent(this, "close");
  }

  protected render(): void {
    const open = this.hasAttribute("open") && this.getAttribute("open") !== "false";
    if (!open) {
      if (this.backdropEl) {
        const b = this.backdropEl;
        b.setAttribute("data-state", "exit");
        this.exitTimer = setTimeout(() => {
          b.remove();
          if (this.backdropEl === b) this.backdropEl = null;
        }, 260);
      }
      return;
    }

    if (this.exitTimer) clearTimeout(this.exitTimer);
    this.backdropEl?.remove();
    this.backdropEl = null;

    const steps = parseJsonAttr<StepDef[]>(this, "steps", []);
    if (!steps.length) return;
    const idx = Math.min(Math.max(0, Number(this.getAttribute("step-index") ?? "0") || 0), steps.length - 1);
    const step = steps[idx];
    const contained = this.hasAttribute("contained") && this.getAttribute("contained") !== "false";

    // Mirrors Discord mobile's StepModal: full-screen, header back/close + pill indicator, floating primary action.
    const pills = el(
      "div",
      {
        class: "mana-step-indicator",
        role: "progressbar",
        "aria-valuemin": "1",
        "aria-valuemax": String(steps.length),
        "aria-valuenow": String(idx + 1),
        "aria-label": `Step ${idx + 1} of ${steps.length}`,
      },
      steps.map((_, i) => el("span", { class: "mana-step-pill", "data-active": i === idx ? "true" : undefined })),
    );
    const leadBtn = el(
      "button",
      { type: "button", class: "mana-nav-header-action", "aria-label": idx === 0 ? "Close" : "Back" },
      [iconSvg(idx === 0 ? [...ICON_PATHS.x] : [...ICON_PATHS.chevronLeft], 22)],
    );
    leadBtn.addEventListener("click", () => {
      if (idx === 0) this.close();
      else {
        this.setAttribute("step-index", String(idx - 1));
        emitEvent(this, "step-change", { index: idx - 1 });
      }
    });

    const isLast = idx >= steps.length - 1;
    const nextBtn = el(
      "button",
      { type: "button", "data-mana-component": "button", "data-variant": "primary", "data-full-width": "true" },
      [isLast ? "Done" : "Next"],
    );
    nextBtn.addEventListener("click", () => {
      if (isLast) {
        emitEvent(this, "complete");
        this.close();
      } else {
        this.setAttribute("step-index", String(idx + 1));
        emitEvent(this, "step-change", { index: idx + 1 });
      }
    });

    const dialog = el(
      "div",
      {
        "data-mana-component": "step-modal",
        "data-contained": contained ? "true" : undefined,
        "data-state": "enter",
        role: "dialog",
        "aria-label": step.title,
      },
      [
        el("div", { class: "mana-step-modal-header" }, [leadBtn, pills]),
        el("div", { class: "mana-step-modal-content" }, [
          el("h2", { class: "mana-step-modal-title" }, [step.title]),
          step.subtitle ? el("p", { class: "mana-sheet-subtitle" }, [step.subtitle]) : null,
          step.body ? el("p", { class: "mana-alert-modal-body" }, [step.body]) : null,
        ]),
        el("div", { class: "mana-step-modal-floating" }, [nextBtn]),
      ],
    );
    const backdrop = dialog;

    if (contained) this.replaceChildren(backdrop);
    else document.body.append(backdrop);
    this.backdropEl = backdrop;
  }
}

export class ManaCoachmarkElement extends ManaElement {
  static observedAttributes = ["title", "body", "placement", "variant", "primary-label", "secondary-label"];

  protected render(): void {
    const title = this.getAttribute("title") ?? "";
    const body = this.getAttribute("body");
    const placement = this.getAttribute("placement") ?? "bottom";
    const variant = this.getAttribute("variant") ?? "default";
    const primaryLabel = this.getAttribute("primary-label");
    const secondaryLabel = this.getAttribute("secondary-label");

    this.setAttribute("data-mana-component", "coachmark");
    setBoolAttr(this, "data-placement", placement !== "none", placement);
    setBoolAttr(this, "data-variant", variant !== "default", variant);

    const dismissBtn = el(
      "button",
      { type: "button", class: "mana-nav-header-action", "aria-label": "Dismiss" },
      [iconSvg([...ICON_PATHS.x], 16)],
    );
    dismissBtn.style.width = "28px";
    dismissBtn.style.height = "28px";
    dismissBtn.style.minWidth = "28px";
    dismissBtn.addEventListener("click", () => emitEvent(this, "dismiss"));

    const actions = el("div", { class: "mana-coachmark-actions" });
    if (secondaryLabel) {
      const sec = el("button", { type: "button", "data-mana-component": "button", "data-variant": "secondary", "data-size": "sm" }, [
        secondaryLabel,
      ]);
      sec.addEventListener("click", () => emitEvent(this, "secondary-action"));
      actions.append(sec);
    }
    if (primaryLabel) {
      const pri = el("button", { type: "button", "data-mana-component": "button", "data-variant": "primary", "data-size": "sm" }, [
        primaryLabel,
      ]);
      pri.addEventListener("click", () => emitEvent(this, "primary-action"));
      actions.append(pri);
    }

    this.replaceChildren(
      ...(placement !== "none" ? [el("span", { class: "mana-coachmark-caret", "aria-hidden": "true" })] : []),
      el("div", { class: "mana-coachmark-header" }, [el("h3", { class: "mana-coachmark-title" }, [title]), dismissBtn]),
      ...(body ? [el("p", { class: "mana-coachmark-body" }, [body])] : []),
      ...(primaryLabel || secondaryLabel ? [actions] : []),
    );
  }
}

export class ManaSplitTextInputElement extends ManaElement {
  static observedAttributes = ["leading-text", "value", "placeholder", "label", "error", "disabled", "input-mode", "type"];
  private internalValue: string | null = null;

  protected render(): void {
    const leading = this.getAttribute("leading-text");
    const value = this.internalValue ?? this.getAttribute("value") ?? "";
    const label = this.getAttribute("label");
    const error = this.getAttribute("error");
    const disabled = this.hasAttribute("disabled") && this.getAttribute("disabled") !== "false";

    this.setAttribute("data-mana-component", "split-text-input");
    setBoolAttr(this, "data-error", Boolean(error));
    setBoolAttr(this, "data-disabled", disabled);

    const input = el("input", {
      class: "mana-split-input-field",
      type: this.getAttribute("type") ?? "text",
      placeholder: this.getAttribute("placeholder") ?? undefined,
      inputmode: this.getAttribute("input-mode") ?? undefined,
      "aria-label": label ?? undefined,
      disabled,
    });
    input.value = value;
    input.addEventListener("input", () => {
      this.internalValue = input.value;
      emitEvent(this, "change", { value: input.value });
    });

    const leadingEl = leading
      ? el("button", { type: "button", class: "mana-split-input-leading", disabled }, [leading])
      : null;
    leadingEl?.addEventListener("click", () => emitEvent(this, "leading-press"));

    this.replaceChildren(
      ...(label ? [el("span", { class: "mana-table-row-group-header" }, [label])] : []),
      el("div", { class: "mana-split-input-row" }, [...(leadingEl ? [leadingEl] : []), input]),
      ...(error ? [el("span", { class: "mana-table-row-group-helper" }, [error])] : []),
    );
  }
}

interface PileItemDef {
  id: string;
  name: string;
  src?: string;
  color?: string;
}

export class ManaAvatarPileElement extends ManaElement {
  static observedAttributes = ["items", "max", "size", "shape"];

  protected render(): void {
    const items = parseJsonAttr<PileItemDef[]>(this, "items", []);
    const max = Math.max(1, Number(this.getAttribute("max") ?? "4") || 4);
    const size = Math.max(16, Number(this.getAttribute("size") ?? "32") || 32);
    const shape = this.getAttribute("shape") === "guild" ? "guild" : "circle";

    this.setAttribute("data-mana-component", shape === "guild" ? "guild-icon-pile" : "avatar-pile");
    this.style.setProperty("--mana-pile-size", `${size}px`);

    const visible = items.slice(0, max);
    const overflow = Math.max(0, items.length - visible.length);

    const nodes = visible.map((item) => {
      const span = el("span", { class: "mana-pile-item", title: item.name });
      if (item.color) {
        span.style.background = item.color;
        span.style.color = "#fff";
      }
      if (item.src) span.append(el("img", { src: item.src, alt: item.name }));
      else span.textContent = item.name.slice(0, 2).toUpperCase();
      return span;
    });

    if (overflow > 0) {
      nodes.push(el("span", { class: "mana-pile-item mana-pile-overflow" }, [`+${overflow}`]));
    }
    this.replaceChildren(...nodes);
  }
}

export class ManaMobileChatInputElement extends ManaElement {
  static observedAttributes = ["placeholder", "value", "replying-to", "disabled"];

  protected render(): void {
    const placeholder = this.getAttribute("placeholder") ?? "Message #general";
    const value = this.getAttribute("value") ?? "";
    const replyingTo = this.getAttribute("replying-to");
    const disabled = this.hasAttribute("disabled") && this.getAttribute("disabled") !== "false";

    this.setAttribute("data-mana-component", "mobile-chat-input");

    const input = el("input", {
      type: "text",
      class: "mana-mobile-chat-field",
      placeholder,
      disabled,
    });
    input.value = value;

    const sendBtn = el(
      "button",
      {
        type: "button",
        class: value.trim() ? "mana-mobile-chat-icon-btn mana-mobile-chat-send-btn" : "mana-mobile-chat-icon-btn",
        "aria-label": "Send message",
        disabled: disabled || !value.trim(),
      },
      [iconSvg([...ICON_PATHS.send], 16)],
    );

    const syncDisabled = () => {
      const active = !disabled && Boolean(input.value.trim());
      sendBtn.disabled = !active;
      sendBtn.className = active ? "mana-mobile-chat-icon-btn mana-mobile-chat-send-btn" : "mana-mobile-chat-icon-btn";
    };

    const submit = () => {
      if (sendBtn.disabled) return;
      const text = input.value.trim();
      emitEvent(this, "send", { value: text });
      input.value = "";
      syncDisabled();
    };

    input.addEventListener("input", () => {
      syncDisabled();
      emitEvent(this, "change", { value: input.value });
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        submit();
      }
    });
    sendBtn.addEventListener("click", submit);

    const attachBtn = el(
      "button",
      { type: "button", class: "mana-mobile-chat-icon-btn", "aria-label": "Add attachment", disabled },
      [iconSvg([...ICON_PATHS.plus], 20)],
    );
    attachBtn.addEventListener("click", () => emitEvent(this, "attach"));

    const replyBar = replyingTo
      ? el("div", { class: "mana-mobile-chat-reply" }, [`Replying to ${replyingTo}`])
      : null;

    this.replaceChildren(
      ...(replyBar ? [replyBar] : []),
      el("div", { class: "mana-mobile-chat-pill" }, [attachBtn, input, sendBtn]),
    );
  }
}

export class ManaMobileDrawerElement extends ManaElement {
  static observedAttributes = ["open", "side"];
  private drawerNodes: Node[] = [];
  private mainNodes: Node[] = [];
  private captured = false;
  private scrimEl: HTMLDivElement | null = null;
  private panelEl: HTMLElement | null = null;
  private detachDrag: (() => void) | null = null;

  protected onConnect(): void {
    if (!this.captured) {
      this.captured = true;
      for (const node of Array.from(this.childNodes)) {
        const slot = node instanceof HTMLElement ? node.getAttribute("slot") : null;
        if (slot === "drawer") this.drawerNodes.push(node);
        else this.mainNodes.push(node);
      }
      this.replaceChildren();
    }
    this.setupDom();
  }

  protected onDisconnect(): void {
    this.detachDrag?.();
    this.detachDrag = null;
  }

  private setupDom(): void {
    if (this.panelEl) return;
    this.setAttribute("data-mana-component", "mobile-drawer");

    const content = el("div", { class: "mana-mobile-drawer-content" });
    for (const n of this.mainNodes) content.append(n);

    const scrim = el("div", { class: "mana-mobile-drawer-scrim" });
    scrim.addEventListener("click", () => {
      this.removeAttribute("open");
      emitEvent(this, "open-change", { open: false });
    });

    const panel = el("aside", { class: "mana-mobile-drawer-panel" });
    for (const n of this.drawerNodes) panel.append(n);

    this.replaceChildren(content, scrim, panel);
    this.scrimEl = scrim;
    this.panelEl = panel;

    const side = this.getAttribute("side") === "right" ? "right" : "left";
    this.detachDrag = attachHorizontalDrawerDrag(this, {
      getDrawerWidth: () => panel.getBoundingClientRect().width || 300,
      isOpen: () => this.hasAttribute("open") && this.getAttribute("open") !== "false",
      side,
      onDragStart: () => {
        scrim.setAttribute("data-dragging", "true");
        panel.setAttribute("data-dragging", "true");
      },
      onDragProgress: (p) => this.applyProgress(p),
      onDragEnd: (shouldOpen) => {
        scrim.removeAttribute("data-dragging");
        panel.removeAttribute("data-dragging");
        setBoolAttr(this, "open", shouldOpen, "");
        emitEvent(this, "open-change", { open: shouldOpen });
        this.applyProgress(shouldOpen ? 1 : 0);
      },
    });
  }

  private applyProgress(progress: number): void {
    if (!this.scrimEl || !this.panelEl) return;
    const side = this.getAttribute("side") === "right" ? "right" : "left";
    const pct = side === "left" ? (progress - 1) * 100 : (1 - progress) * 100;
    this.panelEl.setAttribute("data-side", side);
    this.panelEl.style.transform = `translateX(${pct}%)`;
    this.scrimEl.style.opacity = String(progress);
    this.scrimEl.style.pointerEvents = progress > 0.01 ? "auto" : "none";
  }

  protected render(): void {
    this.setupDom();
    const open = this.hasAttribute("open") && this.getAttribute("open") !== "false";
    this.applyProgress(open ? 1 : 0);
  }
}


export interface ManaStackScreenDef {
  id: string;
  title?: string;
  subtitle?: string;
  presentation?: "card" | "modal" | "fade";
  content?: string | Node;
}

export class ManaNavigatorScreenElement extends ManaElement {
  static observedAttributes = ["title", "subtitle", "presentation", "show-back"];
  private bodyNodes: Node[] = [];
  private captured = false;

  protected onConnect(): void {
    if (!this.captured) {
      this.captured = true;
      this.bodyNodes = Array.from(this.childNodes);
      this.replaceChildren();
    }
  }

  protected render(): void {
    const title = this.getAttribute("title");
    const subtitle = this.getAttribute("subtitle");
    const presentation = this.getAttribute("presentation") ?? "card";
    const showBack = this.hasAttribute("show-back") && this.getAttribute("show-back") !== "false";

    this.setAttribute("data-mana-component", "navigator-screen");
    this.setAttribute("data-presentation", presentation);

    const children: Node[] = [];
    if (title || subtitle || showBack) {
      const backBtn = showBack
        ? el(
            "button",
            {
              type: "button",
              class: "mana-nav-header-action",
              "aria-label": presentation === "modal" ? "Close" : "Back",
            },
            [iconSvg(presentation === "modal" ? [...ICON_PATHS.x] : [...ICON_PATHS.chevronLeft], 20)],
          )
        : null;
      backBtn?.addEventListener("click", () => emitEvent(this, "back"));

      children.push(
        el("header", { "data-mana-component": "navigator-header", "data-bordered": "true" }, [
          el("div", { class: "mana-nav-header-side" }, [backBtn]),
          el("div", { class: "mana-nav-header-center" }, [
            el("div", { class: "mana-nav-header-titles" }, [
              title ? el("h1", { class: "mana-nav-header-title" }, [title]) : null,
              subtitle ? el("span", { class: "mana-nav-header-subtitle" }, [subtitle]) : null,
            ]),
          ]),
          el("div", { class: "mana-nav-header-side mana-nav-header-side--end" }),
        ]),
      );
    }

    const body = el("div", { class: "mana-nav-screen-body" });
    for (const n of this.bodyNodes) body.append(n);
    children.push(body);
    this.replaceChildren(...children);
  }
}

export class ManaNavigationStackElement extends ManaElement {
  static observedAttributes = ["gesture-enabled"];
  private entries: Array<{ def: ManaStackScreenDef; el: HTMLElement; scrim: HTMLDivElement }> = [];
  private detachSwipe: (() => void) | null = null;

  protected onConnect(): void {
    this.setAttribute("data-mana-component", "navigation-stack");
    const initialScreens = Array.from(this.children).filter(
      (c): c is HTMLElement => c instanceof HTMLElement,
    );
    if (initialScreens.length && this.entries.length === 0) {
      for (const node of initialScreens) {
        const scrim = el("div", { class: "mana-nav-screen-scrim", "aria-hidden": "true" });
        node.setAttribute("data-mana-component", "navigator-screen");
        node.append(scrim);
        node.addEventListener("back", () => this.pop());
        this.entries.push({
          def: {
            id: node.getAttribute("id") ?? `screen-${this.entries.length}`,
            title: node.getAttribute("title") ?? undefined,
            presentation: (node.getAttribute("presentation") as "card" | "modal" | "fade") ?? "card",
          },
          el: node,
          scrim,
        });
      }
      this.syncLayers();
    }

    this.detachSwipe = attachStackSwipeBack(this, {
      getWidth: () => this.getBoundingClientRect().width || 390,
      canSwipeBack: () =>
        this.getAttribute("gesture-enabled") !== "false" &&
        this.entries.length > 1 &&
        (this.entries[this.entries.length - 1]?.def.presentation ?? "card") === "card",
      onSwipeStart: () => {
        this.setAttribute("data-swiping", "true");
        const top = this.entries[this.entries.length - 1];
        const under = this.entries[this.entries.length - 2];
        top?.el.setAttribute("data-swiping", "true");
        under?.el.setAttribute("data-swiping", "true");
      },
      onSwipeProgress: (p) => {
        const top = this.entries[this.entries.length - 1];
        const under = this.entries[this.entries.length - 2];
        const rtl = typeof getComputedStyle !== "undefined" && getComputedStyle(this).direction === "rtl";
        const dir = rtl ? -1 : 1;
        if (top) top.el.style.transform = `translateX(${dir * p * 100}%)`;
        if (under) {
          under.el.style.transform = `translateX(${dir * -30 * (1 - p)}%)`;
          under.scrim.style.opacity = String(Math.max(0, (1 - p) * NAV_SCRIM_OPACITY));
        }
      },
      onSwipeEnd: (shouldPop, velocityX, progress) => {
        this.removeAttribute("data-swiping");
        const top = this.entries[this.entries.length - 1];
        const under = this.entries[this.entries.length - 2];
        top?.el.removeAttribute("data-swiping");
        under?.el.removeAttribute("data-swiping");
        if (under) under.scrim.style.opacity = "";
        if (shouldPop) {
          this.pop({ progress, velocityX });
        } else {
          if (top) top.el.style.transform = "";
          if (under) under.el.style.transform = "";
        }
      },
    });
  }

  protected onDisconnect(): void {
    this.detachSwipe?.();
    this.detachSwipe = null;
  }

  get depth(): number {
    return this.entries.length;
  }

  push(def: ManaStackScreenDef): void {
    const presentation = def.presentation ?? "card";
    const screenEl = el("div", {
      "data-mana-component": "navigator-screen",
      "data-presentation": presentation,
      "data-entering": "true",
    });

    if (def.title || def.subtitle || this.entries.length > 0) {
      const backBtn =
        this.entries.length > 0
          ? el(
              "button",
              {
                type: "button",
                class: "mana-nav-header-action",
                "aria-label": presentation === "modal" ? "Close" : "Back",
              },
              [iconSvg(presentation === "modal" ? [...ICON_PATHS.x] : [...ICON_PATHS.chevronLeft], 20)],
            )
          : null;
      backBtn?.addEventListener("click", () => this.pop());
      screenEl.append(
        el("header", { "data-mana-component": "navigator-header", "data-bordered": "true" }, [
          el("div", { class: "mana-nav-header-side" }, [backBtn]),
          el("div", { class: "mana-nav-header-center" }, [
            el("div", { class: "mana-nav-header-titles" }, [
              def.title ? el("h1", { class: "mana-nav-header-title" }, [def.title]) : null,
              def.subtitle ? el("span", { class: "mana-nav-header-subtitle" }, [def.subtitle]) : null,
            ]),
          ]),
          el("div", { class: "mana-nav-header-side mana-nav-header-side--end" }),
        ]),
      );
    }

    const body = el("div", { class: "mana-nav-screen-body" });
    if (typeof def.content === "string") body.textContent = def.content;
    else if (def.content) body.append(def.content);
    const scrim = el("div", { class: "mana-nav-screen-scrim", "aria-hidden": "true" });
    screenEl.append(body, scrim);

    this.append(screenEl);
    this.entries.push({ def, el: screenEl, scrim });
    this.syncLayers();
    emitEvent(this, "change", { depth: this.entries.length, topId: def.id });
  }

  pop(swipe?: { progress: number; velocityX: number }): void {
    if (this.entries.length <= 1) return;
    const popped = this.entries.pop()!;
    const nextTop = this.entries[this.entries.length - 1];
    popped.el.removeAttribute("data-entering");
    popped.el.setAttribute("data-layer", "exiting");
    this.syncLayers();
    emitEvent(this, "change", {
      depth: this.entries.length,
      topId: nextTop?.def.id,
    });
    if (swipe) {
      const rtl = typeof getComputedStyle !== "undefined" && getComputedStyle(this).direction === "rtl";
      const width = this.getBoundingClientRect().width || 390;
      settleStackExit(popped.el, {
        fromProgress: swipe.progress,
        velocityX: swipe.velocityX,
        width,
        rtl,
        onDone: () => popped.el.remove(),
      });
      if (nextTop) {
        settleStackReturn(nextTop.el, {
          fromProgress: swipe.progress,
          velocityX: swipe.velocityX,
          width,
          rtl,
        });
      }
    } else {
      setTimeout(() => popped.el.remove(), NAV_SPRING.duration + 60);
    }
  }

  popToRoot(): void {
    if (this.entries.length <= 1) return;
    const poppedTop = this.entries.pop()!;
    while (this.entries.length > 1) {
      this.entries.pop()?.el.remove();
    }
    poppedTop.el.removeAttribute("data-entering");
    poppedTop.el.setAttribute("data-layer", "exiting");
    this.syncLayers();
    emitEvent(this, "change", {
      depth: this.entries.length,
      topId: this.entries[0]?.def.id,
    });
    setTimeout(() => poppedTop.el.remove(), NAV_SPRING.duration);
  }

  private syncLayers(): void {
    const topIdx = this.entries.length - 1;
    const topPres = this.entries[topIdx]?.def.presentation ?? "card";
    this.entries.forEach((item, idx) => {
      const layer = idx === topIdx ? "top" : idx === topIdx - 1 ? "under" : "hidden";
      item.el.setAttribute("data-layer", layer);
      setBoolAttr(item.el, "data-has-shadow", idx > 0 && (item.def.presentation ?? "card") === "card");
      if (layer === "under") item.el.setAttribute("data-under-presentation", topPres);
      else item.el.removeAttribute("data-under-presentation");
    });
  }

  protected render(): void {
    this.setAttribute("data-mana-component", "navigation-stack");
  }
}
