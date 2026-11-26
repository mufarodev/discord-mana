import React, { useState } from "react";
import { buildCanaryCollections } from "./canary-collections";
import { MissingComponentCard } from "./MissingComponentCard";
import { IconGallery } from "./IconGallery";
import { TYPOGRAPHY_VARIANTS, type TextVariant } from "@mana/tokens";
import {
  Badge,
  BaseModal,
  BaseRadioGroup,
  Button,
  ButtonGroup,
  Calendar,
  Checkbox,
  CheckboxGroup,
  Chip,
  ComboBox,
  ConfirmModal,
  Countdown,
  DatePicker,
  DateRangePicker,
  EditableText,
  ExpressiveModal,
  Field,
  FieldSet,
  GlobalBanner,
  Heading,
  IconButton,
  IndicatorDot,
  InlineNotice,
  LayerModal,
  ListBox,
  MicrophoneIcon,
  MicrophoneSlashIcon,
  MiniPremiumTooltip,
  Modal,
  MultiStepModal,
  MultiStepPopover,
  NumberInput,
  Popover,
  popToast,
  ProgressBar,
  RangeCalendar,
  RichTooltip,
  SearchBar,
  SearchableSelect,
  Select,
  SettingsIcon,
  showToast,
  Slider,
  Stack,
  StarIcon,
  Switch,
  Tabs,
  TagGroup,
  Text,
  TextArea,
  TextButton,
  TextInput,
  ToggleButton,
  ToggleIconButton,
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
  Tooltip,
  VoidConfirmModal,
  type BadgeVariant,
  type ButtonVariant,
  type ChipVariant,
} from "@mana/react";

export type ControlDef =
  | { type: "select"; label: string; defaultValue: string; options: Array<{ label: string; value: string }>; hint?: string }
  | { type: "boolean"; label: string; defaultValue: boolean; hint?: string }
  | { type: "text"; label: string; defaultValue: string; hint?: string }
  | { type: "number"; label: string; defaultValue: number; minValue?: number; maxValue?: number; hint?: string }
  | { type: "slider"; label: string; defaultValue: number; minValue: number; maxValue: number; markers?: number[]; hint?: string }
  | { type: "color"; label: string; defaultValue: string; hint?: string };

export interface PlaygroundStory {
  id: string;
  name: string;
  docs?: string;
  missing?: boolean;
  controls?: Record<string, ControlDef>;
  component: React.ComponentType<Record<string, any>>;
}

export interface PlaygroundGroup {
  title: string;
  stories: PlaygroundStory[];
}

export interface PlaygroundCollection {
  id: string;
  name: string;
  deprecationNotice?: string;
  groups: PlaygroundGroup[];
}

function missingStory(id: string, name: string, sourceChunk: string, note?: string): PlaygroundStory {
  return {
    id,
    name,
    missing: true,
    component: () => <MissingComponentCard name={name} sourceChunk={sourceChunk} note={note} />,
  };
}

const SAMPLE_OPTIONS = [
  { id: "1", value: "react", label: "React", group: "Frameworks" },
  { id: "2", value: "vue", label: "Vue", group: "Frameworks" },
  { id: "3", value: "svelte", label: "Svelte", group: "Frameworks" },
  { id: "4", value: "solid", label: "SolidJS", group: "Frameworks" },
];

const ICONS_COLLECTION: PlaygroundCollection = {
  id: "icons",
  name: "Icons",
  groups: [
    {
      title: "Icons",
      stories: [
        {
          id: "icon-gallery",
          name: "All Icons",
          controls: {
            size: {
              type: "select",
              label: "Size",
              defaultValue: "md",
              options: ["xxs", "xs", "sm", "md", "lg"].map((v) => ({ label: v, value: v })),
            },
            color: {
              type: "select",
              label: "Color",
              defaultValue: "text-default",
              options: ["text-default", "text-strong", "text-muted", "text-brand", "text-feedback-critical", "text-feedback-positive"].map((v) => ({ label: v, value: v })),
            },
          },
          component: IconGallery,
        },
      ],
    },
  ],
};

/**
 * Exact 1:1 collection, group, and story hierarchy from Discord Canary
 * chunks/2020.js (Mana + Void) and chunks/944771.js (all other Canary collections).
 */
export const PLAYGROUND_COLLECTIONS: PlaygroundCollection[] = [
  {
    id: "mana",
    name: "Mana",
    groups: [
      /* 1. Text */
      {
        title: "Text",
        stories: [
          {
            id: "text",
            name: "Text",
            controls: {
              variant: {
                type: "select",
                label: "Variant",
                defaultValue: "body-md/normal",
                options: TYPOGRAPHY_VARIANTS.map((v) => ({ label: v, value: v })),
              },
              color: {
                type: "select",
                label: "Color",
                defaultValue: "text-default",
                options: [
                  "text-default",
                  "text-strong",
                  "text-subtle",
                  "text-muted",
                  "text-brand",
                  "text-feedback-critical",
                  "text-feedback-positive",
                  "text-feedback-warning",
                ].map((c) => ({ label: c, value: c })),
              },
              children: { type: "text", label: "Text", defaultValue: "Hello, world!" },
              tabularNumbers: { type: "boolean", label: "Tabular Numbers", defaultValue: false },
              scaleFontToUserSetting: { type: "boolean", label: "Scale Font (rem)", defaultValue: false },
            },
            component: (p) => (
              <Text
                variant={p.variant as TextVariant}
                color={p.color}
                tabularNumbers={p.tabularNumbers}
                scaleFontToUserSetting={p.scaleFontToUserSetting}
              >
                {p.children}
              </Text>
            ),
          },
          {
            id: "text-scales",
            name: "Typography Scales",
            controls: { children: { type: "text", label: "Text", defaultValue: "Hello, world!" } },
            component: (p) => (
              <Stack gap={12}>
                {TYPOGRAPHY_VARIANTS.map((v) => (
                  <Stack key={v} gap={4}>
                    <Text variant={v}>{p.children}</Text>
                    <Text variant="body-xs/normal" color="text-subtle">
                      {v}
                    </Text>
                  </Stack>
                ))}
              </Stack>
            ),
          },
        ],
      },
      /* 2. Badges */
      {
        title: "Badges",
        stories: [
          {
            id: "badge",
            name: "Badge",
            controls: {
              type: {
                type: "select",
                label: "Type",
                defaultValue: "new",
                options: [
                  { label: "New", value: "new" },
                  { label: "Beta", value: "beta" },
                  { label: "Early Access", value: "early_access" },
                  { label: "Free Trial", value: "free_trial" },
                ],
              },
              variant: {
                type: "select",
                label: "Variant",
                defaultValue: "secondary",
                options: [
                  "secondary",
                  "primary",
                  "expressive",
                  "warning",
                  "critical",
                  "success",
                  "notification",
                  "premium",
                  "inverted",
                  "rarity-common",
                  "rarity-rare",
                  "rarity-epic",
                  "rarity-mythic",
                ].map((v) => ({ label: v, value: v })),
              },
              showIcon: { type: "boolean", label: "Icon", defaultValue: false },
            },
            component: (p) => (
              <Badge type={p.type} variant={p.variant as BadgeVariant} icon={p.showIcon ? StarIcon : undefined} />
            ),
          },
          {
            id: "chip",
            name: "Chip",
            controls: {
              text: { type: "text", label: "Text", defaultValue: "Chip" },
              variant: {
                type: "select",
                label: "Variant",
                defaultValue: "grayLight",
                options: [
                  "blurpleLight",
                  "blurpleDark",
                  "greenLight",
                  "greenDark",
                  "orangeLight",
                  "yellowLight",
                  "redLight",
                  "redDark",
                  "grayLight",
                  "grayMedium",
                  "grayDark",
                ].map((v) => ({ label: v, value: v })),
              },
            },
            component: (p) => <Chip text={p.text} variant={p.variant as ChipVariant} />,
          },
        ],
      },
      /* 3. Indicator Dot */
      {
        title: "Indicator Dot",
        stories: [
          {
            id: "indicator-dot",
            name: "Indicator Dot",
            controls: {
              variant: {
                type: "select",
                label: "Variant",
                defaultValue: "primary",
                options: ["primary", "notification", "neutral", "active"].map((v) => ({ label: v, value: v })),
              },
              size: {
                type: "select",
                label: "Size",
                defaultValue: "md",
                options: ["xs", "sm", "md", "lg"].map((v) => ({ label: v, value: v })),
              },
              cutout: { type: "boolean", label: "Cutout (base-lower)", defaultValue: false },
            },
            component: (p) => (
              <IndicatorDot
                variant={p.variant}
                size={p.size}
                cutout={p.cutout ? "base-lower" : undefined}
                aria-label="Indicator"
              />
            ),
          },
          {
            id: "indicator-dot-all",
            name: "Indicator Dot (All)",
            component: () => (
              <Stack gap={12}>
                {(["primary", "notification", "neutral", "active"] as const).map((variant) => (
                  <Stack key={variant} direction="horizontal" gap={12} align="center">
                    <Text variant="body-sm/medium" style={{ width: 96 }}>
                      {variant}
                    </Text>
                    {(["xs", "sm", "md", "lg"] as const).map((size) => (
                      <IndicatorDot key={size} variant={variant} size={size} aria-label={`${variant} ${size}`} />
                    ))}
                  </Stack>
                ))}
              </Stack>
            ),
          },
        ],
      },
      /* 4. Buttons */
      {
        title: "Buttons",
        stories: [
          {
            id: "button",
            name: "Button",
            controls: {
              text: { type: "text", label: "Text", defaultValue: "Button" },
              variant: {
                type: "select",
                label: "Variant",
                defaultValue: "primary",
                options: [
                  "primary",
                  "secondary",
                  "critical-primary",
                  "critical-secondary",
                  "active",
                  "overlay-primary",
                  "overlay-secondary",
                  "expressive",
                ].map((v) => ({ label: v, value: v })),
              },
              size: {
                type: "select",
                label: "Size",
                defaultValue: "md",
                options: ["xs", "sm", "md"].map((v) => ({ label: v, value: v })),
              },
              loading: { type: "boolean", label: "Loading", defaultValue: false },
              disabled: { type: "boolean", label: "Disabled", defaultValue: false },
              fullWidth: { type: "boolean", label: "Full Width", defaultValue: false },
              rounded: { type: "boolean", label: "Rounded", defaultValue: false },
              showIcon: { type: "boolean", label: "Icon", defaultValue: false },
            },
            component: (p) => (
              <Button
                text={p.text}
                variant={p.variant as ButtonVariant}
                size={p.size}
                loading={p.loading}
                disabled={p.disabled}
                fullWidth={p.fullWidth}
                rounded={p.rounded}
                icon={p.showIcon ? StarIcon : undefined}
              />
            ),
          },
          {
            id: "icon-button",
            name: "IconButton",
            controls: {
              size: {
                type: "select",
                label: "Size",
                defaultValue: "md",
                options: ["xs", "sm", "md"].map((v) => ({ label: v, value: v })),
              },
              disabled: { type: "boolean", label: "Disabled", defaultValue: false },
            },
            component: (p) => (
              <IconButton aria-label="Settings" size={p.size} disabled={p.disabled} icon={<SettingsIcon size="sm" />} />
            ),
          },
          {
            id: "toggle-button",
            name: "ToggleButton",
            controls: {
              text: { type: "text", label: "Text", defaultValue: "Toggle" },
              size: {
                type: "select",
                label: "Size",
                defaultValue: "md",
                options: ["sm", "md"].map((v) => ({ label: v, value: v })),
              },
              disabled: { type: "boolean", label: "Disabled", defaultValue: false },
            },
            component: function ToggleStory(p) {
              const [pressed, setPressed] = useState(false);
              return (
                <ToggleButton
                  pressed={pressed}
                  text={p.text}
                  size={p.size}
                  disabled={p.disabled}
                  onClick={() => setPressed((v) => !v)}
                />
              );
            },
          },
          {
            id: "toggle-icon-button",
            name: "ToggleIconButton",
            controls: {
              variant: {
                type: "select",
                label: "Variant",
                defaultValue: "default",
                options: ["default", "critical", "icon-only"].map((v) => ({ label: v, value: v })),
              },
              size: {
                type: "select",
                label: "Size",
                defaultValue: "md",
                options: ["sm", "md"].map((v) => ({ label: v, value: v })),
              },
              disabled: { type: "boolean", label: "Disabled", defaultValue: false },
            },
            component: function ToggleIconStory(p) {
              const [pressed, setPressed] = useState(false);
              return (
                <ToggleIconButton
                  aria-label="Toggle Mute"
                  variant={p.variant}
                  size={p.size}
                  disabled={p.disabled}
                  pressed={pressed}
                  icon={<MicrophoneIcon size="sm" />}
                  selectedIcon={<MicrophoneSlashIcon size="sm" />}
                  onClick={() => setPressed((v) => !v)}
                />
              );
            },
          },
          {
            id: "text-button",
            name: "TextButton",
            controls: {
              text: { type: "text", label: "Text", defaultValue: "Text Button" },
              variant: {
                type: "select",
                label: "Variant",
                defaultValue: "primary",
                options: ["primary", "secondary", "always-white", "critical"].map((v) => ({ label: v, value: v })),
              },
              disabled: { type: "boolean", label: "Disabled", defaultValue: false },
            },
            component: (p) => <TextButton text={p.text} variant={p.variant} disabled={p.disabled} />,
          },
          {
            id: "button-group",
            name: "ButtonGroup",
            controls: {
              size: {
                type: "select",
                label: "Size",
                defaultValue: "md",
                options: ["xs", "sm", "md"].map((v) => ({ label: v, value: v })),
              },
              direction: {
                type: "select",
                label: "Direction",
                defaultValue: "horizontal",
                options: ["horizontal", "vertical"].map((v) => ({ label: v, value: v })),
              },
              fullWidth: { type: "boolean", label: "Full Width", defaultValue: false },
            },
            component: (p) => (
              <ButtonGroup size={p.size} direction={p.direction} fullWidth={p.fullWidth}>
                <Button variant="secondary" text="Cancel" />
                <Button variant="primary" text="Save" />
              </ButtonGroup>
            ),
          },
        ],
      },
      /* 5. Toolbar */
      {
        title: "Toolbar",
        stories: [
          {
            id: "toolbar",
            name: "Toolbar",
            component: function ToolbarStory() {
              const [muted, setMuted] = useState(false);
              return (
                <Toolbar aria-label="Message actions">
                  <ToolbarGroup aria-label="Response actions">
                    <Button size="sm" variant="secondary" text="Reply" />
                    <IconButton size="sm" aria-label="Settings" icon={<SettingsIcon size="sm" />} />
                  </ToolbarGroup>
                  <ToolbarSeparator />
                  <ToolbarGroup aria-label="Voice">
                    <ToggleIconButton
                      size="sm"
                      aria-label={muted ? "Unmute" : "Mute"}
                      pressed={muted}
                      icon={<MicrophoneIcon size="sm" />}
                      selectedIcon={<MicrophoneSlashIcon size="sm" />}
                      onClick={() => setMuted((m) => !m)}
                    />
                  </ToolbarGroup>
                </Toolbar>
              );
            },
          },
        ],
      },
      /* 6. Calendar */
      { title: "Calendar", stories: [{ id: "calendar", name: "Calendar", component: () => <Calendar /> }] },
      /* 7. Checkbox */
      {
        title: "Checkbox",
        stories: [
          {
            id: "checkbox",
            name: "Checkbox",
            controls: {
              label: { type: "text", label: "Label", defaultValue: "Checkbox label" },
              description: { type: "text", label: "Description", defaultValue: "Helper description text" },
              disabled: { type: "boolean", label: "Disabled", defaultValue: false },
            },
            component: function CheckboxStory(p) {
              const [checked, setChecked] = useState(false);
              return (
                <Checkbox
                  label={p.label}
                  description={p.description}
                  disabled={p.disabled}
                  checked={checked}
                  onChange={setChecked}
                />
              );
            },
          },
        ],
      },
      /* 8. CheckboxGroup */
      {
        title: "CheckboxGroup",
        stories: [
          {
            id: "checkboxgroup",
            name: "CheckboxGroup",
            controls: {
              label: { type: "text", label: "Label", defaultValue: "Select options" },
              disabled: { type: "boolean", label: "Disabled", defaultValue: false },
            },
            component: (p) => (
              <CheckboxGroup
                label={p.label}
                disabled={p.disabled}
                defaultSelectedValues={["a"]}
                options={[
                  { value: "a", label: "Option A", description: "First option" },
                  { value: "b", label: "Option B", description: "Second option" },
                ]}
              />
            ),
          },
        ],
      },
      /* 9. DatePicker */
      { title: "DatePicker", stories: [{ id: "date-picker", name: "DatePicker", component: () => <DatePicker label="Date" /> }] },
      /* 10. DateRangePicker */
      { title: "DateRangePicker", stories: [{ id: "date-range-picker", name: "DateRangePicker", component: () => <DateRangePicker label="Date Range" /> }] },
      /* 11. RadioGroup */
      {
        title: "RadioGroup",
        stories: [
          {
            id: "radiogroup",
            name: "RadioGroup",
            controls: {
              label: { type: "text", label: "Label", defaultValue: "Notification Settings" },
              disabled: { type: "boolean", label: "Disabled", defaultValue: false },
            },
            component: (p) => (
              <BaseRadioGroup
                label={p.label}
                disabled={p.disabled}
                defaultValue="mentions"
                options={[
                  { value: "all", name: "All messages", desc: "Notify for every message" },
                  { value: "mentions", name: "Only @mentions", desc: "Notify only on mentions" },
                  { value: "none", name: "Nothing", desc: "Mute all notifications" },
                ]}
              />
            ),
          },
        ],
      },
      /* 12. RangeCalendar */
      {
        title: "RangeCalendar",
        stories: [
          {
            id: "range-calendar",
            name: "RangeCalendar",
            controls: {
              visibleMonths: {
                type: "select",
                label: "Visible Months",
                defaultValue: "2",
                options: [
                  { label: "1", value: "1" },
                  { label: "2", value: "2" },
                ],
              },
            },
            component: (p) => <RangeCalendar visibleMonths={Number(p.visibleMonths) as 1 | 2} />,
          },
        ],
      },
      /* 13. Switch */
      {
        title: "Switch",
        stories: [
          {
            id: "switch",
            name: "Switch",
            controls: {
              label: { type: "text", label: "Label", defaultValue: "Switch" },
              description: { type: "text", label: "Description", defaultValue: "Toggle this setting" },
              hasIcon: { type: "boolean", label: "Has Icon", defaultValue: true },
              disabled: { type: "boolean", label: "Disabled", defaultValue: false },
            },
            component: function SwitchStory(p) {
              const [checked, setChecked] = useState(true);
              return (
                <Switch
                  label={p.label}
                  description={p.description}
                  hasIcon={p.hasIcon}
                  disabled={p.disabled}
                  checked={checked}
                  onChange={setChecked}
                />
              );
            },
          },
        ],
      },
      /* 14. Modal */
      {
        title: "Modal",
        stories: [
          {
            id: "modal",
            name: "Modal",
            controls: {
              size: {
                type: "select",
                label: "Size",
                defaultValue: "md",
                options: ["sm", "md", "lg", "xl", "xxl"].map((v) => ({ label: v, value: v })),
              },
              title: { type: "text", label: "Title", defaultValue: "Modal Title" },
              subtitle: { type: "text", label: "Subtitle", defaultValue: "Modal subtitle" },
              showInput: { type: "boolean", label: "Show Input", defaultValue: false },
              showPreview: { type: "boolean", label: "Show Preview", defaultValue: false },
              dismissable: { type: "boolean", label: "Dismissable", defaultValue: true },
            },
            component: function ModalStory(p) {
              const [open, setOpen] = useState(false);
              return (
                <Stack gap={16} align="center">
                  <Text variant="body-md/normal">Click the button below to open the modal</Text>
                  <Button text="Open Modal" onClick={() => setOpen(true)} />
                  <Modal
                    open={open}
                    size={p.size}
                    title={p.title}
                    subtitle={p.subtitle}
                    dismissable={p.dismissable}
                    input={p.showInput ? <SearchBar placeholder="Search..." /> : undefined}
                    preview={
                      p.showPreview ? (
                        <Stack gap={8}>
                          <Text variant="body-lg/semibold">Preview Content</Text>
                          <Text variant="body-md/normal" color="text-subtle">
                            This is preview content that appears in the modal footer.
                          </Text>
                        </Stack>
                      ) : undefined
                    }
                    onClose={() => setOpen(false)}
                    actions={[
                      { text: "Cancel", variant: "secondary", onClick: () => setOpen(false) },
                      { text: "Submit", variant: "primary", onClick: () => setOpen(false) },
                    ]}
                  >
                    <Stack gap={16}>
                      <Select
                        label="Example Select"
                        selectionMode="multiple"
                        options={[
                          { id: "1", value: "option1", label: "Option 1" },
                          { id: "2", value: "option2", label: "Option 2" },
                          { id: "3", value: "option3", label: "Option 3" },
                          { id: "4", value: "option4", label: "Option 4" },
                          { id: "5", value: "option5", label: "Option 5" },
                        ]}
                      />
                      <Text variant="body-md/normal" color="text-subtle">
                        Modal body content sits inside the scrollable main region with exact Canary padding.
                      </Text>
                    </Stack>
                  </Modal>
                </Stack>
              );
            },
          },
          {
            id: "confirm-modal",
            name: "ConfirmModal [Alpha]",
            controls: {
              variant: {
                type: "select",
                label: "Variant",
                defaultValue: "critical",
                options: ["critical", "primary"].map((v) => ({ label: v, value: v })),
              },
              showCheckbox: { type: "boolean", label: "Show Checkbox", defaultValue: false },
            },
            component: function ConfirmStory(p) {
              const [open, setOpen] = useState(false);
              return (
                <>
                  <Button variant="critical-primary" text="Open ConfirmModal" onClick={() => setOpen(true)} />
                  <ConfirmModal
                    open={open}
                    title="Confirm Action"
                    subtitle="This action cannot be undone."
                    confirmText="Delete"
                    variant={p.variant}
                    checkboxProps={p.showCheckbox ? { label: "Don't show again" } : undefined}
                    onClose={() => setOpen(false)}
                  >
                    Are you sure you want to continue?
                  </ConfirmModal>
                </>
              );
            },
          },
          {
            id: "expressive-modal",
            name: "ExpressiveModal",
            controls: {
              gradientColor: {
                type: "select",
                label: "Gradient",
                defaultValue: "purple",
                options: ["purple", "blue", "green", "pink", "nitro-pink", "nitro-green"].map((v) => ({ label: v, value: v })),
              },
              title: { type: "text", label: "Title", defaultValue: "Expressive Modal" },
              subtitle: { type: "text", label: "Subtitle", defaultValue: "Centered header with gradient and large padding." },
            },
            component: function ExpressiveStory(p) {
              const [open, setOpen] = useState(false);
              return (
                <>
                  <Button variant="expressive" text="Open ExpressiveModal" onClick={() => setOpen(true)} />
                  <ExpressiveModal
                    open={open}
                    title={p.title}
                    subtitle={p.subtitle}
                    badge="new"
                    gradientColor={p.gradientColor}
                    onClose={() => setOpen(false)}
                    actions={[
                      { text: "Not Now", variant: "secondary", onClick: () => setOpen(false) },
                      { text: "Got it", variant: "expressive", onClick: () => setOpen(false) },
                    ]}
                  >
                    Expressive modal body content.
                  </ExpressiveModal>
                </>
              );
            },
          },
          missingStory("dynamic-graphic-modal", "Dynamic Graphic Modal", "chunks/2020.js", "Requires Discord dynamic Rive/Lottie asset registry."),
          {
            id: "layer-modal",
            name: "LayerModal",
            component: function LayerModalStory() {
              const [open, setOpen] = useState(false);
              return (
                <>
                  <Button variant="secondary" text="Open LayerModal" onClick={() => setOpen(true)} />
                  <LayerModal open={open} aria-label="Layer Modal" onClose={() => setOpen(false)}>
                    <div style={{ padding: 24 }}>
                      <Stack gap={12}>
                        <Heading variant="heading-lg/semibold">Layer Modal</Heading>
                        <Button text="Close" onClick={() => setOpen(false)} />
                      </Stack>
                    </div>
                  </LayerModal>
                </>
              );
            },
          },
          {
            id: "multi-step-modal",
            name: "MultiStepModal [Alpha]",
            component: function MultiStepStory() {
              const [open, setOpen] = useState(false);
              return (
                <>
                  <Button text="Open MultiStepModal" onClick={() => setOpen(true)} />
                  <MultiStepModal
                    open={open}
                    onClose={() => setOpen(false)}
                    steps={[
                      { title: "Step 1", body: <Text variant="body-sm/normal">First step content.</Text> },
                      { title: "Step 2", body: <Text variant="body-sm/normal">Second step content.</Text> },
                    ]}
                  />
                </>
              );
            },
          },
          {
            id: "base-modal",
            name: "BaseModal",
            component: function BaseModalStory() {
              const [open, setOpen] = useState(false);
              return (
                <>
                  <Button variant="secondary" text="Open BaseModal" onClick={() => setOpen(true)} />
                  <BaseModal open={open} aria-label="Base Modal" onClose={() => setOpen(false)}>
                    <div style={{ padding: 24 }}>
                      <Stack gap={12}>
                        <Heading variant="heading-md/semibold">BaseModal</Heading>
                        <Button text="Close" onClick={() => setOpen(false)} />
                      </Stack>
                    </div>
                  </BaseModal>
                </>
              );
            },
          },
        ],
      },
      /* 15. InlineNotice */
      {
        title: "InlineNotice",
        stories: [
          {
            id: "inline-notice",
            name: "InlineNotice",
            controls: {
              type: {
                type: "select",
                label: "Type",
                defaultValue: "info",
                options: ["info", "success", "warning", "critical"].map((v) => ({ label: v, value: v })),
              },
              title: { type: "text", label: "Title", defaultValue: "Notice Title" },
              message: { type: "text", label: "Message", defaultValue: "This is an inline notice." },
            },
            component: (p) => <InlineNotice type={p.type} title={p.title} message={p.message} />,
          },
        ],
      },
      /* 16. GlobalBanner */
      {
        title: "GlobalBanner",
        stories: [
          {
            id: "global-banner",
            name: "GlobalBanner",
            controls: {
              type: {
                type: "select",
                label: "Type",
                defaultValue: "info",
                options: ["info", "warning", "critical", "connected", "expressive", "nitro"].map((v) => ({ label: v, value: v })),
              },
              title: { type: "text", label: "Title", defaultValue: "Announcement" },
              message: { type: "text", label: "Message", defaultValue: "Global banner message." },
            },
            component: (p) => <GlobalBanner type={p.type} title={p.title} message={p.message} />,
          },
          {
            id: "global-banner-variants",
            name: "Every type, with countdowns",
            component: () => (
              <Stack gap={8}>
                {(["info", "warning", "critical", "connected", "expressive", "nitro"] as const).map((t) => (
                  <GlobalBanner
                    key={t}
                    type={t}
                    title={t}
                    message={`GlobalBanner type="${t}"`}
                    countdown={<Countdown targetTimestamp={Date.now() + 86400_000} />}
                  />
                ))}
              </Stack>
            ),
          },
        ],
      },
      /* 17. Countdown */
      {
        title: "Countdown",
        stories: [
          {
            id: "countdown",
            name: "Countdown",
            controls: {
              variant: {
                type: "select",
                label: "Variant",
                defaultValue: "overlay-secondary",
                options: ["overlay-secondary", "overlay-primary"].map((v) => ({ label: v, value: v })),
              },
              showDays: { type: "boolean", label: "Show Days", defaultValue: true },
              showSeconds: { type: "boolean", label: "Show Seconds", defaultValue: true },
            },
            component: (p) => (
              <Countdown
                targetTimestamp={Date.now() + 172800_000}
                variant={p.variant}
                showDays={p.showDays}
                showSeconds={p.showSeconds}
              />
            ),
          },
        ],
      },
      /* 18. Input Components */
      {
        title: "Input Components",
        stories: [
          {
            id: "text-input",
            name: "TextInput",
            controls: {
              label: { type: "text", label: "Label", defaultValue: "Username" },
              placeholder: { type: "text", label: "Placeholder", defaultValue: "Enter username" },
              size: {
                type: "select",
                label: "Size",
                defaultValue: "md",
                options: ["sm", "md"].map((v) => ({ label: v, value: v })),
              },
              clearable: { type: "boolean", label: "Clearable", defaultValue: true },
              disabled: { type: "boolean", label: "Disabled", defaultValue: false },
            },
            component: (p) => (
              <TextInput
                label={p.label}
                placeholder={p.placeholder}
                size={p.size}
                clearable={p.clearable}
                disabled={p.disabled}
              />
            ),
          },
          { id: "search-bar", name: "SearchBar", component: () => <SearchBar placeholder="Search..." /> },
          { id: "text-area", name: "TextArea", component: () => <TextArea label="Bio" placeholder="Write something..." showCharacterCount maxLength={190} /> },
          {
            id: "editable-text",
            name: "EditableText",
            component: function EditableStory() {
              const [val, setVal] = useState("Editable Text");
              return <EditableText value={val} onChange={setVal} />;
            },
          },
          { id: "number-input", name: "NumberInput", component: () => <NumberInput label="Count" defaultValue={5} min={0} max={50} /> },
        ],
      },
      /* 19. Select */
      {
        title: "Select",
        stories: [
          {
            id: "select",
            name: "Select",
            controls: {
              selectionMode: {
                type: "select",
                label: "Selection Mode",
                defaultValue: "single",
                options: ["single", "multiple"].map((v) => ({ label: v, value: v })),
              },
              clearable: { type: "boolean", label: "Clearable", defaultValue: true },
            },
            component: (p) => (
              <Select label="Select" options={SAMPLE_OPTIONS} selectionMode={p.selectionMode} clearable={p.clearable} />
            ),
          },
          { id: "searchable-select", name: "SearchableSelect", component: () => <SearchableSelect label="SearchableSelect" options={SAMPLE_OPTIONS} clearable /> },
          { id: "combobox", name: "ComboBox", component: () => <ComboBox label="ComboBox" options={SAMPLE_OPTIONS} selectionMode="multiple" clearable /> },
          { id: "listbox", name: "ListBox", component: () => <ListBox items={SAMPLE_OPTIONS} defaultSelectedItems={["react"]} aria-label="ListBox" /> },
        ],
      },
      /* 20. Slider */
      {
        title: "Slider",
        stories: [
          { id: "slider", name: "Slider", component: () => <Slider label="Volume" defaultValue={50} /> },
          { id: "slider-marks", name: "With marks", component: () => <Slider label="Snap Marks" defaultValue={50} marks={[0, 25, 50, 75, 100]} snapToMarks /> },
        ],
      },
      /* 21. Popover */
      {
        title: "Popover",
        stories: [
          {
            id: "popover",
            name: "Popover",
            component: () => (
              <Popover title="Mana Popover" body="Floating UI popover." badge="new" trigger={<Button text="Toggle Popover" />} />
            ),
          },
          missingStory("video-popover", "VideoPopover", "chunks/206248.js", "Requires Discord video player asset pipeline."),
          {
            id: "multi-step-popover",
            name: "MultiStepPopover",
            component: () => (
              <MultiStepPopover
                steps={[
                  { title: "Step 1", body: "First popover step." },
                  { title: "Step 2", body: "Second popover step." },
                ]}
                trigger={<Button text="MultiStep Popover" />}
              />
            ),
          },
        ],
      },
      /* 22. ProgressBar */
      {
        title: "ProgressBar",
        stories: [
          {
            id: "progress-bar",
            name: "ProgressBar",
            controls: {
              value: { type: "slider", label: "Value", defaultValue: 60, minValue: 0, maxValue: 100 },
              size: {
                type: "select",
                label: "Size",
                defaultValue: "md",
                options: ["xs", "sm", "md", "lg"].map((v) => ({ label: v, value: v })),
              },
            },
            component: (p) => <ProgressBar value={p.value} size={p.size} />,
          },
        ],
      },
      /* 23. Toast */
      {
        title: "Toast",
        stories: [
          {
            id: "toast",
            name: "Toast",
            component: () => (
              <ButtonGroup size="sm">
                <Button text="Show Default" onClick={() => showToast({ text: "Default toast" })} />
                <Button text="Show Success" onClick={() => showToast({ text: "Success toast", variant: "success" })} />
                <Button variant="critical-primary" text="Show Critical" onClick={() => showToast({ text: "Critical toast", variant: "critical" })} />
                <Button variant="secondary" text="Pop Toast" onClick={() => popToast()} />
              </ButtonGroup>
            ),
          },
          missingStory("toast-entities", "Toasts with entities", "chunks/994484.js", "Avatar/Guild/Emoji entity toast renderers not yet ported."),
        ],
      },
      /* 24. Tooltip */
      {
        title: "Tooltip",
        stories: [
          {
            id: "tooltip",
            name: "Tooltip",
            component: () => (
              <Tooltip text="Tooltip text" keyboardShortcut="⌘K">
                <Button variant="secondary" text="Hover me" />
              </Tooltip>
            ),
          },
          {
            id: "rich-tooltip",
            name: "RichTooltip",
            component: () => (
              <Stack direction="horizontal" gap={12}>
                <RichTooltip title="Rich Tooltip" body="Detailed tooltip description.">
                  <Button variant="secondary" text="Hover RichTooltip" />
                </RichTooltip>
                <MiniPremiumTooltip eyebrow="Mythic" title="Badge Unlock" body="Unlocked at 100%" rarity="MYTHIC">
                  <Button variant="expressive" text="Hover MiniPremiumTooltip" />
                </MiniPremiumTooltip>
              </Stack>
            ),
          },
        ],
      },
      /* 25. Tabs */
      {
        title: "Tabs",
        stories: [
          {
            id: "tabs",
            name: "Tabs",
            component: () => (
              <Tabs
                items={[
                  { id: "1", label: "Tab 1", panel: <Text variant="body-sm/normal">Tab 1 panel</Text> },
                  { id: "2", label: "Tab 2", count: 4, panel: <Text variant="body-sm/normal">Tab 2 panel</Text> },
                  { id: "3", label: "Tab 3", disabled: true, panel: <Text variant="body-sm/normal">Disabled</Text> },
                ]}
              />
            ),
          },
        ],
      },
      /* 26. TagGroup */
      {
        title: "TagGroup",
        stories: [
          {
            id: "tag-group",
            name: "TagGroup",
            component: function TagStory() {
              const [items, setItems] = useState([
                { id: "1", label: "Mana" },
                { id: "2", label: "Tokens" },
                { id: "3", label: "Canary" },
              ]);
              return (
                <TagGroup
                  label="Tags"
                  selectionMode="multiple"
                  items={items}
                  onRemove={(keys) => setItems((prev) => prev.filter((i) => !keys.has(i.id)))}
                />
              );
            },
          },
          {
            id: "tag-group-links",
            name: "TagGroup links",
            component: () => (
              <TagGroup
                label="Links"
                items={[
                  { id: "1", label: "Discord", href: "#discord" },
                  { id: "2", label: "Mana", href: "#mana" },
                ]}
              />
            ),
          },
        ],
      },
      /* 27. Forms */
      {
        title: "Forms",
        stories: [
          {
            id: "fieldset",
            name: "FieldSet",
            component: () => (
              <FieldSet label="Profile Settings" description="Manage your display name and bio">
                <Field label="Display Name" required helperText="Shown on your profile">
                  <TextInput placeholder="Wumpus" />
                </Field>
              </FieldSet>
            ),
          },
          {
            id: "formcontrol",
            name: "Field",
            component: () => (
              <Field label="Email" description="Used for account recovery" errorMessage="Invalid email address">
                <TextInput placeholder="name@example.com" />
              </Field>
            ),
          },
        ],
      },
      /* 28. FloatingLayer */
      {
        title: "FloatingLayer",
        stories: [
          missingStory("popover-layer", "FloatingLayer", "chunks/508382.js", "FloatingLayer primitive is implemented in @mana/react; interactive positioning demo not yet added."),
        ],
      },
      /* 29. Rive Animations */
      {
        title: "Rive Animations",
        stories: [
          missingStory("rive-all-animations", "All Animations", "chunks/2020.js (788984.js)", "Requires Discord's 27 proprietary .riv animation binary assets."),
        ],
      },
    ],
  },

  /* Collection 2: Void (Deprecated Legacy — exact 12 groups from chunks/2020.js) */
  {
    id: "void",
    name: "Void",
    deprecationNotice: "Void is Discord's deprecated legacy design system. Use Mana components for all new work.",
    groups: [
      { title: "Avatar", stories: [missingStory("avatar", "Avatar", "chunks/2020.js")] },
      {
        title: "Badges",
        stories: [
          missingStory("number-badge", "NumberBadge", "chunks/2020.js"),
          missingStory("icon-badge", "IconBadge", "chunks/2020.js"),
        ],
      },
      { title: "Chip", stories: [missingStory("void-chip", "Chip", "chunks/2020.js")] },
      {
        title: "Form Components",
        stories: [
          missingStory("formnotice", "FormNotice", "chunks/2020.js"),
          missingStory("formtitle", "FormTitle", "chunks/2020.js"),
        ],
      },
      { title: "Menu", stories: [missingStory("menu", "Menu", "chunks/2020.js")] },
      { title: "Notice", stories: [missingStory("notice", "Notice", "chunks/2020.js")] },
      { title: "Slider", stories: [missingStory("void-slider", "Slider", "chunks/2020.js")] },
      { title: "Stacked Avatars", stories: [missingStory("stacked-avatars", "StackedAvatars", "chunks/2020.js")] },
      { title: "Stacked Guild Icons", stories: [missingStory("stacked-guild-icons", "StackedGuildIcons", "chunks/2020.js")] },
      { title: "TabBar", stories: [missingStory("tabbar", "TabBar", "chunks/2020.js")] },
      { title: "Select", stories: [missingStory("void-select", "Select", "chunks/2020.js")] },
      {
        title: "Modals",
        stories: [
          {
            id: "void-confirm-modal",
            name: "VoidConfirmModal",
            component: function VoidConfirmStory() {
              const [open, setOpen] = useState(false);
              return (
                <>
                  <Button variant="critical-secondary" text="Open VoidConfirmModal" onClick={() => setOpen(true)} />
                  <VoidConfirmModal open={open} header="Void Confirm" confirmText="Confirm" onClose={() => setOpen(false)}>
                    <Text variant="body-sm/normal">Legacy VoidConfirmModal compatibility wrapper.</Text>
                  </VoidConfirmModal>
                </>
              );
            },
          },
        ],
      },
    ],
  },

];

/* Remaining Canary collections (chunks/944771.js order), then our own Icons viewer. */
PLAYGROUND_COLLECTIONS.push(...buildCanaryCollections(), ICONS_COLLECTION);
