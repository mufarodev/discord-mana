import React, { useMemo, useState } from "react";
import {
  Badge,
  BellIcon,
  Button,
  ButtonGroup,
  Card,
  CircleQuestionIcon,
  ClydeIcon,
  CompassIcon,
  GroupIcon,
  HashmarkIcon,
  Heading,
  HomeIcon,
  InboxIcon,
  PencilIcon,
  PinUprightIcon,
  PlusMediumIcon,
  PlusSmallIcon,
  SettingsIcon,
  showToast,
  SparklesIcon,
  Stack,
  Text,
  ThreadIcon,
  TrashIcon,
  UserPlusIcon,
} from "@mana/react";
import {
  AppShell,
  AppSidebar,
  AppStatusBar,
  AppStatusHint,
  AppTag,
  AppTopBar,
  ChannelSidebar,
  GuildRail,
  HeaderBar,
  MemberList,
  MessageComposer,
  MessageDivider,
  MessageItem,
  MessageList,
  SettingCategory,
  SettingToggleRow,
  SettingsModal,
  SettingsProfileHeader,
  UserDock,
  type AppShellSurfaceStyle,
  type AppSidebarGroup,
  type GuildRailEntry,
  type ApiEmbed,
  type MarkdownContextValue,
  type MemberListGroup,
  type SidebarCategory,
  type UserPresenceStatus,
} from "@mana/blocks";
import type { PlaygroundGroup } from "./stories";
import { ANNOUNCEMENT_EMBED } from "./embedData";

const GENERIC_NAV_GROUPS: AppSidebarGroup[] = [
  {
    id: "workspace",
    label: "Workspace",
    items: [
      { id: "overview", label: "Overview", icon: <HomeIcon size="xs" color="currentColor" /> },
      { id: "inbox", label: "Inbox", icon: <InboxIcon size="xs" color="currentColor" />, badge: <Badge type={{ text: "4" }} variant="secondary" /> },
      { id: "activity", label: "Activity", icon: <SparklesIcon size="xs" color="currentColor" /> },
    ],
  },
  {
    id: "views",
    label: "Views",
    collapsible: true,
    items: [
      { id: "channels", label: "Channels", icon: <HashmarkIcon size="xs" color="currentColor" /> },
      { id: "team", label: "Team", icon: <GroupIcon size="xs" color="currentColor" /> },
      { id: "docs", label: "Documentation", icon: <CircleQuestionIcon size="xs" color="currentColor" /> },
    ],
  },
];

function GenericAppShellStory({
  surfaceStyle,
  showInspector,
  showStatusBar,
}: {
  surfaceStyle: AppShellSurfaceStyle;
  showInspector: boolean;
  showStatusBar: boolean;
}) {
  const [active, setActive] = useState("overview");
  const [asideOpen, setAsideOpen] = useState(showInspector);

  return (
    <div style={{ width: "100%" }}>
      <AppShell
        framed
        height={540}
        surfaceStyle={surfaceStyle}
        sidebarStyle="outer"
        defaultSidebarWidth={210}
        defaultAsideWidth={260}
        resizableAside
        topBar={
          <AppTopBar
            leading={
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <SparklesIcon size="xs" color="var(--icon-strong)" />
                <Text tag="span" variant="body-sm/semibold" color="text-strong">
                  My Mana App
                </Text>
              </div>
            }
            trailing={
              <ButtonGroup size="xs">
                <Button size="xs" variant="secondary" text="New" icon={<PlusSmallIcon size="xs" />} onClick={() => showToast({ text: "New item" })} />
                <Button size="xs" variant="primary" text="Publish" onClick={() => showToast({ text: "Published", variant: "success" })} />
              </ButtonGroup>
            }
          />
        }
        sidebar={
          <AppSidebar
            searchable
            groups={GENERIC_NAV_GROUPS}
            activeId={active}
            onSelect={(id) => setActive(id)}
          />
        }
        header={
          <HeaderBar
            title={active.charAt(0).toUpperCase() + active.slice(1)}
            topic="Drop any page, editor, dashboard, or feed inside this embedded rounded surface"
            actions={[
              {
                id: "inspector",
                label: asideOpen ? "Hide Inspector" : "Show Inspector",
                icon: <SettingsIcon size="xs" color="currentColor" />,
                active: asideOpen,
                onClick: () => setAsideOpen((v) => !v),
              },
            ]}
          />
        }
        asideOpen={asideOpen && showInspector}
        aside={
          <div style={{ padding: 16 }}>
            <Stack gap={12}>
              <Text variant="footnote/semibold" color="text-muted">
                INSPECTOR
              </Text>
              <Text variant="body-sm/normal" color="text-muted">
                Drag the left border of this panel or the right border of the sidebar to resize.
              </Text>
            </Stack>
          </div>
        }
        statusBar={
          showStatusBar ? (
            <AppStatusBar trailing={<Text tag="span" variant="body-xs/normal" color="text-muted">Ready</Text>}>
              <AppStatusHint keys="Ctrl K" label="quick jump" />
              <AppStatusHint keys="Ctrl B" label="toggle sidebar" />
            </AppStatusBar>
          ) : undefined
        }
      >
        <div style={{ padding: 24, maxWidth: 560 }}>
          <Stack gap={12}>
            <Heading variant="heading-lg/semibold">General-Purpose AppShell</Heading>
            <Text variant="body-sm/normal" color="text-muted">
              Switch between <strong>Inset</strong> (rounded panel inside the dark outer shell) and{" "}
              <strong>Docked</strong> (rounded top-left corner) in the controls panel.
            </Text>
            <Card padding={16}>
              <Text variant="body-sm/medium" color="text-strong">
                Current view: {active}
              </Text>
            </Card>
          </Stack>
        </div>
      </AppShell>
    </div>
  );
}

interface DemoMessage {
  id: string;
  author: string;
  authorColor?: string;
  avatarColor: string;
  badge?: string;
  timestamp: string;
  text: string;
  grouped?: boolean;
  replyTo?: { author: string; preview: string };
  embed?: ApiEmbed;
  reactions?: Array<{ id: string; emoji: string; count: number; active?: boolean }>;
  unreadBefore?: boolean;
}

export const DEMO_MARKDOWN: MarkdownContextValue = {
  users: { "1": { name: "Mufaro", color: "#c58af9" }, "2": { name: "Nadia", color: "#72d687" }, "3": { name: "Alex", color: "#f0b232" } },
  roles: { "10": { name: "Core Team", color: 0x5865f2 } },
  channels: { "100": { name: "general-chat" }, "101": { name: "blocks" }, "102": { name: "changelog", kind: "forum" } },
};

const INITIAL_MESSAGES: DemoMessage[] = [
  {
    id: "m1",
    author: "Nadia",
    authorColor: "#72d687",
    avatarColor: "#2d7d46",
    timestamp: "00:10",
    text: "Just shipped the **rounded surface tokens** and *spring animations* for the app shell. Details in <#102> :tada:",
    embed: ANNOUNCEMENT_EMBED,
  },
  {
    id: "m2",
    author: "Mufaro",
    authorColor: "#c58af9",
    avatarColor: "#5865f2",
    timestamp: "00:11",
    text: "Clean! <@2> let's wire up the message composer and member list in the right pane too. cc <@&10>",
    replyTo: { author: "Nadia", preview: "Just shipped the rounded surface tokens and spring animations..." },
    reactions: [
      { id: "r1", emoji: "🔥", count: 4, active: true },
      { id: "r2", emoji: "✨", count: 2 },
    ],
  },
  {
    id: "m3",
    author: "Mufaro",
    authorColor: "#c58af9",
    avatarColor: "#5865f2",
    timestamp: "00:11",
    grouped: true,
    text: "Try hovering a message for the quick-action toolbar, replying, or sending a new message below. Messages go through Discord's markdown parser: `inline code`, ~~strike~~, ||spoilers||, even <t:1700000000:R>.",
  },
  {
    id: "m4",
    author: "Alex",
    authorColor: "#f0b232",
    avatarColor: "#b57c16",
    timestamp: "00:14",
    unreadBefore: true,
    text: "Unread divider and grouped hover timestamps match Canary 1:1.\n> quote\n-# subtext",
  },
];

const DEMO_MEMBERS: MemberListGroup[] = [
  {
    id: "team",
    label: "Core Team",
    items: [
      { id: "u1", name: "Mufaro", nameColor: "#c58af9", avatarColor: "#5865f2", status: "online", subtitle: "Listening to RYOQUCHA" },
      { id: "u2", name: "Nadia", nameColor: "#72d687", avatarColor: "#2d7d46", status: "online", subtitle: "Editing Mana tokens" },
      { id: "u3", name: "Alex", nameColor: "#f0b232", avatarColor: "#b57c16", status: "idle", subtitle: "In Design Standup" },
    ],
  },
  {
    id: "bots",
    label: "Apps",
    items: [
      {
        id: "b1",
        name: "Mana Bot",
        avatarColor: "#5865f2",
        status: "online",
        badge: <AppTag verified />,
        subtitle: "Watching builds",
      },
    ],
  },
  {
    id: "offline",
    label: "Offline",
    items: [
      { id: "u4", name: "Sam", avatarColor: "#4e5058", status: "offline" },
    ],
  },
];

const DEMO_CATEGORIES: SidebarCategory[] = [
  {
    id: "info",
    label: "Info",
    channels: [
      { id: "announcements", name: "announcements", kind: "announcement", unread: true },
      { id: "changelog", name: "changelog", kind: "forum" },
    ],
  },
  {
    id: "main",
    label: "Main",
    channels: [
      {
        id: "general-chat",
        name: "general-chat",
        kind: "text",
        actions: [
          { id: "invite", label: "Create Invite", icon: <UserPlusIcon size="xxs" />, onClick: () => showToast({ text: "Copied invite", variant: "success" }) },
          { id: "edit", label: "Edit Channel", icon: <SettingsIcon size="xxs" />, onClick: () => showToast({ text: "Channel settings" }) },
        ],
      },
      { id: "blocks", name: "blocks", kind: "text", unread: true, mentions: 3 },
      { id: "voice-lounge", name: "voice-lounge", kind: "voice", participants: [{ id: "u3", name: "Alex", speaking: true }] },
    ],
  },
];

function DiscordLayoutStory() {
  const [guildId, setGuildId] = useState("mana");
  const [channelId, setChannelId] = useState("general-chat");
  const [membersOpen, setMembersOpen] = useState(true);
  const [muted, setMuted] = useState(false);
  const [deafened, setDeafened] = useState(false);
  const [messages, setMessages] = useState<DemoMessage[]>(INITIAL_MESSAGES);
  const [replyTarget, setReplyTarget] = useState<{ author: string; preview: string } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [compactNotifs, setCompactNotifs] = useState(true);

  const railItems = useMemo<GuildRailEntry[]>(
    () => [
      { id: "mana", name: "Mana Hub", acronym: "MH", color: "#5865f2", mentions: 3 },
      { id: "design", name: "Design Ops", acronym: "DO", color: "#2d7d46", unread: true },
      {
        type: "folder",
        id: "labs",
        name: "Labs",
        color: "#5865f2",
        items: [
          { id: "lab-a", name: "Motion Lab", acronym: "ML", color: "#9b59b6" },
          { id: "lab-b", name: "Token Lab", acronym: "TL", color: "#e67e22" },
        ],
      },
    ],
    [],
  );

  const handleSend = (text: string) => {
    const last = messages[messages.length - 1];
    const grouped = Boolean(last && last.author === "Mufaro" && !replyTarget);
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        author: "Mufaro",
        authorColor: "#c58af9",
        avatarColor: "#5865f2",
        timestamp: "Just now",
        text,
        grouped,
        replyTo: replyTarget ?? undefined,
      },
    ]);
    setReplyTarget(null);
  };

  const toggleReaction = (msgId: string, reactionId: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id !== msgId
          ? m
          : {
              ...m,
              reactions: m.reactions?.map((r) =>
                r.id !== reactionId
                  ? r
                  : { ...r, active: !r.active, count: r.active ? r.count - 1 : r.count + 1 },
              ),
            },
      ),
    );
  };

  return (
    <div style={{ width: "100%" }}>
      <AppShell
        framed
        height={640}
        surfaceStyle="docked"
        sidebarStyle="surface"
        defaultSidebarWidth={224}
        defaultAsideWidth={232}
        topBar={{
          icon: <ClydeIcon size="xs" color="var(--icon-subtle)" />,
          title: `# ${channelId}`,
          trailing: (
            <>
              <button type="button" className="mana-header-bar-action" aria-label="Inbox" onClick={() => showToast({ text: "Inbox" })}>
                <InboxIcon size="xs" color="currentColor" />
              </button>
              <button type="button" className="mana-header-bar-action" aria-label="Help" onClick={() => showToast({ text: "Help" })}>
                <CircleQuestionIcon size="xs" color="currentColor" />
              </button>
            </>
          ),
        }}
        rail={
          <GuildRail
            hasDock
            activeId={guildId}
            onSelect={setGuildId}
            homeItem={{ id: "home", name: "Home", icon: <ClydeIcon size="md" color="currentColor" /> }}
            items={railItems}
            footerItems={[
              { id: "add", name: "Add Workspace", icon: <PlusMediumIcon size="sm" color="currentColor" />, onClick: () => showToast({ text: "Add workspace" }) },
              { id: "discover", name: "Discover", icon: <CompassIcon size="sm" color="currentColor" />, onClick: () => showToast({ text: "Discover" }) },
            ]}
          />
        }
        sidebar={
          <ChannelSidebar
            title="Mana Hub"
            onHeaderClick={() => showToast({ text: "Workspace menu" })}
            categories={DEMO_CATEGORIES}
            activeChannelId={channelId}
            onSelectChannel={(id) => setChannelId(id)}
          />
        }
        dock={
          <UserDock
            name="Mufaro"
            username="mufaro"
            status="online"
            statusText="Listening to RYOQUCHA"
            muted={muted}
            deafened={deafened}
            onToggleMute={() => setMuted((v) => !v)}
            onToggleDeafen={() => setDeafened((v) => !v)}
            onSettingsClick={() => setSettingsOpen(true)}
            onProfileClick={() => showToast({ text: "Status picker" })}
          />
        }
        header={
          <HeaderBar
            icon={<HashmarkIcon size="sm" color="currentColor" />}
            title={channelId}
            searchable
            actions={[
              { id: "threads", label: "Threads", icon: <ThreadIcon size="sm" color="currentColor" />, onClick: () => showToast({ text: "Threads" }) },
              { id: "notif", label: "Notifications", icon: <BellIcon size="sm" color="currentColor" />, onClick: () => showToast({ text: "Notifications" }) },
              { id: "pins", label: "Pinned Messages", icon: <PinUprightIcon size="sm" color="currentColor" />, dot: true, onClick: () => showToast({ text: "Pins" }) },
              { id: "members", label: "Member List", icon: <GroupIcon size="sm" color="currentColor" />, active: membersOpen, onClick: () => setMembersOpen((v) => !v) },
            ]}
          />
        }
        asideOpen={membersOpen}
        aside={
          <MemberList
            groups={DEMO_MEMBERS}
            onSelectMember={(m) => showToast({ text: `Profile: ${m.name}` })}
          />
        }
      >
        <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
          <MessageList>
            <MessageDivider label="Today" />
            {messages.map((m) => (
              <React.Fragment key={m.id}>
                {m.unreadBefore && <MessageDivider unread />}
                <MessageItem
                  content={m.text}
                  markdown={DEMO_MARKDOWN}
                  author={m.author}
                  authorColor={m.authorColor}
                  timestamp={m.timestamp}
                  grouped={m.grouped}
                  replyTo={m.replyTo}
                  badges={m.badge ? <AppTag label={m.badge} /> : undefined}
                  embeds={m.embed ? [m.embed] : undefined}
                  reactions={m.reactions?.map((r) => ({
                    ...r,
                    onClick: () => toggleReaction(m.id, r.id),
                  }))}
                  onAddReaction={
                    m.reactions?.length
                      ? () => showToast({ text: "Open emoji picker" })
                      : undefined
                  }
                  actions={[
                    {
                      id: "reply",
                      label: "Reply",
                      icon: <ThreadIcon size="xs" color="currentColor" />,
                      onClick: () => setReplyTarget({ author: m.author, preview: m.text }),
                    },
                    {
                      id: "edit",
                      label: "Edit",
                      icon: <PencilIcon size="xs" color="currentColor" />,
                      onClick: () => showToast({ text: `Editing message from ${m.author}` }),
                    },
                    {
                      id: "delete",
                      label: "Delete",
                      icon: <TrashIcon size="xs" color="currentColor" />,
                      variant: "destructive",
                      onClick: () => setMessages((prev) => prev.filter((x) => x.id !== m.id)),
                    },
                  ]}
                >
                </MessageItem>
              </React.Fragment>
            ))}
          </MessageList>
          <MessageComposer
            placeholder={`Message #${channelId}`}
            replyingTo={replyTarget ? { author: replyTarget.author, onCancel: () => setReplyTarget(null) } : null}
            onAttachClick={() => showToast({ text: "Attach file" })}
            onSubmit={handleSend}
          />
        </div>
      </AppShell>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        sidebarHeader={<SettingsProfileHeader name="Mufaro" subtitle="Edit Profiles" />}
        sections={[
          {
            id: "prefs",
            title: "App Settings",
            items: [
              {
                id: "notifs",
                label: "Notifications",
                icon: BellIcon,
                render: () => (
                  <SettingCategory title="Notifications">
                    <SettingToggleRow
                      title="Desktop Notifications"
                      description="Opened directly from the floating UserDock."
                      checked={compactNotifs}
                      onChange={setCompactNotifs}
                    />
                  </SettingCategory>
                ),
              },
            ],
          },
        ]}
      />
    </div>
  );
}

function ChatStandaloneStory() {
  const [msgs, setMsgs] = useState(INITIAL_MESSAGES);
  const [reply, setReply] = useState<{ author: string; preview: string } | null>(null);
  return (
    <div
      style={{
        width: "100%",
        height: 460,
        display: "flex",
        flexDirection: "column",
        background: "var(--background-base-lower)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-md)",
        overflow: "hidden",
      }}
    >
      <MessageList>
        <MessageDivider label="Today" />
        {msgs.map((m) => (
          <React.Fragment key={m.id}>
            {m.unreadBefore && <MessageDivider unread />}
            <MessageItem
              content={m.text}
              markdown={DEMO_MARKDOWN}
              author={m.author}
              authorColor={m.authorColor}
              timestamp={m.timestamp}
              grouped={m.grouped}
              replyTo={m.replyTo}
              badges={m.badge ? <AppTag label={m.badge} /> : undefined}
              embeds={m.embed ? [m.embed] : undefined}
              actions={[
                {
                  id: "reply",
                  label: "Reply",
                  icon: <ThreadIcon size="xs" color="currentColor" />,
                  onClick: () => setReply({ author: m.author, preview: m.text }),
                },
              ]}
            >
            </MessageItem>
          </React.Fragment>
        ))}
      </MessageList>
      <MessageComposer
        placeholder="Message #general-chat"
        replyingTo={reply ? { author: reply.author, onCancel: () => setReply(null) } : null}
        onAttachClick={() => showToast({ text: "Attach file" })}
        onSubmit={(text) => {
          setMsgs((p) => [
            ...p,
            { id: `s-${Date.now()}`, author: "You", avatarColor: "#5865f2", timestamp: "Just now", text, replyTo: reply ?? undefined },
          ]);
          setReply(null);
        }}
      />
    </div>
  );
}

function UserDockStandaloneStory({
  status,
  voiceConnected,
}: {
  status: UserPresenceStatus;
  voiceConnected: boolean;
}) {
  const [muted, setMuted] = useState(false);
  const [deafened, setDeafened] = useState(false);
  return (
    <div style={{ width: 296 }}>
      <UserDock
        name="Mufaro"
        username="mufaro"
        status={status}
        statusText="Hover me to see username"
        muted={muted}
        deafened={deafened}
        onToggleMute={() => setMuted((v) => !v)}
        onToggleDeafen={() => setDeafened((v) => !v)}
        onSettingsClick={() => showToast({ text: "Opened User Settings" })}
        onProfileClick={() => showToast({ text: "Opened Status Picker" })}
        voiceConnection={
          voiceConnected
            ? { status: "Voice Connected", channelName: "Voice Lounge", onDisconnect: () => showToast({ text: "Disconnected" }) }
            : null
        }
      />
    </div>
  );
}

export const APP_CHROME_BLOCKS_GROUP: PlaygroundGroup = {
  title: "App Shell & Layout",
  stories: [
    {
      id: "blocks-app-shell",
      name: "AppShell (Generic)",
      component: (p) => (
        <GenericAppShellStory
          surfaceStyle={(p.surfaceStyle as AppShellSurfaceStyle) ?? "inset"}
          showInspector={Boolean(p.showInspector)}
          showStatusBar={Boolean(p.showStatusBar)}
        />
      ),
      controls: {
        surfaceStyle: {
          label: "Surface Style",
          type: "select",
          defaultValue: "inset",
          options: [
            { label: "Inset (Rounded Panel)", value: "inset" },
            { label: "Docked (Top-Left Corner)", value: "docked" },
          ],
        },
        showInspector: { label: "Show Right Panel", type: "boolean", defaultValue: true },
        showStatusBar: { label: "Show Status Bar", type: "boolean", defaultValue: true },
      },
    },
    {
      id: "blocks-discord-layout",
      name: "Full Discord Layout",
      component: () => <DiscordLayoutStory />,
    },
    {
      id: "blocks-chat",
      name: "MessageList & Composer",
      component: () => <ChatStandaloneStory />,
    },
    {
      id: "blocks-member-list",
      name: "MemberList",
      component: () => (
        <div
          style={{
            width: 248,
            height: 360,
            background: "var(--background-base-lower)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-md)",
            overflow: "hidden",
            display: "flex",
          }}
        >
          <MemberList groups={DEMO_MEMBERS} onSelectMember={(m) => showToast({ text: m.name })} />
        </div>
      ),
    },
    {
      id: "blocks-user-dock",
      name: "UserDock",
      component: (p) => (
        <UserDockStandaloneStory
          status={(p.status as UserPresenceStatus) ?? "online"}
          voiceConnected={Boolean(p.voiceConnected)}
        />
      ),
      controls: {
        status: {
          label: "Presence Status",
          type: "select",
          defaultValue: "online",
          options: [
            { label: "Online", value: "online" },
            { label: "Idle", value: "idle" },
            { label: "Do Not Disturb", value: "dnd" },
            { label: "Invisible", value: "offline" },
          ],
        },
        voiceConnected: { label: "Voice Connected Bar", type: "boolean", defaultValue: false },
      },
    },
  ],
};
