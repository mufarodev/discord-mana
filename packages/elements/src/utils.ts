const SVG_NS = "http://www.w3.org/2000/svg";

export type ChildInput = Node | string | number | null | undefined | false;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs?: Record<string, string | number | boolean | null | undefined>,
  children?: ChildInput[],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (v === true) node.setAttribute(k, "");
      else node.setAttribute(k, String(v));
    }
  }
  if (children) {
    for (const c of children) {
      if (c === undefined || c === null || c === false) continue;
      node.append(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
    }
  }
  return node;
}

export function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs?: Record<string, string | number | null | undefined>,
  children?: (SVGElement | null | undefined | false)[],
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null) continue;
      node.setAttribute(k, String(v));
    }
  }
  if (children) {
    for (const c of children) {
      if (c) node.append(c);
    }
  }
  return node;
}

export function iconSvg(paths: string[], size = 16, viewBox = "0 0 24 24", className?: string): SVGSVGElement {
  return svgEl(
    "svg",
    {
      width: size,
      height: size,
      viewBox,
      fill: "none",
      "aria-hidden": "true",
      class: className,
    },
    paths.map((d) => svgEl("path", { d, fill: "currentColor" })),
  );
}

export const ICON_PATHS = {
  check: ["M18.7 7.2a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L10 14.58l7.3-7.3a1 1 0 0 1 1.4 0Z"],
  x: ["M17.3 18.7a1 1 0 0 0 1.4-1.4L13.42 12l5.3-5.3a1 1 0 0 0-1.42-1.4L12 10.58l-5.3-5.3a1 1 0 0 0-1.4 1.42L10.58 12l-5.3 5.3a1 1 0 1 0 1.42 1.4L12 13.42l5.3 5.3Z"],
  chevronDown: ["M5.3 9.3a1 1 0 0 1 1.4 0l5.3 5.29 5.3-5.3a1 1 0 1 1 1.4 1.42l-6 6a1 1 0 0 1-1.4 0l-6-6a1 1 0 0 1 0-1.42Z"],
  chevronLeft: ["M14.7 5.3a1 1 0 0 1 0 1.4L9.42 12l5.3 5.3a1 1 0 0 1-1.42 1.4l-6-6a1 1 0 0 1 0-1.4l6-6a1 1 0 0 1 1.42 0Z"],
  chevronRight: ["M9.3 5.3a1 1 0 0 0 0 1.4l5.29 5.3-5.3 5.3a1 1 0 1 0 1.42 1.4l6-6a1 1 0 0 0 0-1.4l-6-6a1 1 0 0 0-1.42 0Z"],
  search: ["M15.62 17.03a9 9 0 1 1 1.41-1.41l4.68 4.67a1 1 0 0 1-1.42 1.42l-4.67-4.68ZM17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"],
  plus: ["M13 5a1 1 0 1 0-2 0v6H5a1 1 0 1 0 0 2h6v6a1 1 0 1 0 2 0v-6h6a1 1 0 1 0 0-2h-6V5Z"],
  minus: ["M5 11a1 1 0 1 0 0 2h14a1 1 0 1 0 0-2H5Z"],
  info: ["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 4.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM11 11a1 1 0 0 1 2 0v6a1 1 0 1 1-2 0v-6Z"],
  warning: ["M10.27 3.87a2 2 0 0 1 3.46 0l8.04 13.86A2 2 0 0 1 20.04 21H3.96a2 2 0 0 1-1.73-3.27L10.27 3.87ZM12 8a1 1 0 0 0-1 1v4a1 1 0 1 0 2 0V9a1 1 0 0 0-1-1Zm0 8.25a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z"],
  critical: ["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 5a1 1 0 1 1 2 0v6a1 1 0 1 1-2 0V7Zm1 9a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z"],
  success: ["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.7 8.7-5 5a1 1 0 0 1-1.4 0l-2.5-2.5a1 1 0 1 1 1.4-1.4l1.8 1.8 4.3-4.3a1 1 0 1 1 1.4 1.4Z"],
  hash: ["M10.99 3.16a1 1 0 1 0-1.98-.32L8.16 8H4a1 1 0 1 0 0 2h3.84l-.67 4H3a1 1 0 1 0 0 2h3.84l-.83 4.84a1 1 0 1 0 1.98.32L8.84 16h4.99l-.82 4.84a1 1 0 1 0 1.98.32L15.84 16H20a1 1 0 1 0 0-2h-3.84l.67-4H21a1 1 0 1 0 0-2h-3.84l.83-4.84a1 1 0 1 0-1.98-.32L15.16 8h-4.99l.82-4.84ZM14.84 10l-.67 4H9.16l.67-4h5.01Z"],
  voice: ["M12 3a1 1 0 0 0-1-1h-.06a1 1 0 0 0-.74.32L5.92 7H3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h2.92l4.28 4.68a1 1 0 0 0 .74.32H11a1 1 0 0 0 1-1V3ZM15.1 20.75c-.58.14-1.1-.33-1.1-.92v-.03c0-.5.37-.92.85-1.05a7 7 0 0 0 0-13.5A1.11 1.11 0 0 1 14 4.2v-.03c0-.6.52-1.06 1.1-.92a9 9 0 0 1 0 17.5Z"],
  mic: ["M12 2a4 4 0 0 0-4 4v5a4 4 0 0 0 8 0V6a4 4 0 0 0-4-4ZM6 11a1 1 0 1 0-2 0 8 8 0 0 0 7 7.93V21H8a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2h-3v-2.07A8 8 0 0 0 20 11a1 1 0 1 0-2 0 6 6 0 0 1-12 0Z"],
  micOff: ["M12 2a4 4 0 0 0-4 4v3.17l7.59 7.59A4 4 0 0 0 16 11V6a4 4 0 0 0-4-4ZM3.7 2.3a1 1 0 0 0-1.4 1.4l18 18a1 1 0 0 0 1.4-1.4l-3.04-3.04A7.96 7.96 0 0 0 20 11a1 1 0 1 0-2 0c0 1.77-.77 3.37-2 4.47l-1.44-1.44A5.96 5.96 0 0 1 6 11a1 1 0 1 0-2 0 8 8 0 0 0 7 7.93V21H8a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2h-3v-2.07c.9-.11 1.75-.38 2.52-.78l1.62 1.62 1.41-1.41L3.7 2.3Z"],
  headphones: ["M12 3a9 9 0 0 0-9 9v7a3 3 0 0 0 3 3h1a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H5v-2a7 7 0 0 1 14 0v2h-2a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h1a3 3 0 0 0 3-3v-7a9 9 0 0 0-9-9Z"],
  settings: ["M10.56 1.1c-.46.05-.7.53-.64.98.18 1.16-.19 2.2-.98 2.53-.8.33-1.79-.15-2.49-1.1-.27-.36-.78-.52-1.14-.24-.77.59-1.45 1.27-2.04 2.04-.28.36-.12.87.24 1.14.96.7 1.43 1.7 1.1 2.49-.33.8-1.37 1.16-2.53.98-.45-.07-.93.18-.99.64a11.1 11.1 0 0 0 0 2.88c.06.46.54.7.99.64 1.16-.18 2.2.19 2.53.98.33.8-.14 1.79-1.1 2.49-.36.27-.52.78-.24 1.14.59.77 1.27 1.45 2.04 2.04.36.28.87.12 1.14-.24.7-.95 1.7-1.43 2.49-1.1.8.33 1.16 1.37.98 2.53-.07.45.18.93.64.99a11.1 11.1 0 0 0 2.88 0c.46-.06.7-.54.64-.99-.18-1.16.19-2.2.98-2.53.8-.33 1.79.14 2.49 1.1.27.36.78.52 1.14.24.77-.59 1.45-1.27 2.04-2.04.28-.36.12-.87-.24-1.14-.96-.7-1.43-1.7-1.1-2.49.33-.8 1.37-1.16 2.53-.98.45.07.93-.18.99-.64a11.1 11.1 0 0 0 0-2.88c-.06-.46-.54-.7-.99-.64-1.16.18-2.2-.19-2.53-.98-.33-.8.14-1.79 1.1-2.49.36-.27.52-.78.24-1.14a11.07 11.07 0 0 0-2.04-2.04c-.36-.28-.87-.11-1.14.24-.7.96-1.7 1.43-2.49 1.1-.8-.33-1.16-1.37-.98-2.53.07-.45-.18-.93-.64-.99a11.1 11.1 0 0 0-2.88 0ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"],
  send: ["M2.01 21 23 12 2.01 3 2 10l15 2-15 2 .01 7Z"],
  calendar: ["M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h1V3a1 1 0 0 1 1-1Zm12 8H5v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9Z"],
  folder: ["M2 6a3 3 0 0 1 3-3h4.17a3 3 0 0 1 2.12.88l1.12 1.12H19a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V6Z"],
  reactionPlus: ["M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8Zm-3.5-8.5A1.5 1.5 0 1 0 7 10a1.5 1.5 0 0 0 1.5 1.5Zm7 0A1.5 1.5 0 1 0 14 10a1.5 1.5 0 0 0 1.5 1.5ZM12 17.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5Z"],
} as const;

export function parseJsonAttr<T>(host: HTMLElement, attr: string, fallback: T): T {
  const raw = host.getAttribute(attr);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function setBoolAttr(host: HTMLElement, name: string, on: boolean, value = "true"): void {
  if (on) host.setAttribute(name, value);
  else host.removeAttribute(name);
}

export function emitEvent<T>(host: HTMLElement, name: string, detail?: T): boolean {
  return host.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true, cancelable: true }));
}

export function isActivateKey(e: KeyboardEvent): boolean {
  return e.key === "Enter" || e.key === " ";
}

let uidSeq = 0;
export function nextUid(prefix = "mana"): string {
  return `${prefix}-${++uidSeq}`;
}

const BaseHTMLElement: typeof HTMLElement =
  typeof HTMLElement !== "undefined"
    ? HTMLElement
    : (class {} as unknown as typeof HTMLElement);

export abstract class ManaElement extends BaseHTMLElement {
  protected mounted = false;

  connectedCallback(): void {
    this.mounted = true;
    this.onConnect();
    this.render();
  }

  disconnectedCallback(): void {
    this.mounted = false;
    this.onDisconnect();
  }

  attributeChangedCallback(): void {
    if (this.mounted) this.render();
  }

  protected onConnect(): void {}
  protected onDisconnect(): void {}
  protected abstract render(): void;
}
