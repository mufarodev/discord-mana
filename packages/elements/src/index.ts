export { applyThemeAttributes, resolveColorCss, variantToSlug } from "@mana/tokens";
export { clearToasts, createToast, dismissToast, popToast, showToast, subscribeToasts } from "@mana/core";

export * from "./primitives";
export * from "./buttons";
export * from "./inputs";
export * from "./selection";
export * from "./overlays";
export * from "./extras";
export * from "./blocks";
export * from "./mobile";

import {
  ManaBadgeElement,
  ManaChipElement,
  ManaFieldElement,
  ManaFieldSetElement,
  ManaGradientElement,
  ManaGraphicElement,
  ManaHeadingElement,
  ManaHiddenVisuallyElement,
  ManaIndicatorDotElement,
  ManaProviderElement,
  ManaStackElement,
  ManaTextElement,
} from "./primitives";
import {
  ManaButtonElement,
  ManaButtonGroupElement,
  ManaCloseButtonElement,
  ManaIconButtonElement,
  ManaTextButtonElement,
  ManaToggleButtonElement,
  ManaToggleIconButtonElement,
  ManaToolbarElement,
  ManaToolbarGroupElement,
  ManaToolbarSeparatorElement,
} from "./buttons";
import {
  ManaCheckboxElement,
  ManaCheckboxGroupElement,
  ManaNumberInputElement,
  ManaRadioGroupElement,
  ManaSearchBarElement,
  ManaSliderElement,
  ManaSwitchElement,
  ManaTextAreaElement,
  ManaTextInputElement,
} from "./inputs";
import {
  ManaCalendarElement,
  ManaComboBoxElement,
  ManaDatePickerElement,
  ManaListBoxElement,
  ManaRangeCalendarElement,
  ManaSelectElement,
  ManaTabsElement,
  ManaTagElement,
  ManaTagGroupElement,
} from "./selection";
import {
  ManaConfirmModalElement,
  ManaCountdownElement,
  ManaGlobalBannerElement,
  ManaInlineNoticeElement,
  ManaLayerModalElement,
  ManaModalElement,
  ManaPopoverElement,
  ManaProgressBarElement,
  ManaToastContainerElement,
  ManaToastElement,
  ManaTooltipElement,
} from "./overlays";
import {
  ManaAnchorElement,
  ManaCardElement,
  ManaDividerElement,
  ManaMenuElement,
  ManaNumberBadgeElement,
  ManaProgressCircleElement,
  ManaScrollerElement,
  ManaSpinnerElement,
  ManaTableElement,
} from "./extras";
import {
  ManaAppShellElement,
  ManaAppSidebarElement,
  ManaAppStatusBarElement,
  ManaAppTagElement,
  ManaAppTopBarElement,
  ManaChannelSidebarElement,
  ManaEmbedElement,
  ManaGuildRailElement,
  ManaHeaderBarElement,
  ManaMemberListElement,
  ManaMessageComposerElement,
  ManaMessageDividerElement,
  ManaMessageElement,
  ManaMessageListElement,
  ManaServerTagElement,
  ManaSettingsModalElement,
  ManaUserDockElement,
} from "./blocks";
import {
  ManaActionSheetElement,
  ManaAlertModalElement,
  ManaAvatarPileElement,
  ManaBottomSheetElement,
  ManaBottomTabBarElement,
  ManaCoachmarkElement,
  ManaDragHandleElement,
  ManaFabElement,
  ManaMobileChatInputElement,
  ManaMobileDrawerElement,
  ManaNavigationStackElement,
  ManaNavigatorHeaderElement,
  ManaNavigatorScreenElement,
  ManaSegmentedControlElement,
  ManaSplitTextInputElement,
  ManaStepModalElement,
  ManaTableRowElement,
  ManaTableRowGroupElement,
  ManaTwinButtonsElement,
} from "./mobile";

export const MANA_ELEMENTS = {
  "mana-provider": ManaProviderElement,
  "mana-text": ManaTextElement,
  "mana-heading": ManaHeadingElement,
  "mana-badge": ManaBadgeElement,
  "mana-chip": ManaChipElement,
  "mana-indicator-dot": ManaIndicatorDotElement,
  "mana-stack": ManaStackElement,
  "mana-gradient": ManaGradientElement,
  "mana-graphic": ManaGraphicElement,
  "mana-field": ManaFieldElement,
  "mana-fieldset": ManaFieldSetElement,
  "mana-hidden-visually": ManaHiddenVisuallyElement,

  "mana-button": ManaButtonElement,
  "mana-button-group": ManaButtonGroupElement,
  "mana-text-button": ManaTextButtonElement,
  "mana-toggle-button": ManaToggleButtonElement,
  "mana-toggle-icon-button": ManaToggleIconButtonElement,
  "mana-icon-button": ManaIconButtonElement,
  "mana-close-button": ManaCloseButtonElement,
  "mana-toolbar": ManaToolbarElement,
  "mana-toolbar-group": ManaToolbarGroupElement,
  "mana-toolbar-separator": ManaToolbarSeparatorElement,

  "mana-checkbox": ManaCheckboxElement,
  "mana-checkbox-group": ManaCheckboxGroupElement,
  "mana-radio-group": ManaRadioGroupElement,
  "mana-switch": ManaSwitchElement,
  "mana-text-input": ManaTextInputElement,
  "mana-text-area": ManaTextAreaElement,
  "mana-search-bar": ManaSearchBarElement,
  "mana-number-input": ManaNumberInputElement,
  "mana-slider": ManaSliderElement,

  "mana-tag": ManaTagElement,
  "mana-tag-group": ManaTagGroupElement,
  "mana-listbox": ManaListBoxElement,
  "mana-select": ManaSelectElement,
  "mana-combobox": ManaComboBoxElement,
  "mana-tabs": ManaTabsElement,
  "mana-calendar": ManaCalendarElement,
  "mana-range-calendar": ManaRangeCalendarElement,
  "mana-date-picker": ManaDatePickerElement,

  "mana-modal": ManaModalElement,
  "mana-confirm-modal": ManaConfirmModalElement,
  "mana-layer-modal": ManaLayerModalElement,
  "mana-popover": ManaPopoverElement,
  "mana-tooltip": ManaTooltipElement,
  "mana-global-banner": ManaGlobalBannerElement,
  "mana-inline-notice": ManaInlineNoticeElement,
  "mana-countdown": ManaCountdownElement,
  "mana-progress-bar": ManaProgressBarElement,
  "mana-toast": ManaToastElement,
  "mana-toast-container": ManaToastContainerElement,

  "mana-spinner": ManaSpinnerElement,
  "mana-divider": ManaDividerElement,
  "mana-card": ManaCardElement,
  "mana-anchor": ManaAnchorElement,
  "mana-number-badge": ManaNumberBadgeElement,
  "mana-progress-circle": ManaProgressCircleElement,
  "mana-scroller": ManaScrollerElement,
  "mana-table": ManaTableElement,
  "mana-menu": ManaMenuElement,

  "mana-app-shell": ManaAppShellElement,
  "mana-app-top-bar": ManaAppTopBarElement,
  "mana-app-status-bar": ManaAppStatusBarElement,
  "mana-app-sidebar": ManaAppSidebarElement,
  "mana-header-bar": ManaHeaderBarElement,
  "mana-guild-rail": ManaGuildRailElement,
  "mana-channel-sidebar": ManaChannelSidebarElement,
  "mana-user-dock": ManaUserDockElement,
  "mana-member-list": ManaMemberListElement,
  "mana-app-tag": ManaAppTagElement,
  "mana-server-tag": ManaServerTagElement,
  "mana-message-divider": ManaMessageDividerElement,
  "mana-message-list": ManaMessageListElement,
  "mana-message": ManaMessageElement,
  "mana-message-composer": ManaMessageComposerElement,
  "mana-embed": ManaEmbedElement,
  "mana-settings-modal": ManaSettingsModalElement,

  "mana-drag-handle": ManaDragHandleElement,
  "mana-bottom-sheet": ManaBottomSheetElement,
  "mana-action-sheet": ManaActionSheetElement,
  "mana-table-row-group": ManaTableRowGroupElement,
  "mana-table-row": ManaTableRowElement,
  "mana-segmented-control": ManaSegmentedControlElement,
  "mana-fab": ManaFabElement,
  "mana-twin-buttons": ManaTwinButtonsElement,
  "mana-navigator-header": ManaNavigatorHeaderElement,
  "mana-bottom-tab-bar": ManaBottomTabBarElement,
  "mana-alert-modal": ManaAlertModalElement,
  "mana-step-modal": ManaStepModalElement,
  "mana-coachmark": ManaCoachmarkElement,
  "mana-split-text-input": ManaSplitTextInputElement,
  "mana-avatar-pile": ManaAvatarPileElement,
  "mana-mobile-chat-input": ManaMobileChatInputElement,
  "mana-mobile-drawer": ManaMobileDrawerElement,
  "mana-navigation-stack": ManaNavigationStackElement,
  "mana-navigator-screen": ManaNavigatorScreenElement,
} as const;

export function registerManaElements(): void {
  if (typeof customElements === "undefined") return;
  for (const [tag, Ctor] of Object.entries(MANA_ELEMENTS)) {
    if (!customElements.get(tag)) {
      customElements.define(tag, Ctor);
    }
  }
}
