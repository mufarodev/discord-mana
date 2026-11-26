import { resolveColorCss, variantToSlug, type TextVariant } from "@mana/tokens";
import { kebabCase } from "@mana/core";

const BADGE_PRESETS: Record<string, string> = {
  new: "New",
  beta: "Beta",
  early_access: "Early Access",
  free_trial: "Free Trial",
};

export class ManaTextElement extends HTMLElement {
  static observedAttributes = [
    "variant",
    "selectable",
    "line-clamp",
    "color",
    "tabular-numbers",
    "scale-font-to-user-setting",
  ];

  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    this.render();
  }

  private render() {
    const variant = (this.getAttribute("variant") ?? "body-md/normal") as TextVariant;
    const color = this.getAttribute("color");
    const lineClamp = this.getAttribute("line-clamp");
    this.setAttribute("data-text-variant", variant);
    this.className = [
      `mana-text-${variantToSlug(variant)}`,
      !color ? "mana-text-default-color" : "",
      this.hasAttribute("selectable") ? "mana-text-selectable" : "",
      this.hasAttribute("tabular-numbers") ? "mana-text-tabular" : "",
      this.hasAttribute("scale-font-to-user-setting") ? "mana-font-scaling" : "",
      lineClamp === "1" ? "mana-text-clamp-1" : lineClamp ? "mana-text-clamp-multi" : "",
    ]
      .filter(Boolean)
      .join(" ");
    if (color && color !== "none") {
      this.style.color = resolveColorCss(color);
    } else {
      this.style.removeProperty("color");
    }
  }
}

export class ManaHeadingElement extends HTMLElement {
  static observedAttributes = ["variant", "level"];

  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    this.render();
  }

  private render() {
    const variant = (this.getAttribute("variant") ?? "heading-md/semibold") as TextVariant;
    const level = Number(this.getAttribute("level") ?? "2");
    this.setAttribute("role", "heading");
    this.setAttribute("aria-level", String(Math.min(Math.max(1, level), 6)));
    if (level > 6) this.setAttribute("data-excessive-heading-level", String(level));
    this.setAttribute("data-text-variant", variant);
    this.className = `mana-text-${variantToSlug(variant)} mana-heading-default-color`;
  }
}

export class ManaBadgeElement extends HTMLElement {
  static observedAttributes = ["type", "variant", "custom-text"];

  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    this.render();
  }

  private render() {
    const type = this.getAttribute("type") ?? "new";
    const variant = this.getAttribute("variant") ?? "secondary";
    const label = this.getAttribute("custom-text") ?? BADGE_PRESETS[type] ?? type;
    this.setAttribute("data-variant", variant);
    this.setAttribute("data-text-variant", "body-xs/semibold");
    this.className = `mana-text-body-xs-semibold mana-badge mana-badge--${variant}`;
    if (!this.textContent?.trim()) {
      this.textContent = label;
    }
  }
}

export class ManaChipElement extends HTMLElement {
  static observedAttributes = ["text", "variant"];

  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    this.render();
  }

  private render() {
    const variant = this.getAttribute("variant") ?? "grayLight";
    const text = this.getAttribute("text");
    this.setAttribute("data-variant", variant);
    this.setAttribute("data-text-variant", "body-xs/semibold");
    this.className = `mana-text-body-xs-semibold mana-chip mana-chip--${kebabCase(variant)}`;
    if (text && !this.textContent?.trim()) this.textContent = text;
  }
}

export class ManaIndicatorDotElement extends HTMLElement {
  static observedAttributes = ["variant", "size", "cutout", "aria-label"];

  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    this.render();
  }

  private render() {
    const variant = this.getAttribute("variant") ?? "primary";
    const size = this.getAttribute("size") ?? "md";
    const cutout = this.getAttribute("cutout");
    const label = this.getAttribute("aria-label");
    this.className = [
      "mana-indicator-dot",
      `mana-indicator-dot--${variant}`,
      `mana-indicator-dot--${size}`,
      cutout ? `mana-indicator-dot--cutout-${cutout}` : "",
    ]
      .filter(Boolean)
      .join(" ");
    if (label) {
      this.setAttribute("role", "img");
      this.removeAttribute("aria-hidden");
    } else {
      this.removeAttribute("role");
      this.setAttribute("aria-hidden", "true");
    }
  }
}

export class ManaStackElement extends HTMLElement {
  static observedAttributes = ["gap", "direction", "align", "justify", "wrap", "padding", "full-width"];

  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    this.render();
  }

  private render() {
    this.classList.add("mana-stack");
    this.setAttribute("data-direction", this.getAttribute("direction") ?? "vertical");
    this.setAttribute("data-align", this.getAttribute("align") ?? "stretch");
    this.setAttribute("data-justify", this.getAttribute("justify") ?? "start");
    this.setAttribute("data-wrap", this.getAttribute("wrap") ?? "false");
    this.setAttribute("data-full-width", this.getAttribute("full-width") ?? "true");
    this.style.gap = `var(--space-${this.getAttribute("gap") ?? "8"})`;
    this.style.padding = `var(--space-${this.getAttribute("padding") ?? "0"})`;
  }
}

export class ManaButtonElement extends HTMLElement {
  static observedAttributes = ["variant", "size", "disabled", "full-width", "rounded"];

  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    this.render();
  }

  private render() {
    const variant = this.getAttribute("variant") ?? "primary";
    const size = this.getAttribute("size") ?? "md";
    const disabled = this.hasAttribute("disabled");
    this.setAttribute("data-mana-component", "button");
    this.setAttribute("data-variant", variant);
    this.setAttribute("data-size", size);
    this.setAttribute("role", "button");
    this.setAttribute("tabindex", disabled ? "-1" : "0");
    if (disabled) this.setAttribute("aria-disabled", "true");
    else this.removeAttribute("aria-disabled");
    if (this.hasAttribute("full-width")) this.setAttribute("data-full-width", "true");
    if (this.hasAttribute("rounded")) this.setAttribute("data-rounded", "true");
  }
}

export class ManaSwitchElement extends HTMLElement {
  static observedAttributes = ["checked", "disabled"];

  connectedCallback() {
    this.addEventListener("click", this.handleClick);
    this.render();
  }
  disconnectedCallback() {
    this.removeEventListener("click", this.handleClick);
  }
  attributeChangedCallback() {
    this.render();
  }

  private handleClick = () => {
    if (this.hasAttribute("disabled")) return;
    if (this.hasAttribute("checked")) this.removeAttribute("checked");
    else this.setAttribute("checked", "");
    this.dispatchEvent(new CustomEvent("change", { detail: { checked: this.hasAttribute("checked") }, bubbles: true }));
  };

  private render() {
    const checked = this.hasAttribute("checked");
    const disabled = this.hasAttribute("disabled");
    this.setAttribute("data-mana-component", "switch");
    this.setAttribute("role", "switch");
    this.setAttribute("tabindex", disabled ? "-1" : "0");
    this.setAttribute("aria-checked", String(checked));
    if (checked) this.setAttribute("data-checked", "true");
    else this.removeAttribute("data-checked");
    if (disabled) this.setAttribute("data-disabled", "true");
    else this.removeAttribute("data-disabled");
    if (!this.querySelector(".mana-switch-thumb-svg")) {
      this.innerHTML = `<svg class="mana-switch-thumb-svg" viewBox="0 0 24 24" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><rect class="mana-switch-thumb-rect" x="4" y="4" width="16" height="16" rx="8"></rect></svg>`;
    }
  }
}

export class ManaProgressBarElement extends HTMLElement {
  static observedAttributes = ["value", "max", "size"];

  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    this.render();
  }

  private render() {
    const value = Number(this.getAttribute("value") ?? "0");
    const max = Number(this.getAttribute("max") ?? "100");
    const size = this.getAttribute("size") ?? "md";
    const pct = Math.min(100, Math.max(0, (value / max) * 100));
    this.className = "mana-progress-bar";
    this.setAttribute("data-size", size);
    this.setAttribute("role", "progressbar");
    this.setAttribute("aria-valuenow", String(value));
    this.setAttribute("aria-valuemin", "0");
    this.setAttribute("aria-valuemax", String(max));
    let fill = this.querySelector<HTMLElement>(".mana-progress-bar-fill");
    if (!fill) {
      fill = document.createElement("div");
      fill.className = "mana-progress-bar-fill";
      this.appendChild(fill);
    }
    fill.style.width = `${pct}%`;
  }
}

export const MANA_ELEMENTS = {
  "mana-text": ManaTextElement,
  "mana-heading": ManaHeadingElement,
  "mana-badge": ManaBadgeElement,
  "mana-chip": ManaChipElement,
  "mana-indicator-dot": ManaIndicatorDotElement,
  "mana-stack": ManaStackElement,
  "mana-button": ManaButtonElement,
  "mana-switch": ManaSwitchElement,
  "mana-progress-bar": ManaProgressBarElement,
} as const;

export function registerManaElements(): void {
  if (typeof customElements === "undefined") return;
  for (const [tag, Ctor] of Object.entries(MANA_ELEMENTS)) {
    if (!customElements.get(tag)) {
      customElements.define(tag, Ctor);
    }
  }
}
