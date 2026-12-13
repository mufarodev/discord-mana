import { defineComponent, h } from "vue";
import { registerManaElements, type MANA_ELEMENTS } from "@mana/elements";

function component(name: string, tag: keyof typeof MANA_ELEMENTS) {
  return defineComponent({
    name,
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      registerManaElements();
      return () => {
        const bindings: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(attrs)) {
          if (/^on[A-Z]/.test(key) || key === "style" || key === "class") {
            bindings[key] = value;
          } else {
            const attr = key.replace(/[A-Z]/g, letter => "-" + letter.toLowerCase());
            bindings["^" + attr] = typeof value === "boolean" && !attr.startsWith("aria-")
              ? (value ? "" : null)
              : value && typeof value === "object" ? JSON.stringify(value) : value;
          }
        }
        return h(tag, bindings, slots.default?.());
      };
    },
  });
}

export const ManaProvider = component("ManaProvider", "mana-provider");
export const Text = component("Text", "mana-text");
export const Heading = component("Heading", "mana-heading");
export const Badge = component("Badge", "mana-badge");
export const Chip = component("Chip", "mana-chip");
export const IndicatorDot = component("IndicatorDot", "mana-indicator-dot");
export const Stack = component("Stack", "mana-stack");
export const Gradient = component("Gradient", "mana-gradient");
export const Graphic = component("Graphic", "mana-graphic");
export const Field = component("Field", "mana-field");
export const FieldSet = component("FieldSet", "mana-fieldset");
export const HiddenVisually = component("HiddenVisually", "mana-hidden-visually");
export const Button = component("Button", "mana-button");
export const ButtonGroup = component("ButtonGroup", "mana-button-group");
export const TextButton = component("TextButton", "mana-text-button");
export const ToggleButton = component("ToggleButton", "mana-toggle-button");
export const ToggleIconButton = component("ToggleIconButton", "mana-toggle-icon-button");
export const IconButton = component("IconButton", "mana-icon-button");
export const CloseButton = component("CloseButton", "mana-close-button");
export const Toolbar = component("Toolbar", "mana-toolbar");
export const ToolbarGroup = component("ToolbarGroup", "mana-toolbar-group");
export const ToolbarSeparator = component("ToolbarSeparator", "mana-toolbar-separator");
export const Checkbox = component("Checkbox", "mana-checkbox");
export const CheckboxGroup = component("CheckboxGroup", "mana-checkbox-group");
export const RadioGroup = component("RadioGroup", "mana-radio-group");
export const Switch = component("Switch", "mana-switch");
export const TextInput = component("TextInput", "mana-text-input");
export const TextArea = component("TextArea", "mana-text-area");
export const SearchBar = component("SearchBar", "mana-search-bar");
export const NumberInput = component("NumberInput", "mana-number-input");
export const Slider = component("Slider", "mana-slider");
export const Tag = component("Tag", "mana-tag");
export const TagGroup = component("TagGroup", "mana-tag-group");
export const ListBox = component("ListBox", "mana-listbox");
export const Select = component("Select", "mana-select");
export const ComboBox = component("ComboBox", "mana-combobox");
export const Tabs = component("Tabs", "mana-tabs");
export const Calendar = component("Calendar", "mana-calendar");
export const RangeCalendar = component("RangeCalendar", "mana-range-calendar");
export const DatePicker = component("DatePicker", "mana-date-picker");
export const Modal = component("Modal", "mana-modal");
export const ConfirmModal = component("ConfirmModal", "mana-confirm-modal");
export const LayerModal = component("LayerModal", "mana-layer-modal");
export const Popover = component("Popover", "mana-popover");
export const Tooltip = component("Tooltip", "mana-tooltip");
export const GlobalBanner = component("GlobalBanner", "mana-global-banner");
export const InlineNotice = component("InlineNotice", "mana-inline-notice");
export const Countdown = component("Countdown", "mana-countdown");
export const ProgressBar = component("ProgressBar", "mana-progress-bar");
export const Toast = component("Toast", "mana-toast");
export const ToastContainer = component("ToastContainer", "mana-toast-container");
export const Spinner = component("Spinner", "mana-spinner");
export const Divider = component("Divider", "mana-divider");
export const Card = component("Card", "mana-card");
export const Anchor = component("Anchor", "mana-anchor");
export const NumberBadge = component("NumberBadge", "mana-number-badge");
export const ProgressCircle = component("ProgressCircle", "mana-progress-circle");
export const Scroller = component("Scroller", "mana-scroller");
export const Table = component("Table", "mana-table");
export const Menu = component("Menu", "mana-menu");
export const AppShell = component("AppShell", "mana-app-shell");
export const AppTopBar = component("AppTopBar", "mana-app-top-bar");
export const AppStatusBar = component("AppStatusBar", "mana-app-status-bar");
export const AppSidebar = component("AppSidebar", "mana-app-sidebar");
export const HeaderBar = component("HeaderBar", "mana-header-bar");
export const GuildRail = component("GuildRail", "mana-guild-rail");
export const ChannelSidebar = component("ChannelSidebar", "mana-channel-sidebar");
export const UserDock = component("UserDock", "mana-user-dock");
export const MemberList = component("MemberList", "mana-member-list");
export const AppTag = component("AppTag", "mana-app-tag");
export const ServerTag = component("ServerTag", "mana-server-tag");
export const MessageDivider = component("MessageDivider", "mana-message-divider");
export const MessageList = component("MessageList", "mana-message-list");
export const Message = component("Message", "mana-message");
export const MessageComposer = component("MessageComposer", "mana-message-composer");
export const Embed = component("Embed", "mana-embed");
export const SettingsModal = component("SettingsModal", "mana-settings-modal");
export const DragHandle = component("DragHandle", "mana-drag-handle");
export const BottomSheet = component("BottomSheet", "mana-bottom-sheet");
export const ActionSheet = component("ActionSheet", "mana-action-sheet");
export const TableRowGroup = component("TableRowGroup", "mana-table-row-group");
export const TableRow = component("TableRow", "mana-table-row");
export const SegmentedControl = component("SegmentedControl", "mana-segmented-control");
export const Fab = component("Fab", "mana-fab");
export const TwinButtons = component("TwinButtons", "mana-twin-buttons");
export const NavigatorHeader = component("NavigatorHeader", "mana-navigator-header");
export const BottomTabBar = component("BottomTabBar", "mana-bottom-tab-bar");
export const AlertModal = component("AlertModal", "mana-alert-modal");
export const StepModal = component("StepModal", "mana-step-modal");
export const Coachmark = component("Coachmark", "mana-coachmark");
export const SplitTextInput = component("SplitTextInput", "mana-split-text-input");
export const AvatarPile = component("AvatarPile", "mana-avatar-pile");
export const MobileChatInput = component("MobileChatInput", "mana-mobile-chat-input");
export const MobileDrawer = component("MobileDrawer", "mana-mobile-drawer");
export const NavigationStack = component("NavigationStack", "mana-navigation-stack");
export const NavigatorScreen = component("NavigatorScreen", "mana-navigator-screen");
