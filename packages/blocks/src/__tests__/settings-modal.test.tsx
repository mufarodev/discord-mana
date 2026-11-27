import React, { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { ManaProvider, Text } from "@mana/react";
import {
  SettingCategory,
  SettingDisclosureRow,
  SettingRow,
  SettingsModal,
  SettingsProfileHeader,
  SettingToggleRow,
  type SettingsSection,
} from "../index";

function DemoSettings({ initialDirty = false, onClose }: { initialDirty?: boolean; onClose?: () => void }) {
  const [dirty, setDirty] = useState(initialDirty);
  const [enabled, setEnabled] = useState(true);
  const sections: SettingsSection[] = [
    {
      id: "user",
      hideTitle: true,
      items: [
        {
          id: "account",
          label: "Account",
          subItems: [
            { id: "account-info", label: "Account Info" },
            { id: "security", label: "Password & Security" },
          ],
          render: (api) => (
            <>
              <SettingCategory id="account-info" title="Account Info" showDivider>
                <SettingRow title="Username" trailing={<Text variant="body-md/normal">mufaro</Text>} />
              </SettingCategory>
              <SettingCategory id="security" title="Password & Security">
                <SettingDisclosureRow
                  title="Multi-Factor Authentication"
                  value="Enabled"
                  onClick={() =>
                    api.pushSubPanel({
                      id: "mfa",
                      title: "Multi-Factor Authentication",
                      render: () => <Text variant="body-md/normal">MFA Settings Panel</Text>,
                    })
                  }
                />
              </SettingCategory>
            </>
          ),
        },
        {
          id: "notifications",
          label: "Notifications",
          keywords: ["alerts", "sounds"],
          render: () => (
            <SettingCategory title="Notifications">
              <SettingToggleRow
                title="Desktop Notifications"
                checked={enabled}
                onChange={(v) => {
                  setEnabled(v);
                  setDirty(true);
                }}
              />
            </SettingCategory>
          ),
        },
      ],
    },
  ];

  return (
    <ManaProvider theme="darker">
      <SettingsModal
        inline
        onClose={onClose}
        sections={sections}
        sidebarHeader={<SettingsProfileHeader name="Mufaro" />}
        saveNotice={{
          visible: dirty,
          onSave: () => setDirty(false),
          onReset: () => setDirty(false),
        }}
      />
    </ManaProvider>
  );
}

describe("@mana/blocks — SettingsModal", () => {
  it("renders sidebar profile card, nested subnav rail, and switches panels", () => {
    render(<DemoSettings />);
    expect(screen.getByText("Mufaro")).toBeInTheDocument();
    expect(screen.getByText("Edit Profiles")).toBeInTheDocument();
    expect(screen.getAllByText("Account Info").length).toBeGreaterThanOrEqual(2);

    fireEvent.click(screen.getByRole("button", { name: "Notifications" }));
    expect(screen.getByText("Desktop Notifications")).toBeInTheDocument();
  });

  it("filters sidebar items via live SearchBar and shows empty state", () => {
    render(<DemoSettings />);
    const search = screen.getByLabelText("Search settings");
    fireEvent.change(search, { target: { value: "alerts" } });
    expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Account" })).toBeNull();

    fireEvent.change(search, { target: { value: "zzzz-no-match" } });
    expect(screen.getByText("No search results found")).toBeInTheDocument();
  });

  it("supports nested sub-panels with breadcrumbs and Back navigation", () => {
    render(<DemoSettings />);
    fireEvent.click(screen.getByRole("button", { name: /Multi-Factor Authentication/i }));
    expect(screen.getByText("MFA Settings Panel")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText("mufaro")).toBeInTheDocument();
  });

  it("blocks navigation & close while unsaved changes exist, and emphasizes the SaveNotice", () => {
    const onClose = vi.fn();
    render(<DemoSettings initialDirty onClose={onClose} />);
    expect(screen.getByText(/Careful — you have unsaved changes!/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(screen.queryByText(/Careful — you have unsaved changes!/i)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("opens as a full dialog modal and stays open until dismissed", () => {
    function ModalTriggerDemo() {
      const [open, setOpen] = useState(false);
      return (
        <ManaProvider theme="darker">
          <button type="button" onClick={() => setOpen(true)}>
            Open Full Modal
          </button>
          <SettingsModal
            open={open}
            portal={false}
            onClose={() => setOpen(false)}
            sections={[
              {
                id: "s1",
                items: [
                  {
                    id: "account",
                    label: "Account",
                    render: () => <SettingCategory title="Account Details" />,
                  },
                ],
              },
            ]}
          />
        </ManaProvider>
      );
    }

    render(<ModalTriggerDemo />);
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Open Full Modal" }));
    const dialog = screen.getByRole("dialog", { name: "Settings" });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("data-mana-component", "layer-modal");

    fireEvent.click(screen.getByText("Account Details"));
    expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument();

    vi.useFakeTimers();
    try {
      fireEvent.click(screen.getByRole("button", { name: "Close" }));
      expect(screen.getByRole("dialog", { name: "Settings" })).toHaveAttribute("data-state", "exit");
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(screen.queryByRole("dialog")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
