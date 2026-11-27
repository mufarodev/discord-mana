import React, { useState } from "react";
import {
  ActionSheet,
  AlertModal,
  AvatarPile,
  BellIcon,
  BottomSheet,
  Button,
  Coachmark,
  CopyIcon,
  FloatingActionButton,
  FloatingTabBar,
  GuildIconPile,
  MagnifyingGlassIcon,
  MicrophoneIcon,
  MobileChatInput,
  MobileDrawer,
  MobileTableRow,
  NavigationStack,
  NavigatorHeader,
  PlusSmallIcon,
  RowButton,
  SearchBar,
  SegmentedControl,
  SettingsIcon,
  SplitTextInput,
  Stack,
  StarIcon,
  StepModal,
  TableCheckboxRow,
  TableRadioGroup,
  TableRadioRow,
  TableRowGroup,
  TableSliderRow,
  TableSwitchRow,
  Text,
  TextInput,
  TrashIcon,
  TwinButtons,
  UsersIcon,
  VoiceNormalIcon,
} from "@mana/react";
import type { PlaygroundCollection } from "./stories";

function PhoneFrame({ children, height = 620 }: { children: React.ReactNode; height?: number }) {
  return (
    <div
      className="mana-mobile"
      style={{
        width: 390,
        maxWidth: "100%",
        height,
        borderRadius: 32,
        border: "1px solid var(--border-strong)",
        background: "var(--background-base-low)",
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        boxShadow: "var(--shadow-high)",
      }}
    >
      {children}
    </div>
  );
}

const SAMPLE_AVATARS = [
  { id: "1", name: "Mufaro", color: "#5865f2" },
  { id: "2", name: "Nelly", color: "#eb459e" },
  { id: "3", name: "Wumpus", color: "#57f287" },
  { id: "4", name: "Clyde", color: "#fee75c" },
  { id: "5", name: "Phibi", color: "#ed4245" },
];

export const MOBILE_COLLECTION: PlaygroundCollection = {
  id: "mobile",
  name: "Mobile (Web)",
  groups: [
    {
      title: "Navigation & Drawer",
      stories: [
        {
          id: "mobile-floating-tab-bar",
          name: "FloatingTabBar",
          docs: "Discord Mobile's centered floating pill tab bar with unread dots and count badges.",
          controls: {
            variant: {
              type: "select",
              label: "Variant",
              defaultValue: "floating",
              options: [
                { label: "Floating Pill", value: "floating" },
                { label: "Docked Full-Width", value: "docked" },
              ],
            },
          },
          component: function FloatingTabBarStory({ variant = "floating" }) {
            const [active, setActive] = useState("quests");
            return (
              <PhoneFrame height={260}>
                <div style={{ flex: 1, padding: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Text variant="body-sm/normal" color="text-muted">
                    Selected tab: <strong>{active}</strong>
                  </Text>
                </div>
                <div className={variant === "floating" ? "mana-floating-tab-bar-anchor" : undefined}>
                  <FloatingTabBar
                    variant={variant}
                    activeId={active}
                    onSelect={setActive}
                    items={[
                      { id: "quests", label: "Quests", icon: <StarIcon size="md" />, unread: true },
                      { id: "shop", label: "Shop", icon: <BellIcon size="md" /> },
                      { id: "settings", label: "Settings", icon: <SettingsIcon size="md" /> },
                    ]}
                  />
                </div>
              </PhoneFrame>
            );
          },
        },
        {
          id: "mobile-navigator-header",
          name: "NavigatorHeader & MobileChatInput",
          docs: "Left-aligned Discord Mobile chat & settings headers (back/close + unread badge, avatar, online dot) and unified pill chat composer.",
          component: function HeaderAndInputStory() {
            const [sent, setSent] = useState<string[]>([]);
            const [mention, setMention] = useState(true);
            return (
              <div style={{ display: "flex", flexDirection: "column", gap: 20, width: 390, maxWidth: "100%" }}>
                <div style={{ borderRadius: 16, overflow: "hidden", border: "1px solid var(--border-subtle)" }}>
                  <NavigatorHeader
                    title="Design Team"
                    subtitle="2 Online"
                    statusDot
                    titleChevron
                    backBadge={99}
                    bordered
                    onBack={() => {}}
                    avatar={
                      <span
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 9999,
                          background: "var(--control-primary-background-default)",
                          color: "#fff",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 13,
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        DT
                      </span>
                    }
                    trailing={
                      <>
                        <button type="button" className="mana-nav-header-action" aria-label="Call">
                          <VoiceNormalIcon size="sm" />
                        </button>
                        <button type="button" className="mana-nav-header-action" aria-label="Search">
                          <MagnifyingGlassIcon size="sm" />
                        </button>
                      </>
                    }
                  />
                  <div style={{ padding: 14, minHeight: 72, display: "flex", flexDirection: "column", gap: 6 }}>
                    {sent.length === 0 ? (
                      <Text variant="body-xs/normal" color="text-muted">Type below to test the unified pill MobileChatInput.</Text>
                    ) : (
                      sent.map((m, i) => (
                        <Text key={i} variant="body-sm/normal">{m}</Text>
                      ))
                    )}
                  </div>
                  <MobileChatInput
                    floating
                    replyingTo="Nadia"
                    replyMention={mention}
                    onToggleReplyMention={() => setMention((m) => !m)}
                    onCancelReply={() => {}}
                    placeholder="Message Design Team"
                    onSend={(v) => setSent((prev) => [...prev, v])}
                    trailingAccessory={
                      <>
                        <button type="button" className="mana-mobile-chat-icon-btn" aria-label="Emoji">
                          <StarIcon size="sm" />
                        </button>
                        <button type="button" className="mana-mobile-chat-icon-btn" aria-label="Voice message">
                          <MicrophoneIcon size="sm" />
                        </button>
                      </>
                    }
                  />
                </div>

                <div style={{ borderRadius: 16, overflow: "hidden", border: "1px solid var(--border-subtle)" }}>
                  <NavigatorHeader
                    title="Settings"
                    leadingAction="close"
                    backBadge={99}
                    onBack={() => {}}
                  />
                </div>
              </div>
            );
          },
        },
        {
          id: "mobile-navigation-stack",
          name: "NavigationStack (Pages + Swipe-Back)",
          docs: "1:1 Discord Android Navigator stack (`forHorizontalIOS` slide + -30% parallax + scrim + left-edge swipe-back + modal slide-up + scroll preservation).",
          component: function NavigationStackStory() {
            const [pw, setPw] = useState("");
            const [notifMode, setNotifMode] = useState("mentions");
            return (
              <PhoneFrame height={600}>
                <NavigationStack
                  initialScreen="settings"
                  screens={{
                    settings: {
                      title: "Settings",
                      render: (_params, nav) => (
                        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
                          <TableRowGroup title="Account Settings">
                            <MobileTableRow
                              label="Account"
                              sublabel="Email, Phone, Security Keys"
                              icon={<UsersIcon size="md" />}
                              arrow
                              onPress={() => nav.push("account")}
                            />
                            <MobileTableRow
                              label="Notifications"
                              sublabel="Push & mention preferences"
                              icon={<BellIcon size="md" />}
                              arrow
                              onPress={() => nav.push("notifications")}
                            />
                            <MobileTableRow
                              label="Change Password"
                              sublabel="Opens with modal slide-up"
                              icon={<SettingsIcon size="md" />}
                              arrow
                              onPress={() => nav.push("password", {}, { presentation: "modal" })}
                            />
                          </TableRowGroup>
                          <TableRowGroup title="Scroll Preservation Test" helperText="Scroll down, tap a row, then swipe back from the left edge — your scroll position stays intact.">
                            {Array.from({ length: 6 }, (_, i) => (
                              <MobileTableRow
                                key={i}
                                label={`Detail Item ${i + 1}`}
                                sublabel="Tap to push onto stack"
                                icon={<StarIcon size="md" />}
                                arrow
                                onPress={() => nav.push("detail", { index: i + 1 }, { title: `Detail Item ${i + 1}` })}
                              />
                            ))}
                          </TableRowGroup>
                        </div>
                      ),
                    },
                    account: {
                      title: "Account",
                      render: (_params, nav) => (
                        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
                          <TableRowGroup title="Account Information">
                            <MobileTableRow label="Display Name" trailingText="Mufaro" arrow onPress={() => {}} />
                            <MobileTableRow label="Email" trailingText="mufaro@mana.dev" arrow onPress={() => {}} />
                          </TableRowGroup>
                          <TableRowGroup title="How you sign into your account">
                            <MobileTableRow
                              label="Password"
                              arrow
                              onPress={() => nav.push("password", {}, { presentation: "modal" })}
                            />
                            <MobileTableRow
                              label="Security Keys and Passkeys"
                              trailingText="1 added"
                              arrow
                              onPress={() => nav.push("security")}
                            />
                          </TableRowGroup>
                        </div>
                      ),
                    },
                    security: {
                      title: "Security Keys",
                      subtitle: "Depth 3 · swipe from left edge →",
                      render: (_params, nav) => (
                        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
                          <TableRowGroup title="Registered Passkeys">
                            <MobileTableRow label="YubiKey 5C" sublabel="Added Oct 2026" icon={<SettingsIcon size="md" />} />
                          </TableRowGroup>
                          <Button variant="secondary" fullWidth text="Pop Back to Root (Settings)" onClick={() => nav.popToRoot()} />
                        </div>
                      ),
                    },
                    notifications: {
                      title: "Notifications",
                      render: () => (
                        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
                          <TableRadioGroup title="Push Frequency" value={notifMode} onChange={setNotifMode}>
                            <TableRadioRow value="all" label="All Messages" />
                            <TableRadioRow value="mentions" label="Only @mentions" />
                            <TableRadioRow value="none" label="Nothing" />
                          </TableRadioGroup>
                        </div>
                      ),
                    },
                    password: {
                      title: "Change Password",
                      presentation: "modal",
                      render: (_params, nav) => (
                        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
                          <Text variant="body-sm/normal" color="text-muted">
                            Modal presentation slides up from the bottom on `background-surface-high` with a close `×` button.
                          </Text>
                          <TextInput label="Current Password" type="password" size="lg" value={pw} onChange={setPw} />
                          <Button variant="primary" fullWidth text="Save" onClick={() => nav.pop()} />
                        </div>
                      ),
                    },
                    detail: {
                      title: (p: { index?: number }) => `Detail Item ${p.index ?? ""}`,
                      render: (p: { index?: number }, nav) => (
                        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
                          <Text variant="heading-md/semibold">Expanded Detail #{p.index}</Text>
                          <Text variant="body-sm/normal" color="text-muted">
                            On desktop this might expand inline; on mobile it pushes cleanly onto the stack. Drag from the left edge to swipe back.
                          </Text>
                          <Button variant="secondary" text="Go Back" onClick={() => nav.pop()} />
                        </div>
                      ),
                    },
                  }}
                />
              </PhoneFrame>
            );
          },
        },
        {
          id: "mobile-drawer",
          name: "MobileDrawer (Draggable)",
          docs: "Swipe from the left edge to drag the drawer open, drag anywhere on the open drawer to close it, or tap scrim/button.",
          component: function DraggableDrawerStory() {
            const [open, setOpen] = useState(false);
            const [channel, setChannel] = useState("#general");
            return (
              <PhoneFrame height={520}>
                <MobileDrawer
                  open={open}
                  onOpenChange={setOpen}
                  drawer={
                    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
                      <Text variant="heading-md/semibold">Mana Server</Text>
                      <TableRowGroup title="Channels">
                        {["#general", "#mobile-ui", "#releases"].map((ch) => (
                          <MobileTableRow
                            key={ch}
                            label={ch}
                            arrow
                            onPress={() => {
                              setChannel(ch);
                              setOpen(false);
                            }}
                          />
                        ))}
                      </TableRowGroup>
                    </div>
                  }
                >
                  <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
                    <NavigatorHeader
                      title={channel}
                      subtitle="Drag from left edge →"
                      bordered
                      onBack={() => setOpen(true)}
                    />
                    <div style={{ flex: 1, padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
                      <Text variant="body-sm/normal" color="text-muted">
                        Grab near the left edge of this frame and drag right to pull the drawer open, or drag left while open to close with velocity snap.
                      </Text>
                      <Button variant="primary" text={open ? "Close Drawer" : "Open Drawer"} onClick={() => setOpen((o) => !o)} />
                    </div>
                  </div>
                </MobileDrawer>
              </PhoneFrame>
            );
          },
        },
      ],
    },
    {
      title: "Sheets & Modals",
      stories: [
        {
          id: "mobile-bottom-sheet",
          name: "BottomSheet (Draggable + Exit)",
          docs: "Matches Discord Mobile's centered-header BottomSheet with grouped TableRowGroup & TableRadioGroup sections, draggable handle/header, and slide-down close animation.",
          component: function SheetStory() {
            const [open, setOpen] = useState(true);
            const [updateMode, setUpdateMode] = useState("auto");
            return (
              <PhoneFrame height={640}>
                <div style={{ padding: 20 }}>
                  <Stack gap={12}>
                    <Text variant="heading-md/semibold">BottomSheet</Text>
                    <Text variant="body-sm/normal" color="text-muted">
                      Drag the top handle or header down to dismiss with smooth slide-down animation, or tap the backdrop.
                    </Text>
                    <Button variant="primary" text="Open BottomSheet" onClick={() => setOpen(true)} />
                  </Stack>
                </div>
                <BottomSheet
                  open={open}
                  contained
                  onClose={() => setOpen(false)}
                  title="Phoenix Build Active"
                >
                  <TableRowGroup title="Build">
                    <MobileTableRow label="Host build" sublabel="Unstamped (local or older host)" icon={<SettingsIcon size="md" />} />
                    <MobileTableRow label="App module" sublabel="Native runtime · build 1" icon={<StarIcon size="md" />} />
                  </TableRowGroup>

                  <TableRadioGroup title="Updates" value={updateMode} onChange={setUpdateMode}>
                    <TableRadioRow
                      value="auto"
                      label="Automatic"
                      sublabel="Install OTA updates; download a new build when one is required."
                      icon={<BellIcon size="md" />}
                    />
                    <TableRadioRow
                      value="full"
                      label="Full builds only"
                      sublabel="Skip OTA updates. Notify me when a new build is available."
                      icon={<SettingsIcon size="md" />}
                    />
                    <TableRadioRow
                      value="off"
                      label="Don't update"
                      sublabel="Stay on this build. No update checks or downloads."
                      icon={<TrashIcon size="md" />}
                    />
                  </TableRadioGroup>
                </BottomSheet>
              </PhoneFrame>
            );
          },
        },
        {
          id: "mobile-action-sheet",
          name: "ActionSheet (Message Menu)",
          docs: "Matches Discord Mobile's message long-press ActionSheet with quick reactions row, grouped sections, and swipe-to-dismiss.",
          component: function ActionSheetStory() {
            const [open, setOpen] = useState(true);
            const [last, setLast] = useState("None");
            return (
              <PhoneFrame height={580}>
                <div style={{ padding: 20 }}>
                  <Stack gap={12}>
                    <Text variant="body-sm/normal">Last action: <strong>{last}</strong></Text>
                    <Button variant="primary" text="Open ActionSheet" onClick={() => setOpen(true)} />
                  </Stack>
                </div>
                <ActionSheet
                  open={open}
                  contained
                  onClose={() => setOpen(false)}
                  reactions={[
                    { id: "sob", label: "Sob", content: "😭", onPress: () => setLast("React 😭") },
                    { id: "heart", label: "Heart", content: "❤️", onPress: () => setLast("React ❤️") },
                    { id: "skull", label: "Skull", content: "💀", onPress: () => setLast("React 💀") },
                    { id: "fire", label: "Fire", content: "🔥", onPress: () => setLast("React 🔥") },
                    { id: "sparkles", label: "Sparkles", content: "✨", onPress: () => setLast("React ✨") },
                    { id: "more", label: "More reactions", content: <PlusSmallIcon size="sm" />, onPress: () => setLast("Picker") },
                  ]}
                  reactionCaption="Double-tap a message to 🔥"
                  sections={[
                    {
                      actions: [
                        { id: "reply", label: "Reply", icon: <UsersIcon size="sm" />, onPress: () => setLast("Reply") },
                        { id: "forward", label: "Forward", icon: <StarIcon size="sm" />, onPress: () => setLast("Forward") },
                      ],
                    },
                    {
                      actions: [
                        { id: "copy", label: "Copy Text", icon: <CopyIcon size="sm" />, onPress: () => setLast("Copy Text") },
                        { id: "unread", label: "Mark Unread", icon: <BellIcon size="sm" />, onPress: () => setLast("Mark Unread") },
                        { id: "pin", label: "Pin Message", icon: <StarIcon size="sm" />, onPress: () => setLast("Pin Message") },
                        { id: "reminder", label: "Create Reminder", icon: <SettingsIcon size="sm" />, arrow: true, onPress: () => setLast("Create Reminder") },
                      ],
                    },
                  ]}
                />
              </PhoneFrame>
            );
          },
        },
        {
          id: "mobile-alert-modals",
          name: "AlertModal & Password Prompt",
          docs: "Matches Discord Mobile's centered AlertModal and left-aligned input prompt with animated enter & exit.",
          component: function MobileModalsStory() {
            const [mode, setMode] = useState<"none" | "alert" | "password" | "step">("alert");
            const [pw, setPw] = useState("");
            return (
              <PhoneFrame height={500}>
                <div style={{ padding: 20 }}>
                  <Stack gap={12}>
                    <Button variant="primary" text="Open AlertModal (Centered)" onClick={() => setMode("alert")} />
                    <Button variant="secondary" text="Open Password Modal (Start)" onClick={() => setMode("password")} />
                    <Button variant="secondary" text="Open StepModal" onClick={() => setMode("step")} />
                  </Stack>
                </div>

                <AlertModal
                  open={mode === "alert"}
                  contained
                  onClose={() => setMode("none")}
                  title="You own servers!"
                  body="In order to delete or disable your account you must first transfer ownership of all servers that you own."
                  actions={[{ text: "Okay", variant: "primary" }]}
                />

                <AlertModal
                  open={mode === "password"}
                  contained
                  align="start"
                  onClose={() => setMode("none")}
                  title="Enter Your Password"
                  actions={[
                    { text: "Next", variant: "primary" },
                    { text: "Cancel", variant: "secondary" },
                  ]}
                >
                  <TextInput label="Password" type="password" value={pw} onChange={setPw} />
                </AlertModal>

                <StepModal
                  open={mode === "step"}
                  contained
                  onClose={() => setMode("none")}
                  steps={[
                    { id: "1", title: "Choose Notifications", subtitle: "Step 1 of 2", content: <Text variant="body-sm/normal">Configure push alerts.</Text> },
                    { id: "2", title: "Verify Code", subtitle: "Step 2 of 2", content: <SplitTextInput leadingText="+1" placeholder="Phone number" inputMode="tel" aria-label="Phone number" /> },
                  ]}
                />
              </PhoneFrame>
            );
          },
        },
      ],
    },
    {
      title: "Settings Rows & Controls",
      stories: [
        {
          id: "mobile-settings-rows",
          name: "TableRowGroup (Settings & Profile)",
          docs: "Discord Mobile grouped 16px cards with borderless 24px icons, 56px indented dividers, AvatarPile trailing slot, switches, radios, and sliders.",
          component: function TableRowsStory() {
            const [query, setQuery] = useState("");
            const [notifMode, setNotifMode] = useState("mentions");
            return (
              <div className="mana-mobile" style={{ width: 390, maxWidth: "100%", boxSizing: "border-box", padding: 16, display: "flex", flexDirection: "column", gap: 16, background: "var(--background-base-low)", borderRadius: 32 }}>
                <SearchBar value={query} onChange={setQuery} placeholder="Search" />

                <TableRowGroup title="Account Settings">
                  <MobileTableRow label="Account" icon={<UsersIcon size="md" />} arrow onPress={() => {}} />
                  <MobileTableRow label="Friends" trailing={<AvatarPile items={SAMPLE_AVATARS} max={5} size={26} />} arrow onPress={() => {}} />
                  <TableSwitchRow label="Push Notifications" sublabel="Receive alerts when offline" icon={<BellIcon size="md" />} defaultChecked />
                  <TableCheckboxRow label="Noise Suppression" sublabel="Krisp voice isolation" icon={<MicrophoneIcon size="md" />} defaultChecked />
                  <TableSliderRow label="Output Volume" icon={<VoiceNormalIcon size="md" />} defaultValue={80} />
                </TableRowGroup>

                <TableRadioGroup title="Notification Frequency" value={notifMode} onChange={setNotifMode}>
                  <TableRadioRow value="all" label="All Messages" sublabel="Notify on every message" />
                  <TableRadioRow value="mentions" label="Only @mentions" sublabel="Recommended for active servers" />
                  <TableRadioRow value="none" label="Nothing" />
                </TableRadioGroup>

                <RowButton label="Delete Account" variant="danger" icon={<TrashIcon size="md" />} arrow={false} onPress={() => {}} />
              </div>
            );
          },
        },
        {
          id: "mobile-controls",
          name: "SegmentedControl, FAB, TwinButtons & Coachmark",
          docs: "Built from the Android source: translucent segmented indicator on an overdamped spring, the pill (collapsible) and 56px square FABs, TwinButtons (gap 12), cut-out AvatarPile, and the single-action Coachmark.",
          component: function MobileControlsStory() {
            const [seg, setSeg] = useState("members");
            const [collapsed, setCollapsed] = useState(false);
            const [dismissed, setDismissed] = useState(false);
            const caption = (t: string) => (
              <Text variant="body-md/medium" color="text-subtle">
                {t}
              </Text>
            );
            return (
              <div
                className="mana-mobile"
                style={{
                  width: 390,
                  maxWidth: "100%",
                  boxSizing: "border-box",
                  padding: 16,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  background: "var(--background-base-low)",
                  borderRadius: 32,
                }}
              >
                {caption("SegmentedControl")}
                <SegmentedControl
                  value={seg}
                  onChange={setSeg}
                  items={[
                    { id: "members", label: "Members" },
                    { id: "roles", label: "Roles" },
                    { id: "bans", label: "Bans" },
                  ]}
                />

                {caption("FloatingActionButton (collapsible pill, icon-only)")}
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <FloatingActionButton
                    label="New Message"
                    collapsed={collapsed}
                    icon={<PlusSmallIcon size="md" />}
                    onClick={() => setCollapsed((c) => !c)}
                  />
                  <FloatingActionButton icon={<PlusSmallIcon size="md" />} aria-label="Compose" />
                </div>

                {caption("TwinButtons")}
                <TwinButtons>
                  <Button variant="secondary" size="md" text="Decline" />
                  <Button variant="primary" size="md" text="Accept Invite" />
                </TwinButtons>

                {caption("SplitTextInput")}
                <SplitTextInput leadingText="+1" onLeadingPress={() => {}} placeholder="Phone number" inputMode="tel" aria-label="Phone number" />

                {caption("AvatarPile / GuildIconPile")}
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  <AvatarPile items={SAMPLE_AVATARS} max={4} size={40} />
                  <GuildIconPile items={SAMPLE_AVATARS} max={3} size={40} />
                </div>

                {caption("Coachmark")}
                {!dismissed ? (
                  <Coachmark
                    title="Swipe From Edge"
                    body="Swipe right from the left edge to drag open your channel drawer."
                    placement="none"
                    primaryAction={{ label: "Got it", onPress: () => setDismissed(true) }}
                    onDismiss={() => setDismissed(true)}
                  />
                ) : (
                  <Button variant="secondary" text="Show Coachmark again" onClick={() => setDismissed(false)} />
                )}
              </div>
            );
          },
        },
      ],
    },
  ],
};
