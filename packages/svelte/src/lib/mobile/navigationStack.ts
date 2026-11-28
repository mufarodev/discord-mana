import { getContext, setContext } from "svelte";

export type NavigationPresentation = "card" | "modal" | "fade";

export interface NavigationStackEntry<P = Record<string, unknown>> {
  key: string;
  id: string;
  title?: string | undefined;
  subtitle?: string | undefined;
  presentation?: NavigationPresentation | undefined;
  params?: P | undefined;
}

export interface NavigationStackContext {
  readonly stack: readonly NavigationStackEntry[];
  readonly depth: number;
  readonly canGoBack: boolean;
  push: <P = Record<string, unknown>>(
    id: string,
    params?: P,
    options?: { title?: string; subtitle?: string; presentation?: NavigationPresentation },
  ) => void;
  pop: () => void;
  popToRoot: () => void;
  replace: <P = Record<string, unknown>>(
    id: string,
    params?: P,
    options?: { title?: string; subtitle?: string; presentation?: NavigationPresentation },
  ) => void;
}

const NAV_STACK_KEY = Symbol("mana-navigation-stack");

export function setNavigationStackContext(ctx: NavigationStackContext): void {
  setContext(NAV_STACK_KEY, ctx);
}

export function getNavigationStack(): NavigationStackContext {
  const ctx = getContext<NavigationStackContext | undefined>(NAV_STACK_KEY);
  if (!ctx) {
    throw new Error("getNavigationStack() must be called inside <NavigationStack>");
  }
  return ctx;
}
