import { el, emitEvent, ICON_PATHS, iconSvg, isActivateKey, ManaElement, parseJsonAttr, setBoolAttr, svgEl } from "./utils";

const SWITCH_CHECK_1 = "M7.89561 14.8538L6.30462 13.2629L14.3099 5.25755L15.9009 6.84854L7.89561 14.8538Z";
const SWITCH_CHECK_2 = "M4.08643 11.0903L5.67742 9.49929L9.4485 13.2704L7.85751 14.8614L4.08643 11.0903Z";
const SWITCH_X_1 = "M5.13231 6.72963L6.7233 5.13864L14.855 13.2704L13.264 14.8614L5.13231 6.72963Z";
const SWITCH_X_2 = "M13.2704 5.13864L14.8614 6.72963L6.72963 14.8614L5.13864 13.2704L13.2704 5.13864Z";

export interface CheckboxOptionItem {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioOptionItem {
  value: string;
  name: string;
  description?: string;
  disabled?: boolean;
}

export class ManaCheckboxElement extends ManaElement {
  static observedAttributes = ["checked", "indeterminate", "disabled", "label", "description", "value"];
  private anim: "in" | "out" | null = null;
  private boxEl: HTMLSpanElement | null = null;
  private labelWrap: HTMLSpanElement | null = null;

  get checked(): boolean {
    return this.hasAttribute("checked");
  }
  set checked(v: boolean) {
    if (v) this.setAttribute("checked", "");
    else this.removeAttribute("checked");
  }

  protected onConnect(): void {
    this.addEventListener("click", this.handleToggle);
    this.addEventListener("keydown", this.onKeyDown);
  }
  protected onDisconnect(): void {
    this.removeEventListener("click", this.handleToggle);
    this.removeEventListener("keydown", this.onKeyDown);
  }

  private handleToggle = () => {
    if (this.hasAttribute("disabled")) return;
    const next = !this.hasAttribute("checked");
    this.removeAttribute("indeterminate");
    this.anim = next ? "in" : "out";
    this.checked = next;
    emitEvent(this, "change", { checked: next, value: this.getAttribute("value") ?? "" });
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.hasAttribute("disabled")) return;
    if (isActivateKey(e)) {
      e.preventDefault();
      this.handleToggle();
    }
  };

  protected render(): void {
    const checked = this.hasAttribute("checked");
    const indeterminate = this.hasAttribute("indeterminate");
    const disabled = this.hasAttribute("disabled");
    const label = this.getAttribute("label");
    const description = this.getAttribute("description");

    this.setAttribute("data-mana-component", "checkbox");
    this.setAttribute("role", "checkbox");
    this.setAttribute("aria-checked", indeterminate ? "mixed" : String(checked));
    this.setAttribute("tabindex", disabled ? "-1" : "0");
    setBoolAttr(this, "data-selected", checked || indeterminate);
    setBoolAttr(this, "data-disabled", disabled);
    setBoolAttr(this, "aria-disabled", disabled);
    if (this.anim) this.setAttribute("data-anim", this.anim);
    else this.removeAttribute("data-anim");

    if (!this.boxEl) {
      const dotSvg = svgEl("svg", { class: "mana-checkbox-dot-svg", viewBox: "0 0 20 20", "aria-hidden": "true" }, [
        svgEl("circle", { class: "mana-checkbox-dot", cx: "10", cy: "10", r: "3", fill: "currentColor" }),
      ]);
      const strokeSvg = svgEl("svg", { class: "mana-checkbox-stroke", viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true" }, [
        svgEl("path", { d: ICON_PATHS.check[0], fill: "currentColor" }),
      ]);
      this.boxEl = el("span", { class: "mana-checkbox-box" }, [dotSvg, strokeSvg]);
      this.prepend(this.boxEl);
    }

    const strokePath = this.boxEl.querySelector(".mana-checkbox-stroke path");
    if (strokePath) {
      strokePath.setAttribute("d", indeterminate ? ICON_PATHS.minus[0] : ICON_PATHS.check[0]);
    }

    if (label || description) {
      if (!this.labelWrap) {
        this.labelWrap = el("span", { class: "mana-stack", "data-direction": "vertical" });
        this.labelWrap.style.gap = "var(--space-4)";
        this.append(this.labelWrap);
      }
      const labelNodes: HTMLElement[] = [];
      if (label) labelNodes.push(el("span", { class: "mana-text-body-md-medium mana-text-default-color" }, [label]));
      if (description) labelNodes.push(el("span", { class: "mana-text-body-sm-normal", style: "color:var(--text-subtle)" }, [description]));
      this.labelWrap.replaceChildren(...labelNodes);
    } else if (this.labelWrap) {
      this.labelWrap.remove();
      this.labelWrap = null;
    }
  }
}

export class ManaCheckboxGroupElement extends ManaElement {
  static observedAttributes = ["options", "values", "disabled"];
  private _options: CheckboxOptionItem[] | null = null;
  private _values: string[] | null = null;

  get options(): CheckboxOptionItem[] {
    return this._options ?? parseJsonAttr<CheckboxOptionItem[]>(this, "options", []);
  }
  set options(v: CheckboxOptionItem[]) {
    this._options = v;
    if (this.mounted) this.render();
  }

  get values(): string[] {
    return this._values ?? parseJsonAttr<string[]>(this, "values", []);
  }
  set values(v: string[]) {
    this._values = v;
    if (this.mounted) this.render();
  }

  protected render(): void {
    this.setAttribute("data-mana-component", "checkbox-group");
    this.setAttribute("role", "group");
    const disabled = this.hasAttribute("disabled");
    const opts = this.options;
    if (opts.length === 0) return;

    const selected = new Set(this.values);
    this.replaceChildren();
    for (const opt of opts) {
      const cb = document.createElement("mana-checkbox") as ManaCheckboxElement;
      cb.setAttribute("value", opt.value);
      cb.setAttribute("label", opt.label);
      if (opt.description) cb.setAttribute("description", opt.description);
      if (selected.has(opt.value)) cb.setAttribute("checked", "");
      if (disabled || opt.disabled) cb.setAttribute("disabled", "");
      cb.addEventListener("change", (ev) => {
        ev.stopPropagation();
        const next = new Set(this.values);
        if (cb.checked) next.add(opt.value);
        else next.delete(opt.value);
        this._values = Array.from(next);
        emitEvent(this, "change", { values: this._values });
      });
      this.append(cb);
    }
  }
}

export class ManaRadioGroupElement extends ManaElement {
  static observedAttributes = ["options", "value", "disabled", "aria-label"];
  private _options: RadioOptionItem[] | null = null;

  get options(): RadioOptionItem[] {
    return this._options ?? parseJsonAttr<RadioOptionItem[]>(this, "options", []);
  }
  set options(v: RadioOptionItem[]) {
    this._options = v;
    if (this.mounted) this.render();
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }
  set value(v: string) {
    this.setAttribute("value", v);
  }

  protected render(): void {
    this.setAttribute("data-mana-component", "BaseRadioGroup");
    this.setAttribute("role", "radiogroup");
    const disabled = this.hasAttribute("disabled");
    const current = this.value;
    const opts = this.options;
    this.replaceChildren();

    opts.forEach((opt, idx) => {
      const isSelected = opt.value === current;
      const isDisabled = disabled || Boolean(opt.disabled);
      const indicator = el("span", {
        class: "mana-radio-indicator",
        "data-checked": isSelected ? "true" : undefined,
        "aria-hidden": "true",
      });
      const copy = el("span", { class: "mana-stack", "data-direction": "vertical" }, [
        el("span", { class: "mana-text-body-md-medium mana-text-default-color" }, [opt.name]),
        opt.description
          ? el("span", { class: "mana-text-body-sm-normal", style: "color:var(--text-subtle)" }, [opt.description])
          : null,
      ]);
      copy.style.gap = "var(--space-4)";

      const row = el(
        "div",
        {
          class: "mana-radio-item",
          role: "radio",
          "aria-checked": String(isSelected),
          "aria-disabled": isDisabled ? "true" : undefined,
          "data-selected": isSelected ? "true" : undefined,
          "data-disabled": isDisabled ? "true" : undefined,
          tabindex: isDisabled ? -1 : isSelected || (!current && idx === 0) ? 0 : -1,
        },
        [indicator, copy],
      );

      const select = () => {
        if (isDisabled) return;
        this.setAttribute("value", opt.value);
        emitEvent(this, "change", { value: opt.value });
      };

      row.addEventListener("click", select);
      row.addEventListener("keydown", (e) => {
        if (isActivateKey(e)) {
          e.preventDefault();
          select();
          return;
        }
        if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault();
          const enabled = opts.filter((o) => !(disabled || o.disabled));
          if (!enabled.length) return;
          const curIdx = enabled.findIndex((o) => o.value === opt.value);
          const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
          const target = enabled[(curIdx + dir + enabled.length) % enabled.length];
          this.setAttribute("value", target.value);
          emitEvent(this, "change", { value: target.value });
          const nextRow = this.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]');
          nextRow?.focus();
        }
      });

      this.append(row);
    });
  }
}

export class ManaSwitchElement extends ManaElement {
  static observedAttributes = ["checked", "disabled", "has-icon"];
  private pressed = false;

  get checked(): boolean {
    return this.hasAttribute("checked");
  }
  set checked(v: boolean) {
    if (v) this.setAttribute("checked", "");
    else this.removeAttribute("checked");
  }

  protected onConnect(): void {
    this.addEventListener("click", this.handleClick);
    this.addEventListener("keydown", this.onKeyDown);
    this.addEventListener("pointerdown", this.onPointerDown);
    this.addEventListener("pointerup", this.onPointerUp);
    this.addEventListener("pointerleave", this.onPointerUp);
  }

  protected onDisconnect(): void {
    this.removeEventListener("click", this.handleClick);
    this.removeEventListener("keydown", this.onKeyDown);
    this.removeEventListener("pointerdown", this.onPointerDown);
    this.removeEventListener("pointerup", this.onPointerUp);
    this.removeEventListener("pointerleave", this.onPointerUp);
  }

  private onPointerDown = () => {
    if (this.hasAttribute("disabled")) return;
    this.pressed = true;
    this.syncThumb();
  };

  private onPointerUp = () => {
    if (!this.pressed) return;
    this.pressed = false;
    this.syncThumb();
  };

  private handleClick = () => {
    if (this.hasAttribute("disabled")) return;
    this.checked = !this.checked;
    emitEvent(this, "change", { checked: this.checked });
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.hasAttribute("disabled")) return;
    if (isActivateKey(e)) {
      e.preventDefault();
      this.handleClick();
    }
  };

  private syncThumb(): void {
    const rect = this.querySelector<SVGRectElement>(".mana-switch-thumb-rect");
    if (!rect) return;
    rect.setAttribute("x", this.pressed ? "2" : "4");
    rect.setAttribute("y", this.pressed ? "6" : "4");
    rect.setAttribute("width", this.pressed ? "20" : "16");
    rect.setAttribute("height", this.pressed ? "12" : "16");
    rect.setAttribute("rx", this.pressed ? "6" : "8");
  }

  protected render(): void {
    const checked = this.checked;
    const disabled = this.hasAttribute("disabled");
    const hasIcon = this.hasAttribute("has-icon");

    this.setAttribute("data-mana-component", "switch");
    this.setAttribute("role", "switch");
    this.setAttribute("tabindex", disabled ? "-1" : "0");
    this.setAttribute("aria-checked", String(checked));
    setBoolAttr(this, "data-checked", checked);
    setBoolAttr(this, "data-disabled", disabled);
    setBoolAttr(this, "aria-disabled", disabled);

    const children: SVGElement[] = [
      svgEl("rect", {
        class: "mana-switch-thumb-rect",
        x: this.pressed ? 2 : 4,
        y: this.pressed ? 6 : 4,
        width: this.pressed ? 20 : 16,
        height: this.pressed ? 12 : 16,
        rx: this.pressed ? 6 : 8,
      }),
    ];
    if (hasIcon) {
      children.push(
        svgEl("svg", { viewBox: "0 0 24 24", fill: "none" }, [
          svgEl("g", { transform: "translate(4 4)" }, [
            svgEl("path", { class: "mana-switch-thumb-icon", d: checked ? SWITCH_CHECK_1 : SWITCH_X_1 }),
            svgEl("path", { class: "mana-switch-thumb-icon", d: checked ? SWITCH_CHECK_2 : SWITCH_X_2 }),
          ]),
        ]),
      );
    }
    this.replaceChildren(
      svgEl(
        "svg",
        { class: "mana-switch-thumb-svg", viewBox: "0 0 24 24", preserveAspectRatio: "xMidYMin meet", "aria-hidden": "true" },
        children,
      ),
    );
  }
}

export class ManaTextInputElement extends ManaElement {
  static observedAttributes = [
    "value",
    "placeholder",
    "type",
    "size",
    "disabled",
    "read-only",
    "required",
    "max-length",
    "clearable",
    "error",
    "show-character-count",
    "aria-label",
  ];

  private inputEl: HTMLInputElement | null = null;
  private wrapperEl: HTMLDivElement | null = null;
  private clearBtn: HTMLButtonElement | null = null;
  private countEl: HTMLSpanElement | null = null;

  get value(): string {
    return this.inputEl ? this.inputEl.value : (this.getAttribute("value") ?? "");
  }
  set value(v: string) {
    this.setAttribute("value", v);
    if (this.inputEl && this.inputEl.value !== v) this.inputEl.value = v;
    this.syncAux();
  }

  protected onConnect(): void {
    if (!this.wrapperEl) {
      this.inputEl = el("input", { class: "mana-text-input-native" });
      this.inputEl.addEventListener("input", () => {
        const val = this.inputEl!.value;
        this.syncAux();
        emitEvent(this, "input", { value: val });
      });
      this.inputEl.addEventListener("change", () => {
        emitEvent(this, "change", { value: this.inputEl!.value });
      });

      this.clearBtn = el("button", { type: "button", class: "mana-text-input-icon mana-text-input-clear", "aria-label": "Clear" }, [
        iconSvg([...ICON_PATHS.x], 14),
      ]);
      this.clearBtn.addEventListener("click", () => {
        if (!this.inputEl) return;
        this.inputEl.value = "";
        this.setAttribute("value", "");
        this.syncAux();
        emitEvent(this, "input", { value: "" });
        emitEvent(this, "clear", { value: "" });
        this.inputEl.focus();
      });

      this.wrapperEl = el("div", { class: "mana-input-field-wrapper", "data-mana-component": "text-input" }, [
        this.inputEl,
        this.clearBtn,
      ]);
      this.countEl = el("span", { class: "mana-char-count mana-text-body-xs-normal" });
      this.append(this.wrapperEl, this.countEl);
    }
  }

  private syncAux(): void {
    const val = this.inputEl?.value ?? "";
    const clearable = this.hasAttribute("clearable") && !this.hasAttribute("disabled") && !this.hasAttribute("read-only");
    if (this.clearBtn) this.clearBtn.hidden = !(clearable && val.length > 0);
    if (this.wrapperEl) setBoolAttr(this.wrapperEl, "data-has-trailing", clearable && val.length > 0);

    const maxLen = this.getAttribute("max-length");
    const showCount = this.hasAttribute("show-character-count") && maxLen != null;
    if (this.countEl) {
      this.countEl.hidden = !showCount;
      if (showCount) {
        const max = Number(maxLen);
        this.countEl.textContent = `${val.length} / ${max}`;
        setBoolAttr(this.countEl, "data-over-limit", val.length > max);
      }
    }
  }

  protected render(): void {
    if (!this.inputEl || !this.wrapperEl) return;
    const size = this.getAttribute("size") ?? "md";
    const disabled = this.hasAttribute("disabled");
    const readOnly = this.hasAttribute("read-only");
    const error = this.hasAttribute("error");

    this.wrapperEl.setAttribute("data-size", size);
    setBoolAttr(this.wrapperEl, "data-disabled", disabled);
    setBoolAttr(this.wrapperEl, "data-read-only", readOnly);
    setBoolAttr(this.wrapperEl, "data-error", error);

    this.inputEl.type = this.getAttribute("type") ?? "text";
    this.inputEl.placeholder = this.getAttribute("placeholder") ?? "";
    this.inputEl.disabled = disabled;
    this.inputEl.readOnly = readOnly;
    this.inputEl.required = this.hasAttribute("required");
    const maxLen = this.getAttribute("max-length");
    if (maxLen != null) this.inputEl.maxLength = Number(maxLen);
    else this.inputEl.removeAttribute("maxlength");
    const ariaLabel = this.getAttribute("aria-label");
    if (ariaLabel) this.inputEl.setAttribute("aria-label", ariaLabel);

    const attrVal = this.getAttribute("value");
    if (attrVal != null && this.inputEl.value !== attrVal) {
      this.inputEl.value = attrVal;
    }
    this.syncAux();
  }
}

export class ManaTextAreaElement extends ManaElement {
  static observedAttributes = [
    "value",
    "placeholder",
    "rows",
    "disabled",
    "read-only",
    "required",
    "max-length",
    "error",
    "show-character-count",
    "aria-label",
  ];

  private areaEl: HTMLTextAreaElement | null = null;
  private wrapperEl: HTMLDivElement | null = null;
  private countEl: HTMLSpanElement | null = null;

  get value(): string {
    return this.areaEl ? this.areaEl.value : (this.getAttribute("value") ?? "");
  }
  set value(v: string) {
    this.setAttribute("value", v);
    if (this.areaEl && this.areaEl.value !== v) this.areaEl.value = v;
    this.syncCount();
  }

  protected onConnect(): void {
    if (!this.wrapperEl) {
      this.areaEl = el("textarea", { class: "mana-text-area-native" });
      this.areaEl.addEventListener("input", () => {
        this.syncCount();
        emitEvent(this, "input", { value: this.areaEl!.value });
      });
      this.areaEl.addEventListener("change", () => {
        emitEvent(this, "change", { value: this.areaEl!.value });
      });
      this.wrapperEl = el("div", { class: "mana-input-field-wrapper", "data-mana-component": "text-area" }, [this.areaEl]);
      this.countEl = el("span", { class: "mana-char-count mana-text-body-xs-normal" });
      this.append(this.wrapperEl, this.countEl);
    }
  }

  private syncCount(): void {
    const val = this.areaEl?.value ?? "";
    const maxLen = this.getAttribute("max-length");
    const showCount = this.hasAttribute("show-character-count") && maxLen != null;
    if (this.countEl) {
      this.countEl.hidden = !showCount;
      if (showCount) {
        const max = Number(maxLen);
        this.countEl.textContent = `${val.length} / ${max}`;
        setBoolAttr(this.countEl, "data-over-limit", val.length > max);
      }
    }
  }

  protected render(): void {
    if (!this.areaEl || !this.wrapperEl) return;
    const disabled = this.hasAttribute("disabled");
    const readOnly = this.hasAttribute("read-only");
    const error = this.hasAttribute("error");

    setBoolAttr(this.wrapperEl, "data-disabled", disabled);
    setBoolAttr(this.wrapperEl, "data-read-only", readOnly);
    setBoolAttr(this.wrapperEl, "data-error", error);

    this.areaEl.rows = Number(this.getAttribute("rows") ?? "3");
    this.areaEl.placeholder = this.getAttribute("placeholder") ?? "";
    this.areaEl.disabled = disabled;
    this.areaEl.readOnly = readOnly;
    this.areaEl.required = this.hasAttribute("required");
    const maxLen = this.getAttribute("max-length");
    if (maxLen != null) this.areaEl.maxLength = Number(maxLen);
    const ariaLabel = this.getAttribute("aria-label");
    if (ariaLabel) this.areaEl.setAttribute("aria-label", ariaLabel);

    const attrVal = this.getAttribute("value");
    if (attrVal != null && this.areaEl.value !== attrVal) this.areaEl.value = attrVal;
    this.syncCount();
  }
}

export class ManaSearchBarElement extends ManaElement {
  static observedAttributes = ["value", "placeholder", "size", "disabled", "aria-label"];
  private inputEl: HTMLInputElement | null = null;
  private wrapperEl: HTMLDivElement | null = null;
  private clearBtn: HTMLButtonElement | null = null;

  get value(): string {
    return this.inputEl ? this.inputEl.value : (this.getAttribute("value") ?? "");
  }
  set value(v: string) {
    this.setAttribute("value", v);
    if (this.inputEl && this.inputEl.value !== v) this.inputEl.value = v;
    this.syncClear();
  }

  protected onConnect(): void {
    if (!this.wrapperEl) {
      const iconWrap = el("span", { class: "mana-text-input-icon", "aria-hidden": "true" }, [
        iconSvg([...ICON_PATHS.search], 16),
      ]);
      this.inputEl = el("input", { type: "search", class: "mana-text-input-native" });
      this.inputEl.addEventListener("input", () => {
        this.syncClear();
        emitEvent(this, "input", { value: this.inputEl!.value });
      });
      this.inputEl.addEventListener("change", () => {
        emitEvent(this, "change", { value: this.inputEl!.value });
      });
      this.clearBtn = el("button", { type: "button", class: "mana-text-input-icon mana-text-input-clear", "aria-label": "Clear search" }, [
        iconSvg([...ICON_PATHS.x], 14),
      ]);
      this.clearBtn.addEventListener("click", () => {
        if (!this.inputEl) return;
        this.inputEl.value = "";
        this.setAttribute("value", "");
        this.syncClear();
        emitEvent(this, "input", { value: "" });
        emitEvent(this, "clear", { value: "" });
        this.inputEl.focus();
      });
      this.wrapperEl = el(
        "div",
        { class: "mana-input-field-wrapper", "data-mana-component": "text-input", "data-has-leading": "true" },
        [iconWrap, this.inputEl, this.clearBtn],
      );
      this.append(this.wrapperEl);
    }
  }

  private syncClear(): void {
    const hasVal = (this.inputEl?.value.length ?? 0) > 0 && !this.hasAttribute("disabled");
    if (this.clearBtn) this.clearBtn.hidden = !hasVal;
    if (this.wrapperEl) setBoolAttr(this.wrapperEl, "data-has-trailing", hasVal);
  }

  protected render(): void {
    if (!this.inputEl || !this.wrapperEl) return;
    const disabled = this.hasAttribute("disabled");
    this.wrapperEl.setAttribute("data-size", this.getAttribute("size") ?? "sm");
    setBoolAttr(this.wrapperEl, "data-disabled", disabled);
    this.inputEl.disabled = disabled;
    this.inputEl.placeholder = this.getAttribute("placeholder") ?? "Search";
    this.inputEl.setAttribute("aria-label", this.getAttribute("aria-label") ?? this.inputEl.placeholder);
    const val = this.getAttribute("value");
    if (val != null && this.inputEl.value !== val) this.inputEl.value = val;
    this.syncClear();
  }
}

export class ManaNumberInputElement extends ManaElement {
  static observedAttributes = ["value", "min", "max", "step", "disabled", "size", "aria-label"];
  private inputEl: HTMLInputElement | null = null;
  private wrapperEl: HTMLDivElement | null = null;

  get value(): number {
    return Number(this.inputEl?.value ?? this.getAttribute("value") ?? "0");
  }
  set value(v: number) {
    this.setAttribute("value", String(v));
  }

  protected onConnect(): void {
    if (!this.wrapperEl) {
      const decBtn = el("button", { type: "button", class: "mana-text-input-icon mana-text-input-accessory", "aria-label": "Decrement" }, [
        iconSvg([...ICON_PATHS.minus], 14),
      ]);
      const incBtn = el("button", { type: "button", class: "mana-text-input-icon mana-text-input-accessory", "aria-label": "Increment" }, [
        iconSvg([...ICON_PATHS.plus], 14),
      ]);
      this.inputEl = el("input", { type: "number", class: "mana-text-input-native" });

      const stepBy = (delta: number) => {
        if (this.hasAttribute("disabled") || !this.inputEl) return;
        const step = Number(this.getAttribute("step") ?? "1");
        const min = this.hasAttribute("min") ? Number(this.getAttribute("min")) : -Infinity;
        const max = this.hasAttribute("max") ? Number(this.getAttribute("max")) : Infinity;
        const next = Math.min(max, Math.max(min, (Number(this.inputEl.value) || 0) + delta * step));
        this.inputEl.value = String(next);
        this.setAttribute("value", String(next));
        emitEvent(this, "input", { value: next });
        emitEvent(this, "change", { value: next });
      };

      decBtn.addEventListener("click", () => stepBy(-1));
      incBtn.addEventListener("click", () => stepBy(1));
      this.inputEl.addEventListener("input", () => emitEvent(this, "input", { value: Number(this.inputEl!.value) }));
      this.inputEl.addEventListener("change", () => emitEvent(this, "change", { value: Number(this.inputEl!.value) }));

      this.wrapperEl = el(
        "div",
        { class: "mana-input-field-wrapper", "data-mana-component": "text-input", "data-has-leading": "true", "data-has-trailing": "true" },
        [decBtn, this.inputEl, incBtn],
      );
      this.append(this.wrapperEl);
    }
  }

  protected render(): void {
    if (!this.inputEl || !this.wrapperEl) return;
    const disabled = this.hasAttribute("disabled");
    this.wrapperEl.setAttribute("data-size", this.getAttribute("size") ?? "md");
    setBoolAttr(this.wrapperEl, "data-disabled", disabled);
    this.inputEl.disabled = disabled;
    if (this.hasAttribute("min")) this.inputEl.min = this.getAttribute("min")!;
    if (this.hasAttribute("max")) this.inputEl.max = this.getAttribute("max")!;
    if (this.hasAttribute("step")) this.inputEl.step = this.getAttribute("step")!;
    const val = this.getAttribute("value") ?? "0";
    if (this.inputEl.value !== val) this.inputEl.value = val;
    const ariaLabel = this.getAttribute("aria-label");
    if (ariaLabel) this.inputEl.setAttribute("aria-label", ariaLabel);
  }
}

export class ManaSliderElement extends ManaElement {
  static observedAttributes = ["value", "min", "max", "step", "disabled", "marks", "show-bubble", "aria-label"];
  private dragging = false;
  private rootEl: HTMLDivElement | null = null;
  private fillEl: HTMLDivElement | null = null;
  private grabberEl: HTMLDivElement | null = null;
  private bubbleEl: HTMLDivElement | null = null;
  private marksEl: HTMLDivElement | null = null;
  private _marks: number[] | null = null;

  get marks(): number[] {
    return this._marks ?? parseJsonAttr<number[]>(this, "marks", []);
  }
  set marks(v: number[]) {
    this._marks = v;
    if (this.mounted) this.render();
  }

  get value(): number {
    return Number(this.getAttribute("value") ?? this.getAttribute("min") ?? "0");
  }
  set value(v: number) {
    this.setAttribute("value", String(v));
  }

  private clampStep(raw: number): number {
    const min = Number(this.getAttribute("min") ?? "0");
    const max = Number(this.getAttribute("max") ?? "100");
    const step = Number(this.getAttribute("step") ?? "1");
    const stepped = Math.round((raw - min) / step) * step + min;
    return Math.min(max, Math.max(min, Number(stepped.toFixed(6))));
  }

  private updateFromClientX(clientX: number, commit = false): void {
    if (!this.rootEl) return;
    const rect = this.rootEl.getBoundingClientRect();
    const min = Number(this.getAttribute("min") ?? "0");
    const max = Number(this.getAttribute("max") ?? "100");
    const ratio = rect.width > 0 ? Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) : 0;
    const next = this.clampStep(min + ratio * (max - min));
    this.setAttribute("value", String(next));
    emitEvent(this, "input", { value: next });
    if (commit) emitEvent(this, "change", { value: next });
  }

  protected onConnect(): void {
    if (!this.rootEl) {
      this.fillEl = el("div", { class: "mana-slider-bar-fill" });
      const bar = el("div", { class: "mana-slider-bar" }, [this.fillEl]);
      this.bubbleEl = el("div", { class: "mana-slider-bubble" });
      this.grabberEl = el("div", { class: "mana-slider-grabber", role: "slider", tabindex: 0 }, [this.bubbleEl]);
      const track = el("div", { class: "mana-slider-track" }, [this.grabberEl]);
      this.marksEl = el("div", { class: "mana-slider-track-marks" });
      this.rootEl = el("div", { class: "mana-slider" }, [this.marksEl, bar, track]);

      this.rootEl.addEventListener("pointerdown", (e) => {
        if (this.hasAttribute("disabled")) return;
        this.dragging = true;
        this.rootEl!.setAttribute("data-dragging", "true");
        this.updateFromClientX(e.clientX);
        const onMove = (me: PointerEvent) => this.updateFromClientX(me.clientX);
        const onUp = (ue: PointerEvent) => {
          this.dragging = false;
          this.rootEl?.removeAttribute("data-dragging");
          this.updateFromClientX(ue.clientX, true);
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });

      this.grabberEl.addEventListener("keydown", (e) => {
        if (this.hasAttribute("disabled")) return;
        const min = Number(this.getAttribute("min") ?? "0");
        const max = Number(this.getAttribute("max") ?? "100");
        const step = Number(this.getAttribute("step") ?? "1");
        let next: number | null = null;
        if (e.key === "ArrowRight" || e.key === "ArrowUp") next = this.clampStep(this.value + step);
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = this.clampStep(this.value - step);
        else if (e.key === "PageUp") next = this.clampStep(this.value + step * 10);
        else if (e.key === "PageDown") next = this.clampStep(this.value - step * 10);
        else if (e.key === "Home") next = min;
        else if (e.key === "End") next = max;
        if (next != null) {
          e.preventDefault();
          this.setAttribute("value", String(next));
          emitEvent(this, "input", { value: next });
          emitEvent(this, "change", { value: next });
        }
      });

      this.append(this.rootEl);
    }
  }

  protected render(): void {
    if (!this.rootEl || !this.fillEl || !this.grabberEl || !this.bubbleEl || !this.marksEl) return;
    const min = Number(this.getAttribute("min") ?? "0");
    const max = Number(this.getAttribute("max") ?? "100");
    const val = this.clampStep(this.value);
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    const disabled = this.hasAttribute("disabled");
    const marks = this.marks;

    setBoolAttr(this.rootEl, "data-disabled", disabled);
    setBoolAttr(this.rootEl, "data-has-marks", marks.length > 0);
    this.fillEl.style.width = `${pct}%`;
    this.grabberEl.style.insetInlineStart = `${pct}%`;
    this.grabberEl.tabIndex = disabled ? -1 : 0;
    this.grabberEl.setAttribute("aria-valuemin", String(min));
    this.grabberEl.setAttribute("aria-valuemax", String(max));
    this.grabberEl.setAttribute("aria-valuenow", String(val));
    if (this.hasAttribute("aria-label")) this.grabberEl.setAttribute("aria-label", this.getAttribute("aria-label")!);
    setBoolAttr(this.grabberEl, "aria-disabled", disabled);

    const showBubble = this.hasAttribute("show-bubble") || this.dragging;
    this.bubbleEl.hidden = !showBubble;
    this.bubbleEl.textContent = String(val);

    this.marksEl.replaceChildren();
    for (const m of marks) {
      const mpct = max > min ? ((m - min) / (max - min)) * 100 : 0;
      const mark = el("div", { class: "mana-slider-mark" }, [
        el("span", { class: "mana-slider-mark-value" }, [String(m)]),
        el("span", { class: "mana-slider-mark-dash" }),
      ]);
      mark.style.insetInlineStart = `${mpct}%`;
      this.marksEl.append(mark);
    }
  }
}
