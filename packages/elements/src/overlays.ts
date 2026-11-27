import {
  computeFloatingPosition,
  dismissToast,
  focusFirstOrContainer,
  focusLockStack,
  getBasePlacement,
  getTabbableElements,
  subscribeToasts,
  type Placement,
  type ToastItem,
  type ToastSurface,
} from "@mana/core";
import { el, emitEvent, ICON_PATHS, iconSvg, ManaElement, nextUid, setBoolAttr, svgEl } from "./utils";

function makeCaretSvg(side: string): SVGSVGElement {
  return svgEl("svg", { class: `mana-popover-caret mana-popover-caret--${side}`, width: 16, height: 10, viewBox: "0 0 16 10", "aria-hidden": "true" }, [
    svgEl("path", { class: "mana-popover-caret-fill", d: "M0 0 L8 9 L16 0 Z" }),
    svgEl("path", { class: "mana-popover-caret-stroke", d: "M0 0 L8 9 L16 0", fill: "none" }),
  ]);
}

export class ManaModalElement extends ManaElement {
  static observedAttributes = ["open", "size", "title", "subtitle", "dismissable", "padding-size"];
  private lockId = nextUid("mana-modal");
  private backdropEl: HTMLDivElement | null = null;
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
    this.teardownModal();
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (!this.backdropEl) return;
    if (e.key === "Escape" && this.getAttribute("dismissable") !== "false") {
      e.preventDefault();
      this.close();
      return;
    }
    if (e.key === "Tab") {
      const dialog = this.backdropEl.querySelector<HTMLElement>('[data-mana-component="modal"]');
      if (!dialog) return;
      const tabbable = getTabbableElements(dialog);
      if (!tabbable.length) {
        e.preventDefault();
        return;
      }
      const first = tabbable[0];
      const last = tabbable[tabbable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  close(): void {
    this.removeAttribute("open");
    emitEvent(this, "close");
    emitEvent(this, "open-change", { open: false });
  }

  private teardownModal(): void {
    document.removeEventListener("keydown", this.onKeyDown);
    focusLockStack.remove(this.lockId);
    this.backdropEl?.remove();
    this.backdropEl = null;
  }

  protected render(): void {
    const isOpen = this.hasAttribute("open");
    if (!isOpen) {
      this.teardownModal();
      return;
    }

    const size = this.getAttribute("size") ?? "md";
    const title = this.getAttribute("title");
    const subtitle = this.getAttribute("subtitle");
    const dismissable = this.getAttribute("dismissable") !== "false";
    const paddingSize = this.getAttribute("padding-size");

    const sections: HTMLElement[] = [];
    if (title || subtitle || dismissable) {
      const main = el("div", { class: "mana-modal-header-main" }, [
        title ? el("h2", { class: "mana-modal-header-title mana-text-heading-lg-semibold mana-heading-default-color" }, [title]) : null,
        subtitle ? el("div", { class: "mana-modal-header-subtitle mana-text-body-sm-normal", style: "color:var(--text-subtle)" }, [subtitle]) : null,
      ]);
      const trailing = dismissable ? el("div", { class: "mana-modal-header-trailing" }) : null;
      if (trailing) {
        const closeBtn = document.createElement("mana-close-button");
        closeBtn.addEventListener("click", () => this.close());
        trailing.append(closeBtn);
      }
      sections.push(
        el("div", { class: "mana-modal-section mana-modal-header" }, [
          el("div", { class: "mana-modal-header-layout" }, [main, trailing]),
        ]),
      );
    }

    const bodyInner = el("div", { class: "mana-modal-body-inner" });
    for (const n of this.bodyNodes) bodyInner.append(n);
    sections.push(el("div", { class: "mana-modal-body" }, [bodyInner]));

    if (this.footerNodes.length > 0) {
      const footer = el("div", { class: "mana-modal-section mana-modal-action-bar" });
      for (const n of this.footerNodes) footer.append(n);
      sections.push(footer);
    }

    const dialog = el(
      "div",
      {
        "data-mana-component": "modal",
        "data-size": size,
        "data-padding-size": paddingSize ?? undefined,
        role: "dialog",
        "aria-modal": "true",
        "aria-label": title ?? this.getAttribute("aria-label") ?? "Dialog",
        tabindex: -1,
      },
      sections,
    );

    const outer = el("div", { class: "mana-modal-outer" }, [dialog]);
    const backdrop = el("div", { class: "mana-modal-backdrop" }, [outer]);
    backdrop.addEventListener("click", (e) => {
      if (dismissable && (e.target === backdrop || e.target === outer)) this.close();
    });

    this.teardownModal();
    this.backdropEl = backdrop;
    document.body.append(backdrop);
    document.addEventListener("keydown", this.onKeyDown);
    focusLockStack.add(this.lockId, () => {});
    focusFirstOrContainer(dialog);
  }
}

export class ManaConfirmModalElement extends ManaElement {
  static observedAttributes = ["open", "title", "body", "confirm-text", "cancel-text", "variant"];
  private modalEl: ManaModalElement | null = null;

  protected onDisconnect(): void {
    this.modalEl?.remove();
    this.modalEl = null;
  }

  protected render(): void {
    const isOpen = this.hasAttribute("open");
    if (!isOpen) {
      this.modalEl?.remove();
      this.modalEl = null;
      return;
    }

    const title = this.getAttribute("title") ?? "Confirm";
    const body = this.getAttribute("body") ?? "";
    const confirmText = this.getAttribute("confirm-text") ?? "Confirm";
    const cancelText = this.getAttribute("cancel-text") ?? "Cancel";
    const variant = this.getAttribute("variant") === "critical" ? "critical-primary" : "primary";

    this.modalEl?.remove();
    const modal = document.createElement("mana-modal") as ManaModalElement;
    modal.setAttribute("open", "");
    modal.setAttribute("size", "sm");
    modal.setAttribute("title", title);

    if (body) modal.append(el("p", { class: "mana-text-body-md-normal mana-text-default-color", style: "margin:0" }, [body]));

    const cancelBtn = document.createElement("mana-button");
    cancelBtn.setAttribute("variant", "secondary");
    cancelBtn.setAttribute("size", "md");
    cancelBtn.textContent = cancelText;
    cancelBtn.addEventListener("click", () => {
      this.removeAttribute("open");
      emitEvent(this, "cancel");
      emitEvent(this, "close");
    });

    const confirmBtn = document.createElement("mana-button");
    confirmBtn.setAttribute("variant", variant);
    confirmBtn.setAttribute("size", "md");
    confirmBtn.textContent = confirmText;
    confirmBtn.addEventListener("click", () => {
      this.removeAttribute("open");
      emitEvent(this, "confirm");
      emitEvent(this, "close");
    });

    const trailing = el("div", { class: "mana-modal-action-bar-trailing", slot: "footer" }, [cancelBtn, confirmBtn]);
    modal.append(trailing);
    modal.addEventListener("close", () => {
      this.removeAttribute("open");
      emitEvent(this, "cancel");
      emitEvent(this, "close");
    });

    this.modalEl = modal;
    document.body.append(modal);
  }
}

export class ManaLayerModalElement extends ManaElement {
  static observedAttributes = ["open", "dismissable", "aria-label"];
  private backdropEl: HTMLDivElement | null = null;
  private contentNodes: Node[] = [];
  private captured = false;

  protected onConnect(): void {
    if (!this.captured) {
      this.captured = true;
      this.contentNodes = Array.from(this.childNodes);
      this.replaceChildren();
    }
  }

  protected onDisconnect(): void {
    this.teardown();
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && this.getAttribute("dismissable") !== "false") {
      this.removeAttribute("open");
      emitEvent(this, "close");
    }
  };

  private teardown(): void {
    document.removeEventListener("keydown", this.onKeyDown);
    this.backdropEl?.remove();
    this.backdropEl = null;
  }

  protected render(): void {
    if (!this.hasAttribute("open")) {
      this.teardown();
      return;
    }
    const dismissable = this.getAttribute("dismissable") !== "false";
    const dialog = el("div", {
      "data-mana-component": "layer-modal",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": this.getAttribute("aria-label") ?? "Dialog",
      tabindex: -1,
    });
    for (const n of this.contentNodes) dialog.append(n);

    const outer = el("div", { class: "mana-modal-outer" }, [dialog]);
    const backdrop = el("div", { class: "mana-modal-backdrop" }, [outer]);
    backdrop.addEventListener("click", (e) => {
      if (dismissable && (e.target === backdrop || e.target === outer)) {
        this.removeAttribute("open");
        emitEvent(this, "close");
      }
    });

    this.teardown();
    this.backdropEl = backdrop;
    document.body.append(backdrop);
    document.addEventListener("keydown", this.onKeyDown);
  }
}

export class ManaPopoverElement extends ManaElement {
  static observedAttributes = ["open", "title", "body", "size", "gradient", "placement", "dismissable"];
  private layerEl: HTMLDivElement | null = null;
  private triggerEl: HTMLElement | null = null;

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
    if (!t || this.contains(t) || this.layerEl?.contains(t)) return;
    this.removeAttribute("open");
    emitEvent(this, "open-change", { open: false });
  };

  private onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      this.removeAttribute("open");
      emitEvent(this, "open-change", { open: false });
    }
  };

  private teardown(): void {
    document.removeEventListener("pointerdown", this.onOutside);
    document.removeEventListener("keydown", this.onKey);
    this.layerEl?.remove();
    this.layerEl = null;
  }

  protected render(): void {
    if (!this.hasAttribute("open")) {
      this.teardown();
      return;
    }
    const title = this.getAttribute("title");
    const body = this.getAttribute("body");
    const size = this.getAttribute("size") ?? "md";
    const gradient = this.getAttribute("gradient");
    const placement = (this.getAttribute("placement") ?? "top") as Placement;
    const dismissable = this.getAttribute("dismissable") !== "false";

    const pop = el("div", {
      "data-mana-component": "popover",
      "data-size": size,
      "data-gradient": gradient ?? undefined,
      role: "dialog",
    });

    if (dismissable) {
      const closeBtn = document.createElement("mana-close-button");
      closeBtn.setAttribute("size", "xs");
      closeBtn.className = "mana-popover-close";
      closeBtn.addEventListener("click", () => {
        this.removeAttribute("open");
        emitEvent(this, "open-change", { open: false });
      });
      pop.append(closeBtn);
    }

    if (title || body) {
      pop.append(
        el("div", { class: "mana-popover-header" }, [
          title ? el("div", { class: "mana-popover-title mana-text-heading-md-semibold mana-heading-default-color" }, [title]) : null,
          body ? el("div", { class: "mana-popover-body mana-text-body-sm-normal" }, [body]) : null,
        ]),
      );
    }

    const oppMap: Record<string, string> = { top: "bottom", bottom: "top", left: "right", right: "left" };
    pop.append(makeCaretSvg(oppMap[getBasePlacement(placement)] ?? "bottom"));

    const layer = el("div", { class: "mana-floating-layer" }, [pop]);
    layer.style.position = "fixed";

    this.teardown();
    this.layerEl = layer;
    document.body.append(layer);
    document.addEventListener("pointerdown", this.onOutside);
    document.addEventListener("keydown", this.onKey);

    const anchor = this.triggerEl ?? this;
    void computeFloatingPosition(anchor, layer, { placement, spacing: 10 }).then((pos) => {
      if (!this.layerEl) return;
      this.layerEl.style.left = `${pos.x}px`;
      this.layerEl.style.top = `${pos.y}px`;
    });
  }
}

export class ManaTooltipElement extends ManaElement {
  static observedAttributes = ["text", "shortcut", "position", "force-open"];
  private tipEl: HTMLDivElement | null = null;
  private hovered = false;

  protected onConnect(): void {
    this.addEventListener("mouseenter", this.onShow);
    this.addEventListener("mouseleave", this.onHide);
    this.addEventListener("focusin", this.onShow);
    this.addEventListener("focusout", this.onHide);
  }

  protected onDisconnect(): void {
    this.removeEventListener("mouseenter", this.onShow);
    this.removeEventListener("mouseleave", this.onHide);
    this.removeEventListener("focusin", this.onShow);
    this.removeEventListener("focusout", this.onHide);
    this.hideTip();
  }

  private onShow = () => {
    this.hovered = true;
    this.render();
  };

  private onHide = () => {
    this.hovered = false;
    this.render();
  };

  private hideTip(): void {
    this.tipEl?.remove();
    this.tipEl = null;
  }

  protected render(): void {
    const show = this.hovered || this.hasAttribute("force-open");
    const text = this.getAttribute("text");
    if (!show || !text) {
      this.hideTip();
      return;
    }
    const position = (this.getAttribute("position") ?? "top") as Placement;
    const shortcut = this.getAttribute("shortcut");

    this.hideTip();
    const tip = el(
      "div",
      { "data-mana-component": "tooltip", "data-position": getBasePlacement(position), role: "tooltip" },
      [
        el("span", { class: "mana-text-body-sm-medium" }, [text]),
        shortcut ? el("kbd", { class: "mana-tooltip-shortcut mana-text-body-xs-semibold" }, [shortcut]) : null,
      ],
    );
    tip.style.position = "fixed";
    this.tipEl = tip;
    document.body.append(tip);

    const anchor = (this.firstElementChild as HTMLElement | null) ?? this;
    void computeFloatingPosition(anchor, tip, { placement: position, spacing: 8 }).then((pos) => {
      if (!this.tipEl) return;
      this.tipEl.style.left = `${pos.x}px`;
      this.tipEl.style.top = `${pos.y}px`;
    });
  }
}

export class ManaGlobalBannerElement extends ManaElement {
  static observedAttributes = ["message", "type", "dismissible", "action-text"];

  protected render(): void {
    const message = this.getAttribute("message") ?? "";
    const type = this.getAttribute("type") ?? "info";
    const dismissible = this.hasAttribute("dismissible");
    const actionText = this.getAttribute("action-text");

    this.setAttribute("data-mana-component", "global-banner");
    this.setAttribute("data-type", type);
    this.setAttribute("role", "status");

    const actions = actionText
      ? el("div", { class: "mana-global-banner-actions" }, [
          (() => {
            const btn = document.createElement("mana-button");
            btn.setAttribute("variant", "overlay-secondary");
            btn.setAttribute("size", "xs");
            btn.textContent = actionText;
            btn.addEventListener("click", () => emitEvent(this, "action"));
            return btn;
          })(),
        ])
      : null;

    const dismiss = dismissible
      ? el("div", { class: "mana-global-banner-dismiss" }, [
          (() => {
            const btn = document.createElement("mana-close-button");
            btn.setAttribute("size", "xs");
            btn.addEventListener("click", () => emitEvent(this, "dismiss"));
            return btn;
          })(),
        ])
      : null;

    this.replaceChildren(
      el("div", { class: "mana-global-banner-content" }, [
        el("div", { class: "mana-global-banner-copy" }, [
          el("span", { class: "mana-text-body-sm-medium" }, [message]),
        ]),
        actions,
      ]),
      ...(dismiss ? [dismiss] : []),
    );
  }
}

export class ManaInlineNoticeElement extends ManaElement {
  static observedAttributes = ["type", "title", "message", "dismissible"];

  protected render(): void {
    const type = this.getAttribute("type") ?? "info";
    const title = this.getAttribute("title");
    const message = this.getAttribute("message") ?? "";
    const dismissible = this.hasAttribute("dismissible");

    this.className = "mana-inline-notice";
    this.setAttribute("data-type", type);
    this.setAttribute("role", type === "critical" || type === "warning" ? "alert" : "status");

    const iconKey = type === "success" ? "success" : type === "warning" ? "warning" : type === "critical" ? "critical" : "info";
    const dismiss = dismissible
      ? (() => {
          const btn = document.createElement("mana-close-button");
          btn.setAttribute("size", "xs");
          btn.addEventListener("click", () => emitEvent(this, "dismiss"));
          return btn;
        })()
      : null;

    this.replaceChildren(
      el("div", { class: "mana-inline-notice-main" }, [
        el("span", { class: "mana-inline-notice-icon", "aria-hidden": "true" }, [iconSvg([...ICON_PATHS[iconKey]], 18)]),
        el("div", { class: "mana-inline-notice-copy" }, [
          title ? el("span", { class: "mana-text-body-sm-semibold mana-heading-default-color" }, [title]) : null,
          message ? el("span", { class: "mana-text-body-sm-normal" }, [message]) : null,
        ]),
      ]),
      ...(dismiss ? [dismiss] : []),
    );
  }
}

export class ManaCountdownElement extends ManaElement {
  static observedAttributes = ["end-time", "variant", "show-days"];
  private timer: number | null = null;
  private completed = false;

  protected onConnect(): void {
    this.timer = window.setInterval(() => this.render(), 1000);
  }

  protected onDisconnect(): void {
    if (this.timer != null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  protected render(): void {
    const raw = this.getAttribute("end-time");
    const targetMs = raw ? (/^\d+$/.test(raw) ? Number(raw) : Date.parse(raw)) : Date.now();
    const diff = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
    const variant = this.getAttribute("variant") ?? "overlay-secondary";
    const showDays = this.hasAttribute("show-days");

    if (diff === 0 && !this.completed && raw) {
      this.completed = true;
      emitEvent(this, "complete");
    }

    const days = Math.floor(diff / 86400);
    const hours = showDays ? Math.floor((diff % 86400) / 3600) : Math.floor(diff / 3600);
    const mins = Math.floor((diff % 3600) / 60);
    const secs = diff % 60;
    const pad = (n: number) => String(n).padStart(2, "0");

    this.className = "mana-countdown mana-text-body-xs-semibold";
    this.setAttribute("data-variant", variant);

    const parts: HTMLElement[] = [];
    if (showDays && days > 0) {
      parts.push(el("span", {}, [`${days}d`]), el("span", { class: "mana-countdown-separator", "aria-hidden": "true" }));
    }
    parts.push(
      el("span", {}, [pad(hours)]),
      el("span", { class: "mana-countdown-separator", "aria-hidden": "true" }),
      el("span", {}, [pad(mins)]),
      el("span", { class: "mana-countdown-separator", "aria-hidden": "true" }),
      el("span", {}, [pad(secs)]),
    );

    this.replaceChildren(el("span", { class: "mana-countdown-digits" }, parts));
  }
}

export class ManaProgressBarElement extends ManaElement {
  static observedAttributes = ["value", "max", "size", "aria-label"];

  protected render(): void {
    const value = Number(this.getAttribute("value") ?? "0");
    const max = Number(this.getAttribute("max") ?? "100");
    const size = this.getAttribute("size") ?? "md";
    const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

    this.className = "mana-progress-bar";
    this.setAttribute("data-size", size);
    this.setAttribute("role", "progressbar");
    this.setAttribute("aria-valuenow", String(value));
    this.setAttribute("aria-valuemin", "0");
    this.setAttribute("aria-valuemax", String(max));

    let fill = this.querySelector<HTMLElement>(".mana-progress-bar-fill");
    if (!fill) {
      fill = el("div", { class: "mana-progress-bar-fill" });
      this.append(fill);
    }
    fill.style.width = `${pct}%`;
  }
}

export class ManaToastElement extends ManaElement {
  static observedAttributes = ["text", "variant"];

  protected render(): void {
    const text = this.getAttribute("text") ?? "";
    const variant = this.getAttribute("variant") ?? "default";
    this.className = "mana-toast";
    this.setAttribute("data-variant", variant);
    this.setAttribute("role", variant === "critical" ? "alert" : "status");
    const iconKey = variant === "success" ? "success" : variant === "critical" ? "critical" : null;
    this.replaceChildren(
      el("div", { class: "mana-toast-baselayer", "aria-hidden": "true" }),
      el("div", { class: "mana-toast-content" }, [
        iconKey ? iconSvg([...ICON_PATHS[iconKey]], 18) : null,
        el("span", { class: "mana-text-body-sm-medium" }, [text]),
      ]),
    );
  }
}

export class ManaToastContainerElement extends ManaElement {
  static observedAttributes = ["surface", "position"];
  private unsub: (() => void) | null = null;
  private activeTimers = new Map<string, number>();
  private currentItems: ToastItem[] = [];

  protected onConnect(): void {
    this.unsub = subscribeToasts((queues) => {
      const surface = (this.getAttribute("surface") ?? "app") as ToastSurface;
      this.currentItems = queues[surface] ?? [];
      this.render();
      this.scheduleAutoDismiss();
    });
  }

  protected onDisconnect(): void {
    this.unsub?.();
    this.unsub = null;
    for (const id of this.activeTimers.values()) window.clearTimeout(id);
    this.activeTimers.clear();
  }

  private scheduleAutoDismiss(): void {
    const active = this.currentItems[0];
    if (!active || this.activeTimers.has(active.id)) return;
    if (active.duration > 0) {
      const tid = window.setTimeout(() => {
        this.activeTimers.delete(active.id);
        dismissToast(active.id, active.surface);
      }, active.duration);
      this.activeTimers.set(active.id, tid);
    }
  }

  protected render(): void {
    const position = this.getAttribute("position") ?? this.currentItems[0]?.position ?? "top";
    const active = this.currentItems[0];
    if (!active) {
      this.replaceChildren();
      return;
    }
    const toast = document.createElement("mana-toast");
    toast.setAttribute("text", active.text);
    toast.setAttribute("variant", active.variant);
    this.replaceChildren(el("div", { class: "mana-toast-container", "data-position": position }, [toast]));
  }
}
