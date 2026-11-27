import {
  addMonths,
  compareDates,
  computeFloatingPosition,
  formatCalendarDate,
  formatMonthYear,
  getMonthGrid,
  isDateOutOfBounds,
  isSameDate,
  todayDate,
  WEEKDAY_LABELS,
  type CalendarDateValue,
} from "@mana/core";
import { el, emitEvent, ICON_PATHS, iconSvg, isActivateKey, ManaElement, parseJsonAttr, setBoolAttr } from "./utils";

export interface ListOptionItem {
  id?: string;
  value: string;
  label: string;
  group?: string;
  disabled?: boolean;
}

export interface TabItemConfig {
  id: string;
  label: string;
  disabled?: boolean;
  content?: string;
}

export interface TagItemConfig {
  id: string;
  label: string;
  selected?: boolean;
  disabled?: boolean;
  removable?: boolean;
}

function parseIsoDate(raw: string | null): CalendarDateValue | null {
  if (!raw) return null;
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
}

export class ManaTagElement extends ManaElement {
  static observedAttributes = ["label", "variant", "size", "selected", "disabled", "removable"];

  protected onConnect(): void {
    this.addEventListener("click", this.onClick);
    this.addEventListener("keydown", this.onKeyDown);
  }
  protected onDisconnect(): void {
    this.removeEventListener("click", this.onClick);
    this.removeEventListener("keydown", this.onKeyDown);
  }

  private onClick = (e: MouseEvent) => {
    if (this.hasAttribute("disabled")) return;
    if ((e.target as HTMLElement)?.closest(".mana-tag-remove")) return;
    const next = !this.hasAttribute("selected");
    if (next) this.setAttribute("selected", "");
    else this.removeAttribute("selected");
    emitEvent(this, "change", { selected: next, label: this.getAttribute("label") ?? this.textContent?.trim() ?? "" });
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.hasAttribute("disabled")) return;
    if (isActivateKey(e)) {
      e.preventDefault();
      this.click();
    } else if ((e.key === "Backspace" || e.key === "Delete") && this.hasAttribute("removable")) {
      e.preventDefault();
      emitEvent(this, "remove", { label: this.getAttribute("label") ?? "" });
    }
  };

  protected render(): void {
    const label = this.getAttribute("label");
    const variant = this.getAttribute("variant") ?? "default";
    const size = this.getAttribute("size") ?? "sm";
    const selected = this.hasAttribute("selected");
    const disabled = this.hasAttribute("disabled");
    const removable = this.hasAttribute("removable");

    this.setAttribute("data-mana-component", "tag");
    this.setAttribute("data-variant", variant);
    this.setAttribute("data-size", size);
    setBoolAttr(this, "data-selected", selected);
    setBoolAttr(this, "data-disabled", disabled);
    this.setAttribute("role", "option");
    this.setAttribute("aria-selected", String(selected));
    this.setAttribute("tabindex", disabled ? "-1" : "0");

    if (label != null) {
      const nodes: (Node | string)[] = [el("span", { class: "mana-text-body-sm-medium" }, [label])];
      if (removable) {
        const rm = el("button", { type: "button", class: "mana-tag-remove", "aria-label": `Remove ${label}` }, [
          iconSvg([...ICON_PATHS.x], 12),
        ]);
        rm.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (!disabled) emitEvent(this, "remove", { label });
        });
        nodes.push(rm);
      }
      this.replaceChildren(...nodes);
    }
  }
}

export class ManaTagGroupElement extends ManaElement {
  static observedAttributes = ["items", "layout", "size", "variant", "aria-label"];
  private _items: TagItemConfig[] | null = null;

  get items(): TagItemConfig[] {
    return this._items ?? parseJsonAttr<TagItemConfig[]>(this, "items", []);
  }
  set items(v: TagItemConfig[]) {
    this._items = v;
    if (this.mounted) this.render();
  }

  protected render(): void {
    this.setAttribute("data-mana-component", "tag-group");
    this.setAttribute("role", "listbox");
    const layout = this.getAttribute("layout");
    if (layout) this.setAttribute("data-layout", layout);
    const items = this.items;
    if (items.length === 0) return;

    const size = this.getAttribute("size") ?? "sm";
    const variant = this.getAttribute("variant") ?? "default";
    this.replaceChildren();
    for (const item of items) {
      const tag = document.createElement("mana-tag") as ManaTagElement;
      tag.setAttribute("label", item.label);
      tag.setAttribute("size", size);
      tag.setAttribute("variant", variant);
      if (item.selected) tag.setAttribute("selected", "");
      if (item.disabled) tag.setAttribute("disabled", "");
      if (item.removable) tag.setAttribute("removable", "");
      tag.addEventListener("remove", (ev) => {
        ev.stopPropagation();
        emitEvent(this, "remove", { id: item.id, item });
      });
      tag.addEventListener("change", (ev) => {
        ev.stopPropagation();
        emitEvent(this, "change", { id: item.id, selected: tag.hasAttribute("selected"), item });
      });
      this.append(tag);
    }
  }
}

export class ManaListBoxElement extends ManaElement {
  static observedAttributes = ["items", "value", "selection-mode", "empty-text", "scrollable"];
  private _items: ListOptionItem[] | null = null;
  private activeIndex = -1;

  get items(): ListOptionItem[] {
    return this._items ?? parseJsonAttr<ListOptionItem[]>(this, "items", []);
  }
  set items(v: ListOptionItem[]) {
    this._items = v;
    if (this.mounted) this.render();
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }
  set value(v: string) {
    this.setAttribute("value", v);
  }

  protected onConnect(): void {
    this.addEventListener("keydown", this.onKeyDown);
  }
  protected onDisconnect(): void {
    this.removeEventListener("keydown", this.onKeyDown);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    const opts = this.items;
    if (!opts.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      if (e.key === "Home") this.activeIndex = 0;
      else if (e.key === "End") this.activeIndex = opts.length - 1;
      else {
        const dir = e.key === "ArrowDown" ? 1 : -1;
        this.activeIndex = (this.activeIndex + dir + opts.length) % opts.length;
      }
      this.render();
    } else if (isActivateKey(e) && this.activeIndex >= 0 && opts[this.activeIndex] && !opts[this.activeIndex].disabled) {
      e.preventDefault();
      const item = opts[this.activeIndex];
      this.setAttribute("value", item.value);
      emitEvent(this, "change", { value: item.value, item });
    }
  };

  protected render(): void {
    this.setAttribute("data-mana-component", "listbox");
    this.setAttribute("role", "listbox");
    this.setAttribute("tabindex", "0");
    setBoolAttr(this, "data-scrollable", this.hasAttribute("scrollable"));

    const opts = this.items;
    const current = this.value;
    this.replaceChildren();

    if (opts.length === 0) {
      this.append(el("div", { class: "mana-listbox-empty mana-text-body-sm-normal" }, [this.getAttribute("empty-text") ?? "No items"]));
      return;
    }

    let lastGroup: string | undefined;
    opts.forEach((item, idx) => {
      if (item.group && item.group !== lastGroup) {
        lastGroup = item.group;
        this.append(el("div", { class: "mana-listbox-group-label mana-text-body-xs-semibold" }, [item.group]));
      }
      const selected = item.value === current;
      const optionEl = el(
        "div",
        {
          class: "mana-listbox-option",
          role: "option",
          "aria-selected": String(selected),
          "aria-disabled": item.disabled ? "true" : undefined,
          "data-focus-visible": idx === this.activeIndex ? "true" : undefined,
        },
        [
          el("div", { class: "mana-listbox-option-content" }, [
            el("span", { class: "mana-listbox-option-label mana-text-body-md-medium" }, [item.label]),
            selected
              ? el("span", { class: "mana-listbox-selected-icon", "aria-hidden": "true" }, [iconSvg([...ICON_PATHS.check], 16)])
              : null,
          ]),
        ],
      );
      optionEl.addEventListener("click", () => {
        if (item.disabled) return;
        this.activeIndex = idx;
        this.setAttribute("value", item.value);
        emitEvent(this, "change", { value: item.value, item });
      });
      this.append(optionEl);
    });
  }
}

export class ManaSelectElement extends ManaElement {
  static observedAttributes = ["options", "value", "placeholder", "disabled", "read-only", "clearable", "full-width"];
  private _options: ListOptionItem[] | null = null;
  private isOpen = false;
  private dropdownEl: HTMLDivElement | null = null;

  get options(): ListOptionItem[] {
    return this._options ?? parseJsonAttr<ListOptionItem[]>(this, "options", []);
  }
  set options(v: ListOptionItem[]) {
    this._options = v;
    if (this.mounted) this.render();
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }
  set value(v: string) {
    this.setAttribute("value", v);
  }

  protected onDisconnect(): void {
    this.closeDropdown();
    document.removeEventListener("pointerdown", this.onOutsideClick);
    document.removeEventListener("keydown", this.onDocKeyDown);
  }

  private onOutsideClick = (e: PointerEvent) => {
    const t = e.target as Node | null;
    if (!t) return;
    if (this.contains(t) || this.dropdownEl?.contains(t)) return;
    this.closeDropdown();
  };

  private onDocKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") this.closeDropdown();
  };

  private closeDropdown(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.dropdownEl?.remove();
    this.dropdownEl = null;
    document.removeEventListener("pointerdown", this.onOutsideClick);
    document.removeEventListener("keydown", this.onDocKeyDown);
    if (this.mounted) this.render();
  }

  private openDropdown(): void {
    if (this.hasAttribute("disabled") || this.hasAttribute("read-only")) return;
    this.isOpen = true;
    this.render();
    const field = this.querySelector<HTMLElement>('[data-mana-component="select-input-field"]');
    if (!field) return;

    const lb = document.createElement("mana-listbox") as ManaListBoxElement;
    lb.items = this.options;
    lb.value = this.value;
    lb.addEventListener("change", (ev) => {
      ev.stopPropagation();
      const detail = (ev as CustomEvent<{ value: string; item: ListOptionItem }>).detail;
      this.setAttribute("value", detail.value);
      this.closeDropdown();
      emitEvent(this, "change", detail);
    });

    this.dropdownEl = el("div", { class: "mana-select-dropdown mana-floating-layer" }, [lb]);
    this.dropdownEl.style.position = "fixed";
    document.body.append(this.dropdownEl);

    void computeFloatingPosition(field, this.dropdownEl, {
      placement: "bottom-start",
      spacing: 4,
      matchReferenceWidth: true,
    }).then((pos) => {
      if (!this.dropdownEl) return;
      this.dropdownEl.style.left = `${pos.x}px`;
      this.dropdownEl.style.top = `${pos.y}px`;
    });

    document.addEventListener("pointerdown", this.onOutsideClick);
    document.addEventListener("keydown", this.onDocKeyDown);
  }

  protected render(): void {
    const disabled = this.hasAttribute("disabled");
    const readOnly = this.hasAttribute("read-only");
    const clearable = this.hasAttribute("clearable");
    const fullWidth = this.hasAttribute("full-width");
    const placeholder = this.getAttribute("placeholder") ?? "Select…";
    const selected = this.options.find((o) => o.value === this.value);

    this.setAttribute("data-mana-component", "select");
    setBoolAttr(this, "data-full-width", fullWidth);

    const display = selected
      ? el("span", { class: "mana-select-single-option mana-text-body-md-normal" }, [selected.label])
      : el("span", { class: "mana-select-placeholder mana-text-body-md-normal" }, [placeholder]);

    const btn = el("div", { class: "mana-select-button" }, [display]);
    const clearBtn =
      clearable && selected && !disabled && !readOnly
        ? el("button", { type: "button", class: "mana-select-clear", "aria-label": "Clear selection" }, [
            iconSvg([...ICON_PATHS.x], 14),
          ])
        : null;
    if (clearBtn) {
      clearBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.setAttribute("value", "");
        emitEvent(this, "change", { value: "", item: null });
      });
    }

    const chevron = el("span", { class: "mana-select-chevron-btn", "aria-hidden": "true" }, [
      iconSvg([...ICON_PATHS.chevronDown], 20, "0 0 24 24", `mana-select-chevron${this.isOpen ? " mana-select-chevron--open" : ""}`),
    ]);

    const field = el(
      "div",
      {
        class: "mana-input-field-wrapper",
        "data-mana-component": "select-input-field",
        "data-open": this.isOpen ? "true" : undefined,
        "data-disabled": disabled ? "true" : undefined,
        "data-read-only": readOnly ? "true" : undefined,
        role: "combobox",
        "aria-expanded": String(this.isOpen),
        "aria-haspopup": "listbox",
        tabindex: disabled ? -1 : 0,
      },
      [btn, clearBtn, chevron],
    );

    field.addEventListener("click", () => {
      if (this.isOpen) this.closeDropdown();
      else this.openDropdown();
    });
    field.addEventListener("keydown", (e) => {
      if (isActivateKey(e) || e.key === "ArrowDown") {
        e.preventDefault();
        if (!this.isOpen) this.openDropdown();
      }
    });

    this.replaceChildren(field);
  }
}

export class ManaComboBoxElement extends ManaElement {
  static observedAttributes = ["options", "value", "placeholder", "disabled", "full-width"];
  private _options: ListOptionItem[] | null = null;
  private isOpen = false;
  private query = "";
  private inputEl: HTMLInputElement | null = null;
  private dropdownEl: HTMLDivElement | null = null;

  get options(): ListOptionItem[] {
    return this._options ?? parseJsonAttr<ListOptionItem[]>(this, "options", []);
  }
  set options(v: ListOptionItem[]) {
    this._options = v;
    if (this.mounted) this.renderDropdown();
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }
  set value(v: string) {
    this.setAttribute("value", v);
  }

  protected onDisconnect(): void {
    this.closeDropdown();
    document.removeEventListener("pointerdown", this.onOutsideClick);
  }

  private onOutsideClick = (e: PointerEvent) => {
    const t = e.target as Node | null;
    if (!t || this.contains(t) || this.dropdownEl?.contains(t)) return;
    this.closeDropdown();
  };

  private closeDropdown(): void {
    this.isOpen = false;
    this.dropdownEl?.remove();
    this.dropdownEl = null;
    document.removeEventListener("pointerdown", this.onOutsideClick);
  }

  private renderDropdown(): void {
    if (!this.isOpen || !this.inputEl) return;
    const q = this.query.trim().toLowerCase();
    const filtered = q ? this.options.filter((o) => o.label.toLowerCase().includes(q)) : this.options;

    if (!this.dropdownEl) {
      this.dropdownEl = el("div", { class: "mana-select-dropdown mana-floating-layer" });
      this.dropdownEl.style.position = "fixed";
      document.body.append(this.dropdownEl);
      document.addEventListener("pointerdown", this.onOutsideClick);
    }

    const lb = document.createElement("mana-listbox") as ManaListBoxElement;
    lb.items = filtered;
    lb.value = this.value;
    lb.setAttribute("empty-text", "No matching options");
    lb.addEventListener("change", (ev) => {
      ev.stopPropagation();
      const detail = (ev as CustomEvent<{ value: string; item: ListOptionItem }>).detail;
      this.query = detail.item.label;
      if (this.inputEl) this.inputEl.value = detail.item.label;
      this.setAttribute("value", detail.value);
      this.closeDropdown();
      emitEvent(this, "change", detail);
    });
    this.dropdownEl.replaceChildren(lb);

    const anchor = this.querySelector<HTMLElement>(".mana-input-field-wrapper") ?? this;
    void computeFloatingPosition(anchor, this.dropdownEl, {
      placement: "bottom-start",
      spacing: 4,
      matchReferenceWidth: true,
    }).then((pos) => {
      if (!this.dropdownEl) return;
      this.dropdownEl.style.left = `${pos.x}px`;
      this.dropdownEl.style.top = `${pos.y}px`;
    });
  }

  protected onConnect(): void {
    if (!this.inputEl) {
      this.inputEl = el("input", { type: "text", class: "mana-text-input-native", role: "combobox", autocomplete: "off" });
      this.inputEl.addEventListener("focus", () => {
        if (this.hasAttribute("disabled")) return;
        this.isOpen = true;
        this.renderDropdown();
      });
      this.inputEl.addEventListener("input", () => {
        this.query = this.inputEl!.value;
        this.isOpen = true;
        this.renderDropdown();
      });
      this.inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Escape") this.closeDropdown();
      });
      const chevron = el("span", { class: "mana-select-chevron-btn", "aria-hidden": "true" }, [
        iconSvg([...ICON_PATHS.chevronDown], 20, "0 0 24 24", "mana-select-chevron"),
      ]);
      const wrap = el("div", { class: "mana-input-field-wrapper", "data-mana-component": "text-input", "data-has-trailing": "true" }, [
        this.inputEl,
        chevron,
      ]);
      this.append(wrap);
    }
  }

  protected render(): void {
    this.setAttribute("data-mana-component", "combobox");
    setBoolAttr(this, "data-full-width", this.hasAttribute("full-width"));
    const disabled = this.hasAttribute("disabled");
    const wrap = this.querySelector<HTMLElement>(".mana-input-field-wrapper");
    if (wrap) setBoolAttr(wrap, "data-disabled", disabled);
    if (this.inputEl) {
      this.inputEl.disabled = disabled;
      this.inputEl.placeholder = this.getAttribute("placeholder") ?? "Search…";
      const match = this.options.find((o) => o.value === this.value);
      if (match && !this.isOpen) this.inputEl.value = match.label;
    }
  }
}

export class ManaTabsElement extends ManaElement {
  static observedAttributes = ["items", "value", "variant"];
  private _items: TabItemConfig[] | null = null;

  get items(): TabItemConfig[] {
    return this._items ?? parseJsonAttr<TabItemConfig[]>(this, "items", []);
  }
  set items(v: TabItemConfig[]) {
    this._items = v;
    if (this.mounted) this.render();
  }

  get value(): string {
    return this.getAttribute("value") ?? this.items[0]?.id ?? "";
  }
  set value(v: string) {
    this.setAttribute("value", v);
  }

  protected render(): void {
    const items = this.items;
    const activeId = this.value || items[0]?.id || "";
    const variant = this.getAttribute("variant") ?? "default";

    this.setAttribute("data-mana-component", "tabs");
    this.setAttribute("data-variant", variant);

    const list = el("div", { class: "mana-tabs-list", role: "tablist" });
    const indicator = el("div", { class: "mana-tabs-indicator" });
    const strip = el("div", { class: "mana-tabs-strip" }, [
      el("div", { class: "mana-tabs-rail" }),
      list,
      indicator,
    ]);

    let activeBtn: HTMLButtonElement | null = null;
    items.forEach((tab, idx) => {
      const selected = tab.id === activeId;
      const btn = el(
        "button",
        {
          type: "button",
          class: "mana-tab-item mana-text-body-md-semibold",
          role: "tab",
          "aria-selected": String(selected),
          disabled: Boolean(tab.disabled),
          tabindex: selected ? 0 : -1,
        },
        [tab.label],
      );
      if (selected) activeBtn = btn;
      btn.addEventListener("click", () => {
        if (tab.disabled) return;
        this.setAttribute("value", tab.id);
        emitEvent(this, "change", { value: tab.id, item: tab });
      });
      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const enabled = items.filter((t) => !t.disabled);
          if (!enabled.length) return;
          const ci = enabled.findIndex((t) => t.id === tab.id);
          const next = enabled[(ci + (e.key === "ArrowRight" ? 1 : -1) + enabled.length) % enabled.length];
          this.setAttribute("value", next.id);
          emitEvent(this, "change", { value: next.id, item: next });
          const target = this.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]');
          target?.focus();
        }
      });
      list.append(btn);
      void idx;
    });

    const activeTab = items.find((t) => t.id === activeId);
    const panel = activeTab?.content != null
      ? el("div", { class: "mana-tab-panel", role: "tabpanel" }, [activeTab.content])
      : null;

    this.replaceChildren(strip, ...(panel ? [panel] : []));

    if (activeBtn) {
      const b = activeBtn as HTMLButtonElement;
      indicator.style.width = `${b.offsetWidth || 48}px`;
      indicator.style.transform = `translateX(${b.offsetLeft || 0}px)`;
    }
  }
}

export class ManaCalendarElement extends ManaElement {
  static observedAttributes = ["value", "min", "max", "disabled"];
  private viewYear = todayDate().year;
  private viewMonth = todayDate().month;

  protected onConnect(): void {
    const parsed = parseIsoDate(this.getAttribute("value"));
    if (parsed) {
      this.viewYear = parsed.year;
      this.viewMonth = parsed.month;
    }
  }

  protected render(): void {
    const selected = parseIsoDate(this.getAttribute("value"));
    const min = parseIsoDate(this.getAttribute("min")) ?? undefined;
    const max = parseIsoDate(this.getAttribute("max")) ?? undefined;
    const disabled = this.hasAttribute("disabled");

    this.setAttribute("data-mana-component", "calendar");

    const prevBtn = el("button", { type: "button", class: "mana-calendar-cell", "aria-label": "Previous month", disabled }, [
      iconSvg([...ICON_PATHS.chevronLeft], 16),
    ]);
    prevBtn.addEventListener("click", () => {
      const m = addMonths(this.viewYear, this.viewMonth, -1);
      this.viewYear = m.year;
      this.viewMonth = m.month;
      this.render();
    });

    const nextBtn = el("button", { type: "button", class: "mana-calendar-cell", "aria-label": "Next month", disabled }, [
      iconSvg([...ICON_PATHS.chevronRight], 16),
    ]);
    nextBtn.addEventListener("click", () => {
      const m = addMonths(this.viewYear, this.viewMonth, 1);
      this.viewYear = m.year;
      this.viewMonth = m.month;
      this.render();
    });

    const header = el("div", { class: "mana-calendar-header" }, [
      prevBtn,
      el("span", { class: "mana-text-body-md-semibold mana-heading-default-color" }, [formatMonthYear(this.viewYear, this.viewMonth)]),
      nextBtn,
    ]);

    const grid = el("div", { class: "mana-calendar-grid", role: "grid" });
    for (const wd of WEEKDAY_LABELS) {
      grid.append(el("span", { class: "mana-calendar-weekday mana-text-body-xs-semibold" }, [wd]));
    }
    for (const cell of getMonthGrid(this.viewYear, this.viewMonth)) {
      if (!cell) {
        grid.append(el("span", { class: "mana-calendar-weekday", "aria-hidden": "true" }));
        continue;
      }
      const isSelected = isSameDate(cell, selected);
      const isOob = disabled || isDateOutOfBounds(cell, min, max);
      const btn = el(
        "button",
        {
          type: "button",
          class: "mana-calendar-cell",
          "data-selected": isSelected ? "true" : undefined,
          "aria-selected": String(isSelected),
          disabled: isOob,
        },
        [String(cell.day)],
      );
      btn.addEventListener("click", () => {
        if (isOob) return;
        const iso = formatCalendarDate(cell);
        this.setAttribute("value", iso);
        emitEvent(this, "change", { value: iso, date: cell });
      });
      grid.append(btn);
    }

    this.replaceChildren(header, grid);
  }
}

export class ManaRangeCalendarElement extends ManaElement {
  static observedAttributes = ["start", "end", "min", "max", "disabled"];
  private viewYear = todayDate().year;
  private viewMonth = todayDate().month;
  private pendingStart: CalendarDateValue | null = null;

  protected onConnect(): void {
    const s = parseIsoDate(this.getAttribute("start"));
    if (s) {
      this.viewYear = s.year;
      this.viewMonth = s.month;
    }
  }

  protected render(): void {
    const start = this.pendingStart ?? parseIsoDate(this.getAttribute("start"));
    const end = this.pendingStart ? null : parseIsoDate(this.getAttribute("end"));
    const min = parseIsoDate(this.getAttribute("min")) ?? undefined;
    const max = parseIsoDate(this.getAttribute("max")) ?? undefined;
    const disabled = this.hasAttribute("disabled");

    this.setAttribute("data-mana-component", "range-calendar");

    const prevBtn = el("button", { type: "button", class: "mana-calendar-cell", "aria-label": "Previous month", disabled }, [
      iconSvg([...ICON_PATHS.chevronLeft], 16),
    ]);
    prevBtn.addEventListener("click", () => {
      const m = addMonths(this.viewYear, this.viewMonth, -1);
      this.viewYear = m.year;
      this.viewMonth = m.month;
      this.render();
    });

    const nextBtn = el("button", { type: "button", class: "mana-calendar-cell", "aria-label": "Next month", disabled }, [
      iconSvg([...ICON_PATHS.chevronRight], 16),
    ]);
    nextBtn.addEventListener("click", () => {
      const m = addMonths(this.viewYear, this.viewMonth, 1);
      this.viewYear = m.year;
      this.viewMonth = m.month;
      this.render();
    });

    const header = el("div", { class: "mana-calendar-header" }, [
      prevBtn,
      el("span", { class: "mana-text-body-md-semibold mana-heading-default-color" }, [formatMonthYear(this.viewYear, this.viewMonth)]),
      nextBtn,
    ]);

    const grid = el("div", { class: "mana-calendar-grid", role: "grid" });
    for (const wd of WEEKDAY_LABELS) {
      grid.append(el("span", { class: "mana-calendar-weekday mana-text-body-xs-semibold" }, [wd]));
    }
    for (const cell of getMonthGrid(this.viewYear, this.viewMonth)) {
      if (!cell) {
        grid.append(el("span", { class: "mana-calendar-weekday", "aria-hidden": "true" }));
        continue;
      }
      const isStart = isSameDate(cell, start);
      const isEnd = isSameDate(cell, end);
      const inRange = Boolean(start && end && compareDates(cell, start) >= 0 && compareDates(cell, end) <= 0);
      const isOob = disabled || isDateOutOfBounds(cell, min, max);

      const btn = el(
        "button",
        {
          type: "button",
          class: "mana-calendar-cell",
          "data-selected": isStart || isEnd ? "true" : undefined,
          "data-in-range": inRange && !isStart && !isEnd ? "true" : undefined,
          "data-selection-start": isStart ? "true" : undefined,
          "data-selection-end": isEnd ? "true" : undefined,
          disabled: isOob,
        },
        [String(cell.day)],
      );

      btn.addEventListener("click", () => {
        if (isOob) return;
        if (!this.pendingStart) {
          this.pendingStart = cell;
          this.render();
        } else {
          const ordered = compareDates(this.pendingStart, cell) <= 0 ? [this.pendingStart, cell] : [cell, this.pendingStart];
          this.pendingStart = null;
          const sIso = formatCalendarDate(ordered[0]);
          const eIso = formatCalendarDate(ordered[1]);
          this.setAttribute("start", sIso);
          this.setAttribute("end", eIso);
          emitEvent(this, "change", { start: sIso, end: eIso });
        }
      });

      grid.append(btn);
    }

    this.replaceChildren(header, grid);
  }
}

export class ManaDatePickerElement extends ManaElement {
  static observedAttributes = ["value", "min", "max", "placeholder", "disabled"];
  private isOpen = false;
  private popupEl: HTMLDivElement | null = null;

  protected onDisconnect(): void {
    this.closePopup();
    document.removeEventListener("pointerdown", this.onOutsideClick);
  }

  private onOutsideClick = (e: PointerEvent) => {
    const t = e.target as Node | null;
    if (!t || this.contains(t) || this.popupEl?.contains(t)) return;
    this.closePopup();
  };

  private closePopup(): void {
    this.isOpen = false;
    this.popupEl?.remove();
    this.popupEl = null;
    document.removeEventListener("pointerdown", this.onOutsideClick);
  }

  private openPopup(): void {
    if (this.hasAttribute("disabled")) return;
    this.isOpen = true;
    const cal = document.createElement("mana-calendar");
    const val = this.getAttribute("value");
    if (val) cal.setAttribute("value", val);
    if (this.hasAttribute("min")) cal.setAttribute("min", this.getAttribute("min")!);
    if (this.hasAttribute("max")) cal.setAttribute("max", this.getAttribute("max")!);
    cal.addEventListener("change", (ev) => {
      ev.stopPropagation();
      const detail = (ev as CustomEvent<{ value: string }>).detail;
      this.setAttribute("value", detail.value);
      this.closePopup();
      emitEvent(this, "change", detail);
    });
    this.popupEl = el("div", { class: "mana-datepicker-dialog mana-floating-layer", role: "dialog" }, [cal]);
    this.popupEl.style.position = "fixed";
    document.body.append(this.popupEl);
    void computeFloatingPosition(this, this.popupEl, { placement: "bottom-start", spacing: 6 }).then((pos) => {
      if (!this.popupEl) return;
      this.popupEl.style.left = `${pos.x}px`;
      this.popupEl.style.top = `${pos.y}px`;
    });
    document.addEventListener("pointerdown", this.onOutsideClick);
  }

  protected render(): void {
    const val = this.getAttribute("value") ?? "";
    const placeholder = this.getAttribute("placeholder") ?? "YYYY-MM-DD";
    const disabled = this.hasAttribute("disabled");

    this.setAttribute("data-mana-component", "date-picker");
    const input = el("input", {
      type: "text",
      class: "mana-text-input-native",
      value: val,
      placeholder,
      disabled,
      "aria-label": placeholder,
    });
    input.addEventListener("change", () => {
      this.setAttribute("value", input.value);
      emitEvent(this, "change", { value: input.value });
    });

    const btn = el("button", { type: "button", class: "mana-text-input-icon mana-text-input-accessory", "aria-label": "Open calendar", disabled }, [
      iconSvg([...ICON_PATHS.calendar], 16),
    ]);
    btn.addEventListener("click", () => {
      if (this.isOpen) this.closePopup();
      else this.openPopup();
    });

    const row = el("div", { class: "mana-input-field-wrapper mana-datepicker-input-row", "data-disabled": disabled ? "true" : undefined }, [
      input,
      btn,
    ]);
    this.replaceChildren(row);
  }
}
