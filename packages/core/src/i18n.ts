export interface ManaI18nStrings {
  CANCEL: string;
  BACK: string;
  NEXT: string;
  SUBMIT: string;
  SPINNER_LOADING_LABEL: string;
  BUTTON_LOADING_STARTED_LABEL: string;
  BUTTON_LOADING_FINISHED_LABEL: string;
  CLOSE_BUTTON_LABEL: string;
  DISMISS_BUTTON_LABEL: string;
  PLAY_BUTTON_LABEL: string;
  PAUSE_BUTTON_LABEL: string;
  NEW: string;
  BETA: string;
  EARLY_ACCESS: string;
  BILLING_TRIAL_FREE_TRIAL_TEXT: string;
  MODAL_DONT_SHOW_AGAIN: string;
  SEARCH: string;
  AUTOCOMPLETE_NO_RESULTS_HEADER: string;
  AUTOCOMPLETE_NO_RESULTS_BODY: string;
  LISTBOX_EMPTY_STATE: string;
  LISTBOX_EMPTY_STATE_WITH_QUERY: (query: string) => string;
  KEY_CTRL_A11Y_LABEL: string;
  KEY_CMD_A11Y_LABEL: string;
  KEY_ALT_A11Y_LABEL: string;
  KEY_OPTION_A11Y_LABEL: string;
  KEY_SHIFT_A11Y_LABEL: string;
  KEY_UP_A11Y_LABEL: string;
  KEY_DOWN_A11Y_LABEL: string;
  KEY_LEFT_A11Y_LABEL: string;
  KEY_RIGHT_A11Y_LABEL: string;
  KEY_PAGEUP: string;
  KEY_PAGEDOWN: string;
  KEY_ANY: string;
  KEY_ENTER: string;
  KEY_ENTER_A11Y_LABEL: string;
  KEY_RETURN_A11Y_LABEL: string;
  KEY_ESCAPE: string;
  KEY_ESCAPE_A11Y_LABEL: string;
  KEY_BACKSPACE: string;
  KEY_BACKSPACE_A11Y_LABEL: string;
  KEY_DELETE_A11Y_LABEL: string;
  KEY_SHIFT: string;
  DATE_INPUT_OPEN_CALENDAR_LABEL: string;
  CALENDAR_PREVIOUS_MONTH_LABEL: string;
  CALENDAR_NEXT_MONTH_LABEL: string;
  INLINE_NOTICE_GENERIC_ERROR: string;
  FEEDBACK_CRITICAL_ICON_A11Y_LABEL: string;
  FEEDBACK_WARNING_ICON_A11Y_LABEL: string;
  FEEDBACK_INFO_ICON_A11Y_LABEL: string;
  FEEDBACK_POSITIVE_ICON_A11Y_LABEL: string;
  STEP_INDICATOR: (current: number, total: number) => string;
  SELECT_PLACEHOLDER: string;
  CLEAR_SELECTION: string;
  SELECTED_TAGS_HEADING: string;
  PRESS_DELETE_TO_REMOVE_TAG: string;
  PERCENT_COMPLETE: (percent: number) => string;
  TEXT_INPUT_CLEAR: string;
  TEXT_INPUT_VIEW_PASSWORD: string;
  TEXT_INPUT_HIDE_PASSWORD: string;
  TEXT_INPUT_PASSWORD_VISIBLE: string;
  TEXT_INPUT_PASSWORD_HIDDEN: string;
  CHARACTER_COUNT_LIMIT_REACHED: string;
  CHARACTER_COUNT_A11Y_LABEL: (remaining: number) => string;
  MINIMUM_LENGTH_ERROR: (min: number) => string;
  MAXIMUM_LENGTH_ERROR: (max: number) => string;
  MINIMUM_VALUE_ERROR: (min: number) => string;
  MAXIMUM_VALUE_ERROR: (max: number) => string;
  GLOBAL_BANNER_COUNTDOWN_TIME_LEFT: (formattedTime: string) => string;
}

export const DEFAULT_MANA_I18N: ManaI18nStrings = {
  CANCEL: "Cancel",
  BACK: "Back",
  NEXT: "Next",
  SUBMIT: "Submit",
  SPINNER_LOADING_LABEL: "Loading",
  BUTTON_LOADING_STARTED_LABEL: "Loading",
  BUTTON_LOADING_FINISHED_LABEL: "Loading",
  CLOSE_BUTTON_LABEL: "Close",
  DISMISS_BUTTON_LABEL: "Dismiss",
  PLAY_BUTTON_LABEL: "Play",
  PAUSE_BUTTON_LABEL: "Pause",
  NEW: "New",
  BETA: "Beta",
  EARLY_ACCESS: "Early Access",
  BILLING_TRIAL_FREE_TRIAL_TEXT: "Free Trial",
  MODAL_DONT_SHOW_AGAIN: "Don't show again",
  SEARCH: "Search",
  AUTOCOMPLETE_NO_RESULTS_HEADER: "Nope!",
  AUTOCOMPLETE_NO_RESULTS_BODY: "Did you make a typo?",
  LISTBOX_EMPTY_STATE: "No items to show",
  LISTBOX_EMPTY_STATE_WITH_QUERY: (query) => `No results for \u2018${query}\u2019`,
  KEY_CTRL_A11Y_LABEL: "Ctrl",
  KEY_CMD_A11Y_LABEL: "Cmd",
  KEY_ALT_A11Y_LABEL: "Alt",
  KEY_OPTION_A11Y_LABEL: "Option",
  KEY_SHIFT_A11Y_LABEL: "Shift",
  KEY_UP_A11Y_LABEL: "Up",
  KEY_DOWN_A11Y_LABEL: "Down",
  KEY_LEFT_A11Y_LABEL: "Left",
  KEY_RIGHT_A11Y_LABEL: "Right",
  KEY_PAGEUP: "Page Up",
  KEY_PAGEDOWN: "Page Down",
  KEY_ANY: "Any",
  KEY_ENTER: "Enter",
  KEY_ENTER_A11Y_LABEL: "Enter",
  KEY_RETURN_A11Y_LABEL: "Return",
  KEY_ESCAPE: "Escape",
  KEY_ESCAPE_A11Y_LABEL: "Escape",
  KEY_BACKSPACE: "Backspace",
  KEY_BACKSPACE_A11Y_LABEL: "Backspace",
  KEY_DELETE_A11Y_LABEL: "Delete",
  KEY_SHIFT: "Shift",
  DATE_INPUT_OPEN_CALENDAR_LABEL: "Open calendar",
  CALENDAR_PREVIOUS_MONTH_LABEL: "Previous month",
  CALENDAR_NEXT_MONTH_LABEL: "Next month",
  INLINE_NOTICE_GENERIC_ERROR: "Something went wrong. Please try again later.",
  FEEDBACK_CRITICAL_ICON_A11Y_LABEL: "Error",
  FEEDBACK_WARNING_ICON_A11Y_LABEL: "Warning",
  FEEDBACK_INFO_ICON_A11Y_LABEL: "Info",
  FEEDBACK_POSITIVE_ICON_A11Y_LABEL: "Success",
  STEP_INDICATOR: (current, total) => `Step ${current} of ${total}`,
  SELECT_PLACEHOLDER: "Select...",
  CLEAR_SELECTION: "Clear",
  SELECTED_TAGS_HEADING: "Selected",
  PRESS_DELETE_TO_REMOVE_TAG: "Press Delete to remove tag",
  PERCENT_COMPLETE: (percent) => `${percent} percent complete`,
  TEXT_INPUT_CLEAR: "Clear",
  TEXT_INPUT_VIEW_PASSWORD: "View Password",
  TEXT_INPUT_HIDE_PASSWORD: "Hide Password",
  TEXT_INPUT_PASSWORD_VISIBLE: "Password is visible.",
  TEXT_INPUT_PASSWORD_HIDDEN: "Password is hidden.",
  CHARACTER_COUNT_LIMIT_REACHED: "Character limit reached",
  CHARACTER_COUNT_A11Y_LABEL: (remaining) => `${remaining} characters remaining`,
  MINIMUM_LENGTH_ERROR: (min) => `Must be at least ${min} characters`,
  MAXIMUM_LENGTH_ERROR: (max) => `Must be at most ${max} characters`,
  MINIMUM_VALUE_ERROR: (min) => `Must be at least ${min}`,
  MAXIMUM_VALUE_ERROR: (max) => `Must be at most ${max}`,
  GLOBAL_BANNER_COUNTDOWN_TIME_LEFT: (formattedTime) => `${formattedTime} left`,
};
