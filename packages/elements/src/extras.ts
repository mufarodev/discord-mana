import { computeFloatingPosition, type Placement } from "@mana/core";
import { el, emitEvent, ICON_PATHS, iconSvg, isActivateKey, ManaElement, parseJsonAttr, setBoolAttr, svgEl } from "./utils";

export interface TableColumnDef {
  key: string;
  label: string;
  sortable?: boolean;
}

export interface MenuItemDef {
  type?: "item" | "checkbox" | "group" | "separator";
  id?: string;
  label?: string;
  subtext?: string;
  variant?: "default" | "danger";
  disabled?: boolean;
  checked?: boolean;
}

const SAFE_INTERNAL_RE = /^\/(?!\/|\\)/;

export class ManaSpinnerElement extends ManaElement {
  static observedAttributes = ["type", "static", "aria-label"];

  protected render(): void {
    const type = this.getAttribute("type") ?? "wanderingCubes";
    this.className = "mana-spinner";
    this.setAttribute("data-type", type);
    this.setAttribute("role", "status");
    if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Loading");
    setBoolAttr(this, "data-static", this.hasAttribute("static"), "");

    const inner = el("span", { class: "mana-spinner-inner", "aria-hidden": "true" });
    if (type === "spinningCircle" || type === "spinningCircleSimple") {
      const paths: SVGElement[] = [svgEl("circle", { class: "mana-spinner-path", cx: 50, cy: 50, r: 20 })];
      if (type === "spinningCircle") {
        paths.push(
          svgEl("circle", { class: "mana-spinner-path mana-spinner-path-2", cx: 50, cy: 50, r: 20 }),
          svgEl("circle", { class: "mana-spinner-path mana-spinner-path-3", cx: 50, cy: 50, r: 20 }),
        );
      }
      inner.append(svgEl("svg", { class: "mana-spinner-circular", viewBox: "25 25 50 50" }, paths));
    } else if (type === "pulsingEllipsis" || type === "lowMotion") {
      inner.append(
        el("span", { class: "mana-spinner-item" }),
        el("span", { class: "mana-spinner-item" }),
        el("span", { class: "mana-spinner-item" }),
      );
    } else {
      inner.append(el("span", { class: "mana-spinner-item" }), el("span", { class: "mana-spinner-item" }));
    }
    this.replaceChildren(inner);
  }
}

export class ManaDividerElement extends ManaElement {
  static observedAttributes = [];

  protected render(): void {
    this.className = "mana-divider";
    this.setAttribute("role", "separator");
  }
}

export class ManaCardElement extends ManaElement {
  static observedAttributes = ["type", "outline", "padding"];

  protected render(): void {
    const type = this.getAttribute("type") ?? "primary";
    const padding = this.getAttribute("padding");
    this.classList.add("mana-card");
    this.setAttribute("data-type", type);
    setBoolAttr(this, "data-outline", this.hasAttribute("outline"), "");
    if (padding) this.style.padding = `var(--space-${padding})`;
    else this.style.removeProperty("padding");
  }
}

export class ManaAnchorElement extends ManaElement {
  static observedAttributes = ["href", "target", "underline-on-hover"];
  private linkEl: HTMLAnchorElement | null = null;

  protected onConnect(): void {
    if (!this.linkEl) {
      const existing = Array.from(this.childNodes);
      this.linkEl = el("a", { class: "mana-anchor" });
      for (const n of existing) this.linkEl.append(n);
      this.append(this.linkEl);
    }
  }

  protected render(): void {
    if (!this.linkEl) return;
    const href = this.getAttribute("href") ?? "#";
    const target = this.getAttribute("target");
    const underlineAlways = this.getAttribute("underline-on-hover") === "false";
    const isExternal = !SAFE_INTERNAL_RE.test(href) && !href.startsWith("#");

    this.linkEl.href = href;
    this.linkEl.className = underlineAlways ? "mana-anchor mana-anchor-underline" : "mana-anchor";
    if (target) this.linkEl.target = target;
    else if (isExternal) this.linkEl.target = "_blank";
    else this.linkEl.removeAttribute("target");
    if (isExternal || this.linkEl.target === "_blank") {
      this.linkEl.rel = "noopener noreferrer";
    } else {
      this.linkEl.removeAttribute("rel");
    }
  }
}

export class ManaNumberBadgeElement extends ManaElement {
  static observedAttributes = ["count", "max", "shape", "color"];

  protected render(): void {
    const count = Number(this.getAttribute("count") ?? "0");
    const max = this.hasAttribute("max") ? Number(this.getAttribute("max")) : undefined;
    const shape = this.getAttribute("shape") ?? "round";
    const color = this.getAttribute("color") ?? "var(--background-feedback-notification)";
    const label = max != null && count > max ? `${max}+` : String(count);

    this.className = "mana-number-badge mana-text-body-xs-bold";
    this.setAttribute("data-shape", shape);
    this.style.backgroundColor = color;
    this.style.paddingInline = label.length > 1 ? "4px" : "0";
    this.textContent = label;
  }
}

export class ManaProgressCircleElement extends ManaElement {
  static observedAttributes = ["value", "max", "size", "stroke-width"];
  private overlayNodes: Node[] = [];
  private captured = false;

  protected onConnect(): void {
    if (!this.captured) {
      this.captured = true;
      this.overlayNodes = Array.from(this.childNodes);
    }
  }

  protected render(): void {
    const value = Number(this.getAttribute("value") ?? "0");
    const max = Number(this.getAttribute("max") ?? "100");
    const size = Number(this.getAttribute("size") ?? "32");
    const strokeWidth = Number(this.getAttribute("stroke-width") ?? "3");
    const pct = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
    const radius = (size - strokeWidth) / 2;
    const circ = 2 * Math.PI * radius;

    this.className = "mana-progress-circle";
    this.setAttribute("role", "progressbar");
    this.setAttribute("aria-valuenow", String(value));
    this.setAttribute("aria-valuemin", "0");
    this.setAttribute("aria-valuemax", String(max));
    this.style.width = `${size}px`;
    this.style.height = `${size}px`;

    const svg = svgEl("svg", { class: "mana-progress-circle-svg", width: size, height: size, viewBox: `0 0 ${size} ${size}` }, [
      svgEl("circle", {
        class: "mana-progress-circle-background",
        cx: size / 2,
        cy: size / 2,
        r: radius,
        "stroke-width": strokeWidth,
      }),
      svgEl("circle", {
        class: "mana-progress-circle-progress",
        cx: size / 2,
        cy: size / 2,
        r: radius,
        stroke: "currentColor",
        "stroke-width": strokeWidth,
        "stroke-dasharray": String(circ),
        "stroke-dashoffset": String(circ * (1 - pct)),
        "stroke-linecap": "round",
        transform: `rotate(-90 ${size / 2} ${size / 2})`,
      }),
    ]);

    const overlay = el("span", { class: "mana-progress-circle-overlay" });
    for (const n of this.overlayNodes) overlay.append(n);

    this.replaceChildren(svg, overlay);
  }
}

export class ManaScrollerElement extends ManaElement {
  static observedAttributes = ["orientation", "variant", "fade"];

  protected render(): void {
    this.classList.add("mana-scroller");
    this.setAttribute("data-orientation", this.getAttribute("orientation") ?? "vertical");
    this.setAttribute("data-variant", this.getAttribute("variant") ?? "thin");
    setBoolAttr(this, "data-fade", this.hasAttribute("fade"), "");
  }
}

export class ManaTableElement extends ManaElement {
  static observedAttributes = ["columns", "rows", "sticky-header"];
  private _columns: TableColumnDef[] | null = null;
  private _rows: Record<string, unknown>[] | null = null;
  private sortKey: string | null = null;
  private sortDir: "asc" | "desc" = "asc";

  get columns(): TableColumnDef[] {
    return this._columns ?? parseJsonAttr<TableColumnDef[]>(this, "columns", []);
  }
  set columns(v: TableColumnDef[]) {
    this._columns = v;
    if (this.mounted) this.render();
  }

  get rows(): Record<string, unknown>[] {
    return this._rows ?? parseJsonAttr<Record<string, unknown>[]>(this, "rows", []);
  }
  set rows(v: Record<string, unknown>[]) {
    this._rows = v;
    if (this.mounted) this.render();
  }

  protected render(): void {
    this.classList.add("mana-table-container");
    setBoolAttr(this, "data-sticky-header", this.hasAttribute("sticky-header"), "");

    const cols = this.columns;
    if (cols.length === 0) return;

    const sortedRows = [...this.rows];
    if (this.sortKey) {
      const k = this.sortKey;
      const mult = this.sortDir === "asc" ? 1 : -1;
      sortedRows.sort((a, b) => String(a[k] ?? "").localeCompare(String(b[k] ?? ""), undefined, { numeric: true }) * mult);
    }

    const headRow = el("tr", { class: "mana-table-row" });
    for (const col of cols) {
      const isSorted = this.sortKey === col.key;
      const th = el("th", { class: "mana-table-column", "data-sorted": isSorted ? this.sortDir : undefined });
      if (col.sortable) {
        const btn = el("button", { type: "button", class: "mana-table-sort-button" }, [
          el("span", { class: "mana-table-column-label" }, [col.label]),
          isSorted ? el("span", { class: "mana-table-sort-icon" }, [this.sortDir === "asc" ? "▲" : "▼"]) : null,
        ]);
        btn.addEventListener("click", () => {
          if (this.sortKey === col.key) this.sortDir = this.sortDir === "asc" ? "desc" : "asc";
          else {
            this.sortKey = col.key;
            this.sortDir = "asc";
          }
          this.render();
          emitEvent(this, "sort", { key: this.sortKey, direction: this.sortDir });
        });
        th.append(btn);
      } else {
        th.append(el("span", { class: "mana-table-column-label" }, [col.label]));
      }
      headRow.append(th);
    }

    const tbody = el("tbody", { class: "mana-table-body" });
    sortedRows.forEach((row, index) => {
      const tr = el("tr", { class: "mana-table-row", "data-interactive": "" });
      for (const col of cols) {
        tr.append(el("td", { class: "mana-table-cell mana-text-body-sm-normal" }, [String(row[col.key] ?? "")]));
      }
      tr.addEventListener("click", () => emitEvent(this, "row-select", { row, index }));
      tbody.append(tr);
    });

    this.replaceChildren(
      el("table", { class: "mana-table" }, [
        el("thead", { class: "mana-table-header" }, [headRow]),
        tbody,
      ]),
    );
  }
}

export class ManaMenuElement extends ManaElement {
  static observedAttributes = ["open", "items", "placement"];
  private _items: MenuItemDef[] | null = null;
  private menuEl: HTMLDivElement | null = null;
  private triggerEl: HTMLElement | null = null;

  get items(): MenuItemDef[] {
    return this._items ?? parseJsonAttr<MenuItemDef[]>(this, "items", []);
  }
  set items(v: MenuItemDef[]) {
    this._items = v;
    if (this.mounted) this.render();
  }

  protected onConnect(): void {
    this.triggerEl = this.querySelector<HTMLElement>('[slot="trigger"]') ?? (this.firstElementChild as HTMLElement | null);
    this.triggerEl?.addEventListener("click", this.onTriggerClick);
  }

  protected onDisconnect(): void {
    this.triggerEl?.removeEventListener("click", this.onTriggerClick);
    this.teardown();
  }

  private onTriggerClick = () => {
    if (this.hasAttribute("open")) this.removeAttribute("open");
    else this.setAttribute("open", "");
    emitEvent(this, "open-change", { open: this.hasAttribute("open") });
  };

  private onOutside = (e: PointerEvent) => {
    const t = e.target as Node | null;
    if (!t || this.contains(t) || this.menuEl?.contains(t)) return;
    this.removeAttribute("open");
    emitEvent(this, "open-change", { open: false });
  };

  private teardown(): void {
    document.removeEventListener("pointerdown", this.onOutside);
    this.menuEl?.remove();
    this.menuEl = null;
  }

  protected render(): void {
    if (!this.hasAttribute("open")) {
      this.teardown();
      return;
    }

    const placement = (this.getAttribute("placement") ?? "bottom-start") as Placement;
    const menu = el("div", {
      class: "mana-menu mana-floating-layer",
      role: "menu",
      "data-placement": placement.startsWith("top") ? "top" : "bottom",
    });
    menu.style.position = "fixed";

    const focusables: HTMLElement[] = [];
    for (const item of this.items) {
      if (item.type === "separator") {
        menu.append(el("div", { class: "mana-menu-separator", role: "separator" }));
        continue;
      }
      if (item.type === "group") {
        menu.append(el("div", { class: "mana-menu-group-label" }, [item.label ?? ""]));
        continue;
      }
      const isCheckbox = item.type === "checkbox";
      const row = el(
        "div",
        {
          class: "mana-menu-item",
          role: isCheckbox ? "menuitemcheckbox" : "menuitem",
          "aria-checked": isCheckbox ? String(Boolean(item.checked)) : undefined,
          "aria-disabled": item.disabled ? "true" : undefined,
          "data-variant": item.variant === "danger" ? "danger" : undefined,
          tabindex: item.disabled ? -1 : 0,
        },
        [
          el("span", { class: "mana-menu-item-label" }, [
            el("span", { class: "mana-menu-item-label-text mana-text-body-sm-medium" }, [item.label ?? ""]),
            item.subtext ? el("span", { class: "mana-menu-item-subtext mana-text-body-xs-normal" }, [item.subtext]) : null,
          ]),
          isCheckbox
            ? el("span", { class: "mana-menu-checkbox", "data-checked": item.checked ? "" : undefined, "aria-hidden": "true" }, [
                item.checked ? iconSvg([...ICON_PATHS.check], 14) : null,
              ])
            : null,
        ],
      );

      const activate = () => {
        if (item.disabled) return;
        if (isCheckbox) {
          item.checked = !item.checked;
          emitEvent(this, "change", { id: item.id, checked: item.checked, item });
          this.render();
        } else {
          emitEvent(this, "select", { id: item.id, item });
          this.removeAttribute("open");
          emitEvent(this, "open-change", { open: false });
        }
      };

      row.addEventListener("click", activate);
      row.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          this.removeAttribute("open");
          emitEvent(this, "open-change", { open: false });
          return;
        }
        if (isActivateKey(e)) {
          e.preventDefault();
          activate();
          return;
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End") {
          e.preventDefault();
          const idx = focusables.indexOf(row);
          if (!focusables.length) return;
          let nextIdx = idx;
          if (e.key === "Home") nextIdx = 0;
          else if (e.key === "End") nextIdx = focusables.length - 1;
          else nextIdx = (idx + (e.key === "ArrowDown" ? 1 : -1) + focusables.length) % focusables.length;
          focusables[nextIdx]?.focus();
        }
      });

      if (!item.disabled) focusables.push(row);
      menu.append(row);
    }

    this.teardown();
    this.menuEl = menu;
    document.body.append(menu);
    document.addEventListener("pointerdown", this.onOutside);

    const anchor = this.triggerEl ?? this;
    void computeFloatingPosition(anchor, menu, { placement, spacing: 6 }).then((pos) => {
      if (!this.menuEl) return;
      this.menuEl.style.left = `${pos.x}px`;
      this.menuEl.style.top = `${pos.y}px`;
    });

    requestAnimationFrame(() => focusables[0]?.focus());
  }
}
