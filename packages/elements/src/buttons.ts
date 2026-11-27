import { variantToSlug, type TextVariant } from "@mana/tokens";
import { el, emitEvent, ICON_PATHS, iconSvg, isActivateKey, ManaElement, setBoolAttr } from "./utils";

const BUTTON_TEXT_VARIANT: Record<string, TextVariant> = {
  xs: "body-xs/medium",
  sm: "body-sm/medium",
  md: "body-md/medium",
};

export class ManaButtonElement extends ManaElement {
  static observedAttributes = ["variant", "size", "disabled", "loading", "full-width", "rounded", "min-width", "text"];
  private wrapperEl: HTMLSpanElement | null = null;
  private childrenEl: HTMLSpanElement | null = null;
  private labelSpan: HTMLSpanElement | null = null;
  private spinnerWrap: HTMLSpanElement | null = null;

  protected onConnect(): void {
    this.addEventListener("keydown", this.onKeyDown);
    if (!this.wrapperEl) {
      const existing = Array.from(this.childNodes);
      this.childrenEl = el("span", { class: "mana-button-children" });
      for (const n of existing) this.childrenEl.append(n);
      this.wrapperEl = el("span", { class: "mana-button-children-wrapper" }, [this.childrenEl]);
      this.append(this.wrapperEl);
    }
  }

  protected onDisconnect(): void {
    this.removeEventListener("keydown", this.onKeyDown);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.hasAttribute("disabled") || this.hasAttribute("loading")) return;
    if (isActivateKey(e)) {
      e.preventDefault();
      this.click();
    }
  };

  protected render(): void {
    const variant = this.getAttribute("variant") ?? "primary";
    const size = this.getAttribute("size") ?? "md";
    const disabled = this.hasAttribute("disabled");
    const loading = this.hasAttribute("loading");
    const fullWidth = this.hasAttribute("full-width");
    const rounded = this.hasAttribute("rounded");
    const minWidth = this.getAttribute("min-width");
    const textAttr = this.getAttribute("text");

    if (textAttr != null && this.childrenEl) {
      if (!this.labelSpan) {
        this.labelSpan = el("span");
        this.childrenEl.replaceChildren(this.labelSpan);
      }
      const tv = BUTTON_TEXT_VARIANT[size] ?? "body-md/medium";
      this.labelSpan.className = `mana-text-${variantToSlug(tv)}`;
      this.labelSpan.setAttribute("data-text-variant", tv);
      this.labelSpan.textContent = textAttr;
    }

    const hasText =
      variant !== "icon-only" &&
      variant !== "input-accessory" &&
      Boolean(textAttr ?? this.childrenEl?.textContent?.trim());

    this.setAttribute("data-mana-component", "button");
    this.setAttribute("data-variant", variant);
    this.setAttribute("data-size", size);
    setBoolAttr(this, "data-has-text", hasText);
    setBoolAttr(this, "data-full-width", fullWidth);
    setBoolAttr(this, "data-rounded", rounded);
    this.setAttribute("role", "button");
    this.setAttribute("tabindex", disabled || loading ? "-1" : "0");
    setBoolAttr(this, "aria-disabled", disabled || loading);
    setBoolAttr(this, "aria-busy", loading);

    if (minWidth) this.style.setProperty("--__button-min-width", /^\d+$/.test(minWidth) ? `${minWidth}px` : minWidth);
    else this.style.removeProperty("--__button-min-width");

    if (this.wrapperEl) {
      if (loading && !this.spinnerWrap) {
        const inner = el("span", { class: "mana-spinner-inner" }, [
          el("span", { class: "mana-spinner-item" }),
          el("span", { class: "mana-spinner-item" }),
          el("span", { class: "mana-spinner-item" }),
        ]);
        const sp = el("span", { class: "mana-spinner", "data-type": "pulsingEllipsis", "aria-hidden": "true" }, [inner]);
        this.spinnerWrap = el("span", { class: "mana-button-spinner-wrapper" }, [sp]);
        this.wrapperEl.append(this.spinnerWrap);
      } else if (!loading && this.spinnerWrap) {
        this.spinnerWrap.remove();
        this.spinnerWrap = null;
      }
    }
  }
}

export class ManaButtonGroupElement extends ManaElement {
  static observedAttributes = ["direction", "full-width", "gap", "align", "justify", "wrap"];

  protected render(): void {
    const direction = this.getAttribute("direction") ?? "horizontal";
    const fullWidth = this.hasAttribute("full-width");
    this.setAttribute("data-mana-component", "button-group");
    this.classList.add("mana-stack", "mana-button-group");
    this.setAttribute("data-direction", direction);
    this.setAttribute("data-align", this.getAttribute("align") ?? "center");
    this.setAttribute("data-justify", this.getAttribute("justify") ?? "start");
    this.setAttribute("data-wrap", this.getAttribute("wrap") ?? (fullWidth ? "false" : "true"));
    setBoolAttr(this, "data-full-width", fullWidth);
    this.style.gap = `var(--space-${this.getAttribute("gap") ?? "8"})`;
  }
}

export class ManaTextButtonElement extends ManaElement {
  static observedAttributes = ["variant", "text-variant", "disabled", "text"];

  protected onConnect(): void {
    this.addEventListener("keydown", this.onKeyDown);
  }
  protected onDisconnect(): void {
    this.removeEventListener("keydown", this.onKeyDown);
  }
  private onKeyDown = (e: KeyboardEvent) => {
    if (this.hasAttribute("disabled")) return;
    if (isActivateKey(e)) {
      e.preventDefault();
      this.click();
    }
  };

  protected render(): void {
    const variant = this.getAttribute("variant") ?? "primary";
    const tv = (this.getAttribute("text-variant") ?? "body-md/medium") as TextVariant;
    const disabled = this.hasAttribute("disabled");
    const text = this.getAttribute("text");
    this.setAttribute("data-mana-component", "text-button");
    this.setAttribute("data-variant", variant);
    this.setAttribute("data-text-variant", tv);
    this.className = `mana-text-${variantToSlug(tv)}`;
    this.setAttribute("role", "button");
    this.setAttribute("tabindex", disabled ? "-1" : "0");
    setBoolAttr(this, "aria-disabled", disabled);
    if (text != null) this.textContent = text;
  }
}

export class ManaToggleButtonElement extends ManaElement {
  static observedAttributes = ["pressed", "size", "disabled", "text"];
  private wrapperEl: HTMLSpanElement | null = null;
  private childrenEl: HTMLSpanElement | null = null;

  protected onConnect(): void {
    this.addEventListener("click", this.handleToggle);
    this.addEventListener("keydown", this.onKeyDown);
    if (!this.wrapperEl) {
      const existing = Array.from(this.childNodes);
      this.childrenEl = el("span", { class: "mana-button-children" });
      for (const n of existing) this.childrenEl.append(n);
      this.wrapperEl = el("span", { class: "mana-button-children-wrapper" }, [this.childrenEl]);
      this.append(this.wrapperEl);
    }
  }
  protected onDisconnect(): void {
    this.removeEventListener("click", this.handleToggle);
    this.removeEventListener("keydown", this.onKeyDown);
  }

  private handleToggle = () => {
    if (this.hasAttribute("disabled")) return;
    if (this.hasAttribute("pressed")) this.removeAttribute("pressed");
    else this.setAttribute("pressed", "");
    emitEvent(this, "change", { pressed: this.hasAttribute("pressed") });
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.hasAttribute("disabled")) return;
    if (isActivateKey(e)) {
      e.preventDefault();
      this.handleToggle();
    }
  };

  protected render(): void {
    const pressed = this.hasAttribute("pressed");
    const size = this.getAttribute("size") ?? "md";
    const disabled = this.hasAttribute("disabled");
    const text = this.getAttribute("text");
    if (text != null && this.childrenEl) this.childrenEl.textContent = text;
    this.setAttribute("data-mana-component", "toggle-button");
    this.setAttribute("data-size", size);
    this.setAttribute("role", "button");
    this.setAttribute("aria-pressed", String(pressed));
    this.setAttribute("tabindex", disabled ? "-1" : "0");
    setBoolAttr(this, "aria-disabled", disabled);
  }
}

export class ManaToggleIconButtonElement extends ManaElement {
  static observedAttributes = ["pressed", "variant", "size", "disabled"];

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
    if (this.hasAttribute("pressed")) this.removeAttribute("pressed");
    else this.setAttribute("pressed", "");
    emitEvent(this, "change", { pressed: this.hasAttribute("pressed") });
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.hasAttribute("disabled")) return;
    if (isActivateKey(e)) {
      e.preventDefault();
      this.handleToggle();
    }
  };

  protected render(): void {
    const pressed = this.hasAttribute("pressed");
    const variant = this.getAttribute("variant") ?? "secondary";
    const size = this.getAttribute("size") ?? "md";
    const disabled = this.hasAttribute("disabled");
    this.setAttribute("data-mana-component", "toggle-icon-button");
    this.setAttribute("data-variant", variant);
    this.setAttribute("data-size", size);
    this.setAttribute("role", "button");
    this.setAttribute("aria-pressed", String(pressed));
    this.setAttribute("tabindex", disabled ? "-1" : "0");
    setBoolAttr(this, "aria-disabled", disabled);
  }
}

export class ManaIconButtonElement extends ManaElement {
  static observedAttributes = ["variant", "size", "disabled"];
  private wrapperEl: HTMLSpanElement | null = null;
  private childrenEl: HTMLSpanElement | null = null;

  protected onConnect(): void {
    this.addEventListener("keydown", this.onKeyDown);
    if (!this.wrapperEl) {
      const existing = Array.from(this.childNodes);
      this.childrenEl = el("span", { class: "mana-button-children" });
      for (const n of existing) this.childrenEl.append(n);
      this.wrapperEl = el("span", { class: "mana-button-children-wrapper" }, [this.childrenEl]);
      this.append(this.wrapperEl);
    }
  }
  protected onDisconnect(): void {
    this.removeEventListener("keydown", this.onKeyDown);
  }
  private onKeyDown = (e: KeyboardEvent) => {
    if (this.hasAttribute("disabled")) return;
    if (isActivateKey(e)) {
      e.preventDefault();
      this.click();
    }
  };

  protected render(): void {
    const variant = this.getAttribute("variant") ?? "icon-only";
    const size = this.getAttribute("size") ?? "sm";
    const disabled = this.hasAttribute("disabled");
    this.setAttribute("data-mana-component", "button");
    this.setAttribute("data-variant", variant);
    this.setAttribute("data-size", size);
    this.setAttribute("role", "button");
    this.setAttribute("tabindex", disabled ? "-1" : "0");
    setBoolAttr(this, "aria-disabled", disabled);
  }
}

export class ManaCloseButtonElement extends ManaElement {
  static observedAttributes = ["size", "disabled", "aria-label"];

  protected onConnect(): void {
    this.addEventListener("keydown", this.onKeyDown);
  }
  protected onDisconnect(): void {
    this.removeEventListener("keydown", this.onKeyDown);
  }
  private onKeyDown = (e: KeyboardEvent) => {
    if (this.hasAttribute("disabled")) return;
    if (isActivateKey(e)) {
      e.preventDefault();
      this.click();
    }
  };

  protected render(): void {
    const size = this.getAttribute("size") ?? "sm";
    const disabled = this.hasAttribute("disabled");
    this.setAttribute("data-mana-component", "button");
    this.setAttribute("data-variant", "icon-only");
    this.setAttribute("data-size", size);
    this.setAttribute("role", "button");
    this.setAttribute("tabindex", disabled ? "-1" : "0");
    if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Close");
    setBoolAttr(this, "aria-disabled", disabled);
    if (!this.querySelector(".mana-button-children-wrapper")) {
      const iconSize = size === "xs" ? 14 : size === "md" ? 20 : 16;
      this.replaceChildren(
        el("span", { class: "mana-button-children-wrapper" }, [
          el("span", { class: "mana-button-children" }, [iconSvg([...ICON_PATHS.x], iconSize)]),
        ]),
      );
    }
  }
}

export class ManaToolbarElement extends ManaElement {
  static observedAttributes = ["aria-label"];
  protected render(): void {
    this.setAttribute("data-mana-component", "toolbar");
    this.setAttribute("role", "toolbar");
  }
}

export class ManaToolbarGroupElement extends ManaElement {
  static observedAttributes = [];
  protected render(): void {
    this.setAttribute("data-mana-component", "toolbar-group");
    this.setAttribute("role", "group");
  }
}

export class ManaToolbarSeparatorElement extends ManaElement {
  static observedAttributes = [];
  protected render(): void {
    this.setAttribute("data-mana-component", "toolbar-separator");
    this.setAttribute("role", "separator");
    this.setAttribute("aria-orientation", "vertical");
  }
}
