import { getContext } from "svelte";

export interface MenuContextValue {
  close: (restoreFocus: boolean) => void;
}

export const MENU_CONTEXT = Symbol("mana-menu");

export const getMenuContext = () => getContext<MenuContextValue | undefined>(MENU_CONTEXT);
