import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";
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
  ExpressiveModal,
  Field,
  FieldSet,
  GlobalBanner,
  Heading,
  HeadingLevelProvider,
  IndicatorDot,
  InlineNotice,
  LayerModal,
  ListBox,
  ManaProvider,
  MiniPremiumTooltip,
  Modal,
  MultiStepModal,
  Popover,
  popToast,
  ProgressBar,
  RangeCalendar,
  RichTooltip,
  SearchBar,
  Select,
  SelectInputField,
  showToast,
  clearToasts,
  Slider,
  Stack,
  Switch,
  Tabs,
  Tag,
  TagGroup,
  Text,
  TextArea,
  TextButton,
  TextInput,
  ToastContainer,
  ToggleButton,
  ToggleIconButton,
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
  Tooltip,
  VoidConfirmModal,
} from "@mana/react";
import { registerManaElements } from "@mana/elements";

const EXPECTED_DATA_MANA_COMPONENTS = [
  "BaseRadioGroup",
  "button",
  "calendar",
  "checkbox",
  "checkbox-group",
  "combobox",
  "date-picker",
  "date-range-picker",
  "global-banner",
  "layer-modal",
  "listbox",
  "mini-premium-tooltip",
  "modal",
  "popover",
  "range-calendar",
  "select",
  "select-input-field",
  "switch",
  "tabs",
  "tag",
  "tag-group",
  "text-area",
  "text-button",
  "text-input",
  "toggle-button",
  "toggle-icon-button",
  "toolbar",
  "toolbar-group",
  "toolbar-separator",
  "tooltip",
] as const;

describe("Mana Design System — 1:1 Component & Token Verification", () => {
  it("renders all 30 unique data-mana-component attributes from Canary catalog", () => {
    const { container } = render(
      <ManaProvider theme="dark" density="default" highContrast>
        <BaseRadioGroup options={[{ name: "A", value: "a" }]} />
        <Button text="Btn" />
        <Calendar />
        <Checkbox label="Chk" />
        <CheckboxGroup options={[{ value: "x", label: "X" }]} />
        <ComboBox options={[{ id: "1", value: "1", label: "One" }]} />
        <DatePicker />
        <DateRangePicker />
        <GlobalBanner message="Banner" />
        <LayerModal open portal={false} aria-label="LM">
          LM
        </LayerModal>
        <ListBox items={[{ id: "1", value: "1", label: "Item" }]} />
        <MiniPremiumTooltip title="Mythic" shouldShow>
          <span>trigger</span>
        </MiniPremiumTooltip>
        <BaseModal open portal={false} aria-label="M">
          M
        </BaseModal>
        <Popover shouldShow title="Pop" trigger={<span>pop</span>} />
        <RangeCalendar />
        <Select options={[{ id: "1", value: "1", label: "One" }]} />
        <SelectInputField>Val</SelectInputField>
        <Switch label="Sw" />
        <Tabs items={[{ id: "t1", label: "Tab 1", panel: <div>P1</div> }]} />
        <TagGroup items={[{ id: "tg1", label: "Tag 1" }]} />
        <TextArea label="TA" />
        <TextButton text="TB" />
        <TextInput label="TI" />
        <ToggleButton pressed={false} text="TBtn" />
        <ToggleIconButton aria-label="TIB" pressed={false} icon={<span>★</span>} />
        <Toolbar aria-label="TB">
          <ToolbarGroup>
            <Button text="A" />
          </ToolbarGroup>
          <ToolbarSeparator />
        </Toolbar>
        <Tooltip text="Tip" forceOpen>
          <span>tip</span>
        </Tooltip>
      </ManaProvider>,
    );

    const renderedAttrs = new Set(
      Array.from(document.body.querySelectorAll("[data-mana-component]")).map((el) =>
        el.getAttribute("data-mana-component"),
      ),
    );

    for (const expected of EXPECTED_DATA_MANA_COMPONENTS) {
      expect(renderedAttrs.has(expected), `Missing data-mana-component="${expected}"`).toBe(true);
    }
    expect(container.querySelector('[data-theme="dark"][data-high-contrast="true"]')).toBeTruthy();
  });

  it("supports all 11 barrel exports including Modals, Heading/Text, and showToast/popToast", async () => {
    clearToasts();
    const onConfirm = vi.fn();
    render(
      <ManaProvider theme="midnight" density="compact">
        <HeadingLevelProvider forceLevel={7}>
          <Heading variant="heading-lg/semibold">Clamped Heading</Heading>
        </HeadingLevelProvider>
        <Text variant="body-md/medium" scaleFontToUserSetting lineClamp={1}>
          Body Text
        </Text>
        <ButtonGroup>
          <Button text="One" />
          <Button text="Two" />
        </ButtonGroup>
        <Checkbox label="Accept" defaultChecked />
        <Modal open portal={false} title="Standard Modal">
          Body
        </Modal>
        <ExpressiveModal open portal={false} title="Expressive">
          Body
        </ExpressiveModal>
        <ConfirmModal open portal={false} title="Confirm" confirmText="Yes" onConfirm={onConfirm} />
        <VoidConfirmModal open portal={false} header="Void" confirmText="OK" />
        <ToastContainer />
      </ManaProvider>,
    );

    expect(screen.getByText("Clamped Heading").tagName).toBe("H6");
    expect(screen.getByText("Clamped Heading")).toHaveAttribute("data-excessive-heading-level", "7");
    expect(screen.getByText("Body Text")).toHaveAttribute("data-text-variant", "body-md/medium");

    await act(async () => {
      fireEvent.click(screen.getByText("Yes"));
    });
    expect(onConfirm).toHaveBeenCalledTimes(1);

    act(() => {
      showToast({ text: "Hello Toast", variant: "success", toastKey: "k1" });
    });
    expect(screen.getByText("Hello Toast")).toBeInTheDocument();
    act(() => {
      popToast();
    });
    expect(screen.queryByText("Hello Toast")).not.toBeInTheDocument();
  });

  it("auto-dismisses toasts after their duration and advances queued toasts", () => {
    vi.useFakeTimers();
    try {
      clearToasts();
      render(
        <ManaProvider theme="darker">
          <ToastContainer />
        </ManaProvider>,
      );

      act(() => {
        showToast({ text: "First Toast", duration: 1500 });
        showToast({ text: "Second Toast", duration: 1000 });
      });

      expect(screen.getByText("First Toast")).toBeInTheDocument();
      expect(screen.queryByText("Second Toast")).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1499);
      });
      expect(screen.getByText("First Toast")).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(screen.queryByText("First Toast")).not.toBeInTheDocument();
      expect(screen.getByText("Second Toast")).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(screen.queryByText("Second Toast")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
      clearToasts();
    }
  });

  it("registers and renders framework-agnostic Light-DOM Web Components (@mana/elements)", () => {
    registerManaElements();
    const host = document.createElement("div");
    host.innerHTML = `
      <mana-stack direction="horizontal" gap="8">
        <mana-badge type="beta" variant="primary"></mana-badge>
        <mana-button variant="primary" size="sm">WC Button</mana-button>
        <mana-switch checked></mana-switch>
        <mana-progress-bar value="50" max="100"></mana-progress-bar>
      </mana-stack>
    `;
    document.body.appendChild(host);
    expect(host.querySelector("mana-button")?.getAttribute("data-mana-component")).toBe("button");
    expect(host.querySelector("mana-switch")?.getAttribute("aria-checked")).toBe("true");
    expect(host.querySelector("mana-progress-bar")?.getAttribute("aria-valuenow")).toBe("50");
    host.remove();
  });

  it("verifies zero unresolved CSS custom properties across @mana/styles + @mana/tokens", () => {
    const tokensDir = path.resolve(__dirname, "../../../tokens/css");
    const stylesDir = path.resolve(__dirname, "../../../styles/src");
    const allTokensCss = fs
      .readdirSync(tokensDir)
      .filter((f) => f.endsWith(".css"))
      .map((f) => fs.readFileSync(path.join(tokensDir, f), "utf8"))
      .join("\n");
    const allStylesCss = fs
      .readdirSync(stylesDir)
      .filter((f) => f.endsWith(".css"))
      .map((f) => fs.readFileSync(path.join(stylesDir, f), "utf8"))
      .join("\n");

    const defined = new Set([...(allTokensCss + allStylesCss).matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)].map((m) => m[1]));
    const refs = new Set([...allStylesCss.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)/g)].map((m) => m[1]));
    const runtimeHooks = new Set([
      "--__adaptive-focus-ring-color",
      "--__adaptive-focus-ring-radius",
      "--__button-min-width",
      "--custom-field-horizontal-control-width",
      "--custom-floating-layer-max-height",
      "--custom-gradient-color-start",
      "--custom-gradient-color-end",
      "--custom-gradient-offset-bottom",
      "--mana-sheet-offset",
      "--mana-sheet-scrim",
      "--mana-sheet-release-ease",
      "--mana-pile-overflow-pad",
      "--mana-pile-overflow-font",
    ]);

    const unresolved = [...refs].filter((r) => !defined.has(r) && !runtimeHooks.has(r));
    expect(unresolved).toEqual([]);
  });
});
