export type AnnouncerPoliteness = "assertive" | "polite";

class LiveAnnouncer {
  private node: HTMLDivElement | null = null;
  private assertiveLog: HTMLDivElement | null = null;
  private politeLog: HTMLDivElement | null = null;
  private locations = new Map<string, HTMLElement>();

  private ensureDom(): boolean {
    if (typeof document === "undefined") return false;
    if (this.node) return true;
    const node = document.createElement("div");
    node.setAttribute("data-live-announcer", "true");
    node.style.cssText =
      "border:0;clip:rect(0 0 0 0);clip-path:inset(50%);height:1px;margin:-1px;overflow:hidden;padding:0;position:absolute;width:1px;white-space:nowrap;";

    const assertive = document.createElement("div");
    assertive.setAttribute("role", "log");
    assertive.setAttribute("aria-live", "assertive");
    assertive.setAttribute("aria-relevant", "additions");

    const polite = document.createElement("div");
    polite.setAttribute("role", "log");
    polite.setAttribute("aria-live", "polite");
    polite.setAttribute("aria-relevant", "additions");

    node.appendChild(assertive);
    node.appendChild(polite);
    document.body.prepend(node);

    this.node = node;
    this.assertiveLog = assertive;
    this.politeLog = polite;
    return true;
  }

  announce(
    message: string | { "aria-labelledby": string },
    politeness: AnnouncerPoliteness = "assertive",
    timeoutMs = 7000,
  ): void {
    if (!this.ensureDom()) return;
    const log = politeness === "polite" ? this.politeLog : this.assertiveLog;
    if (!log) return;

    const item = document.createElement("div");
    if (typeof message === "string") {
      if (message === "") return;
      item.textContent = message;
    } else {
      item.setAttribute("role", "img");
      item.setAttribute("aria-labelledby", message["aria-labelledby"]);
    }
    log.appendChild(item);
    if (timeoutMs > 0) {
      setTimeout(() => item.remove(), timeoutMs);
    }
  }

  clearAnnouncements(politeness?: AnnouncerPoliteness): void {
    if (!this.node) return;
    if (!politeness || politeness === "assertive") {
      if (this.assertiveLog) this.assertiveLog.innerHTML = "";
    }
    if (!politeness || politeness === "polite") {
      if (this.politeLog) this.politeLog.innerHTML = "";
    }
  }

  moveTo(id: string, targetElement: HTMLElement | null): void {
    if (!targetElement || this.locations.has(id)) return;
    if (!this.ensureDom() || !this.node) return;
    this.locations.set(id, targetElement);
    targetElement.prepend(this.node);
  }

  remove(id: string): void {
    if (!this.locations.has(id)) return;
    this.locations.delete(id);
    if (!this.node || typeof document === "undefined") return;
    const entries = [...this.locations.values()];
    const target = entries.length > 0 ? entries[entries.length - 1] : document.body;
    target?.prepend(this.node);
  }
}

export const Announcer = new LiveAnnouncer();
