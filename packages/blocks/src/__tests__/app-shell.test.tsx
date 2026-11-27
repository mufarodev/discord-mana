import React, { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ManaProvider } from "@mana/react";
import {
  AppShell,
  AppSidebar,
  AppStatusBar,
  AppStatusHint,
  AppTopBar,
  ChannelSidebar,
  GuildRail,
  HeaderBar,
  UserDock,
} from "../index";

describe("@mana/blocks — AppShell, AppSidebar, AppTopBar, AppStatusBar & Chrome Blocks", () => {
  it("renders general-purpose AppShell with outer frame, AppTopBar, AppSidebar, embedded rounded surface, inspector, and AppStatusBar", () => {
    function WorkspaceDemo() {
      const [active, setActive] = useState("container");
      const [asideOpen, setAsideOpen] = useState(true);
      return (
        <ManaProvider theme="darker">
          <AppShell
            surfaceStyle="inset"
            topBar={<AppTopBar leading={<span>My App</span>} trailing={<button type="button">Share</button>} />}
            sidebar={
              <AppSidebar
                searchable
                activeId={active}
                onSelect={(id) => setActive(id)}
                groups={[
                  {
                    id: "layout",
                    label: "Layout",
                    collapsible: true,
                    items: [
                      { id: "container", label: "Container" },
                      { id: "text", label: "Text" },
                    ],
                  },
                ]}
              />
            }
            header={
              <HeaderBar
                title={active}
                actions={[
                  {
                    id: "toggle",
                    label: "Toggle Inspector",
                    icon: <span>I</span>,
                    active: asideOpen,
                    onClick: () => setAsideOpen((v) => !v),
                  },
                ]}
              />
            }
            asideOpen={asideOpen}
            aside={<div>Inspector Content</div>}
            statusBar={
              <AppStatusBar>
                <AppStatusHint keys="Click" label="select" />
              </AppStatusBar>
            }
          >
            <div>Canvas: {active}</div>
          </AppShell>
        </ManaProvider>
      );
    }

    render(<WorkspaceDemo />);
    expect(screen.getByText("My App")).toBeInTheDocument();
    expect(screen.getByText("Canvas: container")).toBeInTheDocument();
    expect(screen.getByText("Inspector Content")).toBeInTheDocument();
    expect(screen.getByText("Click")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Text" }));
    expect(screen.getByText("Canvas: text")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Filter…"), { target: { value: "cont" } });
    expect(screen.getByRole("button", { name: "Container" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Text" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Toggle Inspector" }));
    expect(screen.queryByText("Inspector Content")).toBeNull();
  });

  it("renders optional GuildRail with collapsible folders and ChannelSidebar categories", () => {
    const onSelectGuild = vi.fn();
    const onSelectChannel = vi.fn();
    render(
      <ManaProvider theme="darker">
        <GuildRail
          activeId="w1"
          onSelect={onSelectGuild}
          homeItem={{ id: "home", name: "Home" }}
          items={[
            { id: "w1", name: "Workspace One", mentions: 2 },
            {
              type: "folder",
              id: "f1",
              name: "Labs",
              items: [{ id: "w2", name: "Shader Studio", unread: true }],
            },
          ]}
        />
        <ChannelSidebar
          title="Workspace One"
          activeChannelId="general"
          onSelectChannel={onSelectChannel}
          categories={[
            {
              id: "text",
              label: "Text",
              channels: [
                { id: "general", name: "general" },
                { id: "updates", name: "updates", unread: true },
                { id: "random", name: "random" },
              ],
            },
          ]}
        />
      </ManaProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Labs" }));
    fireEvent.click(screen.getByRole("button", { name: "Shader Studio" }));
    expect(onSelectGuild).toHaveBeenCalledWith("w2");

    fireEvent.click(screen.getByRole("button", { name: "Text" }));
    expect(screen.queryByText("random")).toBeNull();
    expect(screen.getByText("general")).toBeInTheDocument();
    expect(screen.getByText("updates")).toBeInTheDocument();
  });

  it("toggles UserDock mute/deafen and stacked voice bar", () => {
    function DockDemo() {
      const [muted, setMuted] = useState(false);
      const [connected, setConnected] = useState(true);
      return (
        <ManaProvider theme="darker">
          <UserDock
            name="Mufaro"
            username="mufaro"
            status="online"
            muted={muted}
            onToggleMute={() => setMuted((v) => !v)}
            voiceConnection={connected ? { channelName: "Standup", onDisconnect: () => setConnected(false) } : null}
          />
        </ManaProvider>
      );
    }

    render(<DockDemo />);
    expect(screen.getByText("Voice Connected")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Mute" }));
    expect(screen.getByRole("button", { name: "Unmute" })).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "Disconnect" }));
    expect(screen.queryByText("Voice Connected")).toBeNull();
  });
});
