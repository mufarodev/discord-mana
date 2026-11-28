import type { Component, Snippet } from "svelte";
import type { ManaIconProps } from "../icons/makeIcon.js";

export interface SettingsSubItem {
  id: string;
  label: string;
  badge?: Snippet | undefined;
  keywords?: string[] | undefined;
}

export interface SettingsPanelApi {
  activeItemId: string;
  activeCategoryId: string | null;
  navigate: (itemId: string, categoryId?: string) => void;
  pushSubPanel: (subPanel: SettingsSubPanel) => void;
  popSubPanel: () => void;
}

export interface SettingsSubPanel {
  id: string;
  title: string;
  render: Snippet<[SettingsPanelApi]>;
}

export interface SettingsNavItem {
  id: string;
  label: string;
  icon?: Component<ManaIconProps> | undefined;
  iconSnippet?: Snippet | undefined;
  badge?: Snippet | undefined;
  variant?: "default" | "destructive" | undefined;
  keywords?: string[] | undefined;
  subItems?: SettingsSubItem[] | undefined;
  onClick?: (() => void) | undefined;
  render?: Snippet<[SettingsPanelApi]> | undefined;
  /** Plain-text panel content (used when no `render` / `panel` snippet is provided). */
  content?: string | undefined;
}

export interface SettingsSection {
  id: string;
  title?: string | undefined;
  /** Alias of `title`. */
  label?: string | undefined;
  hideTitle?: boolean | undefined;
  items: readonly SettingsNavItem[];
}

export interface SettingsSaveNoticeConfig {
  visible: boolean;
  message?: string | undefined;
  errorMessage?: string | undefined;
  submitting?: boolean | undefined;
  disabled?: boolean | undefined;
  saveText?: string | undefined;
  resetText?: string | undefined;
  onSave?: (() => void) | undefined;
  onReset?: (() => void) | undefined;
}

export interface SettingsInternalContext {
  readonly flashCategoryId: string | null;
}

export const SETTINGS_CONTEXT = Symbol("mana-settings");

/** @deprecated Use `SettingsNavItem`. */
export type SettingsItemDef = SettingsNavItem;
/** @deprecated Use `SettingsSection`. */
export type SettingsSectionDef = SettingsSection;
