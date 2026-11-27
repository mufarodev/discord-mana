import {
  applyThemeAttributes,
  resolveColorCss,
  variantToSlug,
  type ManaDensity,
  type ManaTheme,
  type TextVariant,
} from "@mana/tokens";
import { kebabCase } from "@mana/core";
import { el, ManaElement, setBoolAttr } from "./utils";

const BADGE_PRESETS: Record<string, string> = {
  new: "New",
  beta: "Beta",
  early_access: "Early Access",
  free_trial: "Free Trial",
};

export class ManaProviderElement extends ManaElement {
  static observedAttributes = ["theme", "density", "high-contrast", "reduced-motion", "saturation", "underline-links"];

  protected render(): void {
    const theme = (this.getAttribute("theme") ?? "dark") as ManaTheme;
    const density = (this.getAttribute("density") ?? "default") as ManaDensity;
    const highContrast = this.hasAttribute("high-contrast") && this.getAttribute("high-contrast") !== "false";
    const reducedMotion = this.hasAttribute("reduced-motion") && this.getAttribute("reduced-motion") !== "false";
    const saturation = this.getAttribute("saturation");
    const underlineLinks = this.hasAttribute("underline-links") && this.getAttribute("underline-links") !== "false";

    applyThemeAttributes(this, {
      theme,
      density,
      highContrast,
      reducedMotion,
    });
    if (saturation != null) {
      this.style.setProperty("--saturation-factor", saturation);
    } else {
      this.style.removeProperty("--saturation-factor");
    }
    setBoolAttr(this, "data-discord-underline-links", underlineLinks);
  }
}

export class ManaTextElement extends ManaElement {
  static observedAttributes = [
    "variant",
    "selectable",
    "line-clamp",
    "color",
    "tabular-numbers",
    "scale-font-to-user-setting",
  ];

  protected render(): void {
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
    if (lineClamp && lineClamp !== "1") {
      this.style.webkitLineClamp = lineClamp;
    } else {
      this.style.removeProperty("-webkit-line-clamp");
    }
    if (color && color !== "none") {
      this.style.color = resolveColorCss(color);
    } else {
      this.style.removeProperty("color");
    }
  }
}

export class ManaHeadingElement extends ManaElement {
  static observedAttributes = ["variant", "level", "color"];

  protected render(): void {
    const variant = (this.getAttribute("variant") ?? "heading-md/semibold") as TextVariant;
    const level = Number(this.getAttribute("level") ?? "2");
    const color = this.getAttribute("color");
    this.setAttribute("role", "heading");
    this.setAttribute("aria-level", String(Math.min(Math.max(1, level), 6)));
    if (level > 6) this.setAttribute("data-excessive-heading-level", String(level));
    else this.removeAttribute("data-excessive-heading-level");
    this.setAttribute("data-text-variant", variant);
    this.className = `mana-text-${variantToSlug(variant)}${!color ? " mana-heading-default-color" : ""}`;
    if (color && color !== "none") {
      this.style.color = resolveColorCss(color);
    } else {
      this.style.removeProperty("color");
    }
  }
}

export class ManaBadgeElement extends ManaElement {
  static observedAttributes = ["type", "variant", "custom-text"];

  protected render(): void {
    const type = this.getAttribute("type") ?? "new";
    const variant = this.getAttribute("variant") ?? "secondary";
    const label = this.getAttribute("custom-text") ?? BADGE_PRESETS[type] ?? type;
    this.setAttribute("data-variant", variant);
    this.setAttribute("data-text-variant", "body-xs/semibold");
    this.className = `mana-text-body-xs-semibold mana-badge mana-badge--${variant}`;
    if (this.hasAttribute("custom-text") || !this.textContent?.trim()) {
      this.textContent = label;
    }
  }
}

export class ManaChipElement extends ManaElement {
  static observedAttributes = ["text", "variant"];

  protected render(): void {
    const variant = this.getAttribute("variant") ?? "grayLight";
    const text = this.getAttribute("text");
    this.setAttribute("data-variant", variant);
    this.setAttribute("data-text-variant", "body-xs/semibold");
    this.className = `mana-text-body-xs-semibold mana-chip mana-chip--${kebabCase(variant)}`;
    if (text != null) this.textContent = text;
  }
}

export class ManaIndicatorDotElement extends ManaElement {
  static observedAttributes = ["variant", "size", "cutout", "aria-label"];

  protected render(): void {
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

export class ManaStackElement extends ManaElement {
  static observedAttributes = ["gap", "direction", "align", "justify", "wrap", "padding", "full-width"];

  protected render(): void {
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

export class ManaGradientElement extends ManaElement {
  static observedAttributes = ["variant", "offset-bottom"];

  protected render(): void {
    const variant = this.getAttribute("variant") ?? "purple";
    const offsetBottom = this.getAttribute("offset-bottom");
    this.className = `mana-gradient mana-gradient--${variant}`;
    if (offsetBottom) this.style.setProperty("--custom-gradient-offset-bottom", offsetBottom);
    else this.style.removeProperty("--custom-gradient-offset-bottom");
  }
}

export class ManaGraphicElement extends ManaElement {
  static observedAttributes = ["src", "alt", "aspect-ratio", "type"];

  protected render(): void {
    const src = this.getAttribute("src") ?? "";
    const alt = this.getAttribute("alt") ?? "";
    const ratio = this.getAttribute("aspect-ratio") ?? "16-9";
    const type = this.getAttribute("type") ?? "image";
    this.className = `mana-graphic mana-graphic--${ratio}`;
    this.replaceChildren();
    if (!src) return;
    if (type === "video") {
      this.append(el("video", { class: "mana-graphic-video", src, autoplay: true, loop: true, muted: true, playsinline: true }));
    } else {
      this.append(el("img", { class: "mana-graphic-image", src, alt }));
    }
  }
}

export class ManaFieldElement extends ManaElement {
  static observedAttributes = ["label", "description", "error-message", "helper-text", "required", "disabled", "layout"];
  private controlWrap: HTMLDivElement | null = null;
  private labelWrap: HTMLDivElement | null = null;
  private auxWrap: HTMLDivElement | null = null;

  protected onConnect(): void {
    if (!this.controlWrap) {
      const existing = Array.from(this.childNodes);
      this.labelWrap = el("div", { class: "mana-field-label-container" });
      this.controlWrap = el("div", { class: "mana-field-control" });
      for (const n of existing) this.controlWrap.append(n);
      this.auxWrap = el("div", { class: "mana-field-auxiliary" });
      this.append(this.labelWrap, this.controlWrap, this.auxWrap);
    }
  }

  protected render(): void {
    const label = this.getAttribute("label");
    const description = this.getAttribute("description");
    const errorMessage = this.getAttribute("error-message");
    const helperText = this.getAttribute("helper-text");
    const required = this.hasAttribute("required");
    const disabled = this.hasAttribute("disabled");
    const layout = this.getAttribute("layout") ?? "vertical";

    this.classList.add("mana-field-container");
    this.setAttribute("data-layout", layout);
    setBoolAttr(this, "data-disabled", disabled);

    if (this.labelWrap) {
      this.labelWrap.replaceChildren();
      if (label) {
        const lbl = el("label", { class: "mana-field-label mana-text-body-sm-semibold mana-heading-default-color" }, [label]);
        if (required) lbl.append(el("span", { style: "color:var(--text-feedback-critical)", "aria-hidden": "true" }, ["*"]));
        this.labelWrap.append(lbl);
      }
      if (description) {
        this.labelWrap.append(el("span", { class: "mana-text-body-xs-normal", style: "color:var(--text-subtle)" }, [description]));
      }
      this.labelWrap.hidden = !label && !description;
    }

    if (this.auxWrap) {
      this.auxWrap.replaceChildren();
      if (errorMessage) {
        this.auxWrap.append(el("span", { class: "mana-field-status mana-field-status--error mana-text-body-xs-medium", role: "alert" }, [errorMessage]));
      } else if (helperText) {
        this.auxWrap.append(el("span", { class: "mana-field-status mana-field-status--helper mana-text-body-xs-normal" }, [helperText]));
      }
      this.auxWrap.hidden = !errorMessage && !helperText;
    }
  }
}

export class ManaFieldSetElement extends ManaElement {
  static observedAttributes = ["label", "description", "disabled"];
  private legendEl: HTMLDivElement | null = null;
  private descEl: HTMLDivElement | null = null;
  private bodyEl: HTMLDivElement | null = null;

  protected onConnect(): void {
    if (!this.bodyEl) {
      const existing = Array.from(this.childNodes);
      this.legendEl = el("div", { class: "mana-fieldset-legend mana-text-heading-sm-semibold mana-heading-default-color" });
      this.descEl = el("div", { class: "mana-fieldset-description mana-text-body-sm-normal", style: "color:var(--text-subtle)" });
      this.bodyEl = el("div", { class: "mana-stack", "data-direction": "vertical" });
      this.bodyEl.style.gap = "var(--space-12)";
      for (const n of existing) this.bodyEl.append(n);
      this.append(this.legendEl, this.descEl, this.bodyEl);
    }
  }

  protected render(): void {
    const label = this.getAttribute("label");
    const description = this.getAttribute("description");
    const disabled = this.hasAttribute("disabled");
    this.classList.add("mana-fieldset");
    this.setAttribute("role", "group");
    if (label) this.setAttribute("aria-label", label);
    setBoolAttr(this, "data-disabled", disabled);
    if (this.legendEl) {
      this.legendEl.textContent = label ?? "";
      this.legendEl.hidden = !label;
    }
    if (this.descEl) {
      this.descEl.textContent = description ?? "";
      this.descEl.hidden = !description;
    }
  }
}

export class ManaHiddenVisuallyElement extends ManaElement {
  static observedAttributes = ["show-on-focus"];

  protected render(): void {
    this.className = this.hasAttribute("show-on-focus")
      ? "mana-hidden-visually--show-on-focus"
      : "mana-hidden-visually";
  }
}
