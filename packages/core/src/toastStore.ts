export type ToastSurface = "app" | "overlay" | "popout" | "call-tile-popout";
export type ToastVariant = "default" | "success" | "critical";

export type ToastEntityIcon =
  | { type: "emoji"; src: string; alt?: string }
  | { type: "avatar"; src: string; alt?: string }
  | { type: "guild"; src: string; alt?: string }
  | { type: "image"; src: string; alt?: string };

export interface ToastOptions {
  id?: string;
  toastKey?: string;
  text?: string;
  message?: string;
  variant?: ToastVariant;
  type?: ToastVariant | number;
  surface?: ToastSurface;
  duration?: number;
  icon?: unknown;
  iconColor?: string;
  secondaryIconColor?: string;
  position?: "top" | "bottom";
  __dangerouslyRenderContent?: unknown;
}

export interface ToastItem {
  id: string;
  toastKey?: string;
  text: string;
  variant: ToastVariant;
  surface: ToastSurface;
  duration: number;
  icon?: unknown;
  iconColor?: string;
  secondaryIconColor?: string;
  position: "top" | "bottom";
  __dangerouslyRenderContent?: unknown;
}

export const ToastContextMap = {
  APP: "app",
  OVERLAY: "overlay",
  POPOUT: "popout",
  CALL_TILE_POPOUT: "call-tile-popout",
} as const;

type ToastListener = (queues: Record<ToastSurface, ToastItem[]>) => void;

let idCounter = 0;
const queues: Record<ToastSurface, ToastItem[]> = {
  app: [],
  overlay: [],
  popout: [],
  "call-tile-popout": [],
};
const listeners = new Set<ToastListener>();

function normalizeSurface(surface?: ToastSurface | string): ToastSurface {
  if (surface === "overlay" || surface === "popout" || surface === "call-tile-popout") {
    return surface;
  }
  return "app";
}

function normalizeVariant(variant?: ToastVariant | number): ToastVariant {
  if (variant === "success" || variant === 1) return "success";
  if (variant === "critical" || variant === 2) return "critical";
  return "default";
}

function emit(): void {
  const snapshot: Record<ToastSurface, ToastItem[]> = {
    app: [...queues.app],
    overlay: [...queues.overlay],
    popout: [...queues.popout],
    "call-tile-popout": [...queues["call-tile-popout"]],
  };
  for (const listener of listeners) listener(snapshot);
}

export function createToast(
  message: string,
  variant: ToastVariant = "default",
  options: Omit<ToastOptions, "text" | "message" | "variant"> = {},
): ToastItem {
  return {
    id: options.id ?? `mana-toast-${++idCounter}`,
    toastKey: options.toastKey,
    text: message,
    variant: normalizeVariant(variant),
    surface: normalizeSurface(options.surface),
    duration: options.duration ?? 3000,
    icon: options.icon,
    iconColor: options.iconColor,
    secondaryIconColor: options.secondaryIconColor,
    position: options.position ?? "top",
    __dangerouslyRenderContent: options.__dangerouslyRenderContent,
  };
}

export function showToast(toastOrOptions: ToastOptions | ToastItem): string {
  const surface = normalizeSurface(toastOrOptions.surface);
  const item: ToastItem = {
    id: toastOrOptions.id ?? `mana-toast-${++idCounter}`,
    toastKey: toastOrOptions.toastKey,
    text: toastOrOptions.text ?? (toastOrOptions as ToastOptions).message ?? "",
    variant: normalizeVariant(toastOrOptions.variant ?? (toastOrOptions as ToastOptions).type),
    surface,
    duration: toastOrOptions.duration ?? 3000,
    icon: toastOrOptions.icon,
    iconColor: toastOrOptions.iconColor,
    secondaryIconColor: toastOrOptions.secondaryIconColor,
    position: toastOrOptions.position ?? "top",
    __dangerouslyRenderContent: toastOrOptions.__dangerouslyRenderContent,
  };

  const q = queues[surface];
  if (item.toastKey != null) {
    const existingIdx = q.findIndex((t) => t.toastKey === item.toastKey);
    if (existingIdx !== -1) {
      q[existingIdx] = item;
      emit();
      return item.id;
    }
  }
  q.push(item);
  emit();
  return item.id;
}

export function popToast(surface: ToastSurface | string = "app"): ToastItem | undefined {
  const norm = normalizeSurface(surface);
  const popped = queues[norm].shift();
  if (popped) emit();
  return popped;
}

export function dismissToast(id: string, surface?: ToastSurface | string): boolean {
  const surfaces: ToastSurface[] = surface
    ? [normalizeSurface(surface)]
    : ["app", "overlay", "popout", "call-tile-popout"];
  let removed = false;
  for (const s of surfaces) {
    const idx = queues[s].findIndex((t) => t.id === id);
    if (idx !== -1) {
      queues[s].splice(idx, 1);
      removed = true;
    }
  }
  if (removed) emit();
  return removed;
}

export function clearToasts(surface?: ToastSurface | string): void {
  if (surface) {
    queues[normalizeSurface(surface)] = [];
  } else {
    queues.app = [];
    queues.overlay = [];
    queues.popout = [];
    queues["call-tile-popout"] = [];
  }
  emit();
}

export function getToastQueues(): Record<ToastSurface, ToastItem[]> {
  return {
    app: [...queues.app],
    overlay: [...queues.overlay],
    popout: [...queues.popout],
    "call-tile-popout": [...queues["call-tile-popout"]],
  };
}

export function subscribeToasts(listener: ToastListener): () => void {
  listeners.add(listener);
  listener(getToastQueues());
  return () => {
    listeners.delete(listener);
  };
}
