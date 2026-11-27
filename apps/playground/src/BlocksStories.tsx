import React, { useMemo, useState } from "react";
import {
  Anchor,
  Badge,
  BellIcon,
  BoostGemIcon,
  Button,
  ChatShieldIcon,
  CircleCheckIcon,
  CircleWarningIcon,
  CreditCardIcon,
  DoorExitIcon,
  GiftIcon,
  InlineNotice,
  KeyIcon,
  KeyboardIcon,
  MicrophoneIcon,
  NitroWheelIcon,
  PaintPaletteIcon,
  Select,
  ShieldIcon,
  ShieldLockIcon,
  showToast,
  Stack,
  SubscriptionIcon,
  Text,
  TextButton,
  TextInput,
  UserCircleIcon,
  UserIcon,
  AccessibilityIcon,
} from "@mana/react";
import {
  SettingCategory,
  SettingDisclosureRow,
  SettingIconTile,
  SettingRow,
  SettingSaveNotice,
  SettingSplit,
  SettingsModal,
  SettingsProfileHeader,
  SettingToggleRow,
  type SettingsSection,
} from "@mana/blocks";
import type { PlaygroundCollection } from "./stories";
import { APP_CHROME_BLOCKS_GROUP } from "./ShellBlockStories";
import { MESSAGES_GROUP } from "./MessageStories";
import { EMBEDS_GROUP } from "./EmbedStories";

function FullSettingsModalDemo({ startModal = false }: { startModal?: boolean }) {
  const [modalOpen, setModalOpen] = useState(startModal);
  const [revealEmail, setRevealEmail] = useState(false);
  const [revealPhone, setRevealPhone] = useState(false);
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const [editingUsername, setEditingUsername] = useState(false);
  const [username, setUsername] = useState("mufaro");
  const [savedUsername, setSavedUsername] = useState("mufaro");

  const [desktopNotifs, setDesktopNotifs] = useState(true);
  const [unreadBadge, setUnreadBadge] = useState(true);
  const [dmFriendsOnly, setDmFriendsOnly] = useState(true);
  const [telemetry, setTelemetry] = useState(false);
  const [compactMode, setCompactMode] = useState(false);
  const [messageDensity, setMessageDensity] = useState("default");

  const [savedPrefs, setSavedPrefs] = useState({
    desktopNotifs: true,
    unreadBadge: true,
    dmFriendsOnly: true,
    telemetry: false,
    compactMode: false,
    messageDensity: "default",
  });

  const dirty =
    username !== savedUsername ||
    desktopNotifs !== savedPrefs.desktopNotifs ||
    unreadBadge !== savedPrefs.unreadBadge ||
    dmFriendsOnly !== savedPrefs.dmFriendsOnly ||
    telemetry !== savedPrefs.telemetry ||
    compactMode !== savedPrefs.compactMode ||
    messageDensity !== savedPrefs.messageDensity;

  const handleSave = () => {
    setSavedUsername(username);
    setSavedPrefs({ desktopNotifs, unreadBadge, dmFriendsOnly, telemetry, compactMode, messageDensity });
    setEditingUsername(false);
    showToast({ text: "Settings saved", variant: "success" });
  };

  const handleReset = () => {
    setUsername(savedUsername);
    setDesktopNotifs(savedPrefs.desktopNotifs);
    setUnreadBadge(savedPrefs.unreadBadge);
    setDmFriendsOnly(savedPrefs.dmFriendsOnly);
    setTelemetry(savedPrefs.telemetry);
    setCompactMode(savedPrefs.compactMode);
    setMessageDensity(savedPrefs.messageDensity);
    setEditingUsername(false);
  };

  const sections = useMemo<SettingsSection[]>(
    () => [
      {
        id: "account-group",
        hideTitle: true,
        items: [
          {
            id: "account",
            label: "Account",
            icon: UserIcon,
            keywords: ["username", "email", "phone", "password", "mfa", "devices", "age"],
            subItems: [
              { id: "account-info", label: "Account Info", keywords: ["username", "email", "phone"] },
              { id: "password-security", label: "Password & Security", keywords: ["mfa", "2fa", "devices"] },
              { id: "account-status", label: "Account Status", keywords: ["age", "standing"] },
              { id: "family-centre", label: "Family Centre" },
            ],
            render: (api) => (
              <>
                <SettingCategory id="account-info" title="Account Info" showDivider>
                  <SettingRow
                    title="Username"
                    trailing={
                      editingUsername ? (
                        <Stack direction="horizontal" gap={8} align="center" fullWidth={false}>
                          <div style={{ width: 170 }}>
                            <TextInput size="sm" value={username} onChange={setUsername} aria-label="Username" />
                          </div>
                          <Button variant="secondary" size="sm" text="Done" onClick={() => setEditingUsername(false)} />
                        </Stack>
                      ) : (
                        <>
                          <Text tag="span" variant="body-md/normal" color="text-default">
                            {username}
                          </Text>
                          <Button variant="secondary" size="sm" text="Edit" onClick={() => setEditingUsername(true)} />
                        </>
                      )
                    }
                  />
                  <SettingRow
                    title="Email"
                    trailing={
                      <>
                        <Text tag="span" variant="body-md/normal" color="text-default">
                          {revealEmail ? "mufaro@gmail.com" : "***********@gmail.com"}
                        </Text>
                        <TextButton
                          variant="primary"
                          text={revealEmail ? "Hide" : "Reveal"}
                          onClick={() => setRevealEmail((v) => !v)}
                        />
                        <Button
                          variant="secondary"
                          size="sm"
                          text="Edit"
                          onClick={() => showToast({ text: "Email editor opened" })}
                        />
                      </>
                    }
                  />
                  <SettingRow
                    title="Phone Number"
                    trailing={
                      <>
                        <Text tag="span" variant="body-md/normal" color="text-default">
                          {revealPhone ? "+1 (555) 019-7111" : "********7111"}
                        </Text>
                        <TextButton
                          variant="primary"
                          text={revealPhone ? "Hide" : "Reveal"}
                          onClick={() => setRevealPhone((v) => !v)}
                        />
                        <Button
                          variant="secondary"
                          size="sm"
                          text="Edit"
                          onClick={() => showToast({ text: "Phone editor opened" })}
                        />
                      </>
                    }
                  />
                </SettingCategory>

                <SettingCategory id="password-security" title="Password & Security" showDivider>
                  <SettingRow
                    title="Password"
                    trailing={
                      <Button
                        variant="secondary"
                        size="sm"
                        text="Edit"
                        onClick={() => showToast({ text: "Password change modal" })}
                      />
                    }
                  />
                  <SettingDisclosureRow
                    title="Multi-Factor Authentication"
                    value="Enabled"
                    onClick={() =>
                      api.pushSubPanel({
                        id: "mfa",
                        title: "Multi-Factor Authentication",
                        render: () => (
                          <SettingCategory
                            title="Multi-Factor Authentication"
                            description="Protect your account with an extra layer of security using passkeys, an authenticator app, or backup codes."
                          >
                            <SettingRow
                              title="Security Keys & Passkeys"
                              description="Use Touch ID, Windows Hello, or a hardware security key."
                              leading={<SettingIconTile icon={<KeyIcon size="md" />} />}
                              trailing={<Button variant="primary" size="sm" text="Register Key" />}
                            />
                            <SettingRow
                              title="Authenticator App"
                              description="Configured and active on your device."
                              leading={<SettingIconTile icon={<ShieldIcon size="md" />} />}
                              trailing={<Badge type={{ text: "Active" }} variant="success" />}
                            />
                          </SettingCategory>
                        ),
                      })
                    }
                  />
                  <SettingDisclosureRow
                    title="Logged-in Devices"
                    value="14 devices"
                    onClick={() =>
                      api.pushSubPanel({
                        id: "devices",
                        title: "Logged-in Devices",
                        render: () => (
                          <SettingCategory
                            title="Logged-in Devices"
                            description="Here are all the devices currently logged in with your account."
                          >
                            <SettingRow
                              title="Linux · Chrome"
                              description="Current device · Active now"
                              trailing={<Badge type={{ text: "Current" }} variant="primary" />}
                            />
                            <SettingRow
                              title="Windows 11 · Discord Canary"
                              description="Warsaw, Poland · 12 minutes ago"
                              trailing={<Button variant="critical-secondary" size="sm" text="Log Out" />}
                            />
                            <SettingRow
                              title="iOS · Discord Mobile"
                              description="Warsaw, Poland · 2 hours ago"
                              trailing={<Button variant="critical-secondary" size="sm" text="Log Out" />}
                            />
                          </SettingCategory>
                        ),
                      })
                    }
                  />
                </SettingCategory>

                <SettingCategory id="account-status" title="Account Status" showDivider>
                  {!noticeDismissed && (
                    <InlineNotice
                      type="info"
                      onDismiss={() => setNoticeDismissed(true)}
                      message={
                        <>
                          Age groups determine whether you can access content and settings meant for adults. You&apos;re
                          in the adult age group (18+), so nothing changes for you.{" "}
                          <Anchor href="#blog">Learn more on our blog</Anchor>
                        </>
                      }
                    />
                  )}
                  <SettingRow
                    leading={<SettingIconTile icon={<UserCircleIcon size="md" />} />}
                    title="Age Group"
                    description={
                      <>
                        You&apos;re in the adult age group (18+) and have access to{" "}
                        <Anchor href="#age">age-restricted content, spaces and settings.</Anchor>
                      </>
                    }
                    trailing={
                      <Text tag="span" variant="body-md/medium" color="text-default">
                        Adult
                      </Text>
                    }
                  />
                  <SettingDisclosureRow
                    leading={
                      <SettingIconTile
                        icon={<CircleCheckIcon size="md" />}
                        color="var(--status-positive)"
                      />
                    }
                    title="Account Standing"
                    description="Your account is in good standing with no active violations."
                    value="All Good"
                    onClick={() =>
                      api.pushSubPanel({
                        id: "standing",
                        title: "Account Standing",
                        render: () => (
                          <SettingCategory
                            title="Account Standing"
                            description="Thanks for following our Community Guidelines!"
                          >
                            <InlineNotice type="success" message="Your account is all good — no restrictions applied." />
                          </SettingCategory>
                        ),
                      })
                    }
                  />
                </SettingCategory>

                <SettingCategory
                  id="family-centre"
                  title="Family Centre"
                  description="Stay connected with family members and manage safety tools together."
                >
                  <SettingDisclosureRow
                    title="Manage Family Connections"
                    value="0 connected"
                    onClick={() => showToast({ text: "Opened Family Centre" })}
                  />
                </SettingCategory>
              </>
            ),
          },
          {
            id: "data-privacy",
            label: "Data & Privacy",
            icon: ShieldLockIcon,
            keywords: ["analytics", "telemetry", "tracking"],
            render: () => (
              <SettingCategory
                title="Data & Privacy"
                description="Control how your usage data is handled across the app."
              >
                <SettingToggleRow
                  title="Use data to improve the experience"
                  description="Allow anonymized diagnostics and crash reports to improve performance."
                  checked={telemetry}
                  onChange={setTelemetry}
                />
              </SettingCategory>
            ),
          },
          {
            id: "messaging",
            label: "Messaging Permissions",
            icon: ChatShieldIcon,
            keywords: ["dm", "direct messages", "spam"],
            render: () => (
              <SettingCategory title="Messaging Permissions">
                <SettingToggleRow
                  title="Allow direct messages from server members"
                  description="Applied when you join a new server. Does not retroactively apply to existing servers."
                  checked={dmFriendsOnly}
                  onChange={setDmFriendsOnly}
                />
              </SettingCategory>
            ),
          },
          {
            id: "notifications",
            label: "Notifications",
            icon: BellIcon,
            keywords: ["desktop", "badge", "sounds"],
            render: () => (
              <SettingCategory title="Notifications">
                <SettingToggleRow
                  title="Enable Desktop Notifications"
                  description="Receive native OS notifications for mentions and direct messages."
                  checked={desktopNotifs}
                  onChange={setDesktopNotifs}
                />
                <SettingToggleRow
                  title="Enable Unread Message Badge"
                  description="Shows a red indicator dot on the app icon when you have unread messages."
                  checked={unreadBadge}
                  onChange={setUnreadBadge}
                />
              </SettingCategory>
            ),
          },
        ],
      },
      {
        id: "billing",
        title: "Billing",
        items: [
          {
            id: "nitro",
            label: "Nitro",
            icon: NitroWheelIcon,
            render: () => (
              <SettingCategory title="Nitro" description="Unlock HD streaming, custom emoji anywhere, and profile perks.">
                <SettingRow title="Current Plan" trailing={<Badge type={{ text: "Nitro" }} variant="expressive" />} />
              </SettingCategory>
            ),
          },
          {
            id: "boost",
            label: "Server Boost",
            icon: BoostGemIcon,
            render: () => (
              <SettingCategory title="Server Boost" description="Support your favorite communities with Server Boosts.">
                <SettingRow title="Available Boosts" trailing={<Text variant="body-md/semibold">2 Boosts</Text>} />
              </SettingCategory>
            ),
          },
          {
            id: "subscriptions",
            label: "Subscriptions",
            icon: SubscriptionIcon,
            badge: <CircleWarningIcon size="xs" color="var(--status-warning, #f0b232)" />,
            render: () => (
              <SettingCategory title="Subscriptions">
                <InlineNotice type="warning" message="Your payment method expires next month." />
              </SettingCategory>
            ),
          },
          {
            id: "gifts",
            label: "Gift Inventory",
            icon: GiftIcon,
            render: () => (
              <SettingCategory title="Gift Inventory" description="Redeem codes and manage gifts you've received.">
                <SettingRow title="Redeem a Code" trailing={<Button variant="primary" size="sm" text="Redeem" />} />
              </SettingCategory>
            ),
          },
          {
            id: "billing-history",
            label: "Billing",
            icon: CreditCardIcon,
            render: () => (
              <SettingCategory title="Billing" description="Payment methods and transaction history.">
                <SettingRow title="Payment Methods" trailing={<Button variant="secondary" size="sm" text="Add Method" />} />
              </SettingCategory>
            ),
          },
        ],
      },
      {
        id: "experience",
        title: "Experience",
        items: [
          {
            id: "appearance",
            label: "Appearance",
            icon: PaintPaletteIcon,
            keywords: ["theme", "density", "compact"],
            render: () => (
              <SettingCategory title="Appearance" description="Customize message display and density.">
                <SettingToggleRow
                  title="Compact Message Display"
                  description="Fit more messages on screen at one time."
                  checked={compactMode}
                  onChange={setCompactMode}
                />
                <SettingRow
                  title="UI Density"
                  description="Adjust spacing across panels and controls."
                  trailing={
                    <div style={{ width: 160 }}>
                      <Select
                        label="UI Density"
                        hideLabel
                        value={messageDensity}
                        onSelectionChange={(v) => setMessageDensity(String(v))}
                        options={[
                          { id: "compact", value: "compact", label: "Compact" },
                          { id: "default", value: "default", label: "Default" },
                          { id: "cozy", value: "cozy", label: "Cozy" },
                        ]}
                      />
                    </div>
                  }
                />
              </SettingCategory>
            ),
          },
          {
            id: "accessibility",
            label: "Accessibility",
            icon: AccessibilityIcon,
            render: () => (
              <SettingCategory title="Accessibility" description="Motion, contrast, and text scaling preferences.">
                <SettingRow title="Sync with OS Reduced Motion" trailing={<Badge type={{ text: "Enabled" }} variant="secondary" />} />
              </SettingCategory>
            ),
          },
          {
            id: "voice",
            label: "Voice & Video",
            icon: MicrophoneIcon,
            render: () => (
              <SettingCategory title="Voice & Video" description="Configure input/output devices and noise suppression.">
                <SettingRow title="Krisp Noise Suppression" trailing={<Badge type={{ text: "On" }} variant="success" />} />
              </SettingCategory>
            ),
          },
          {
            id: "keybinds",
            label: "Keybinds",
            icon: KeyboardIcon,
            render: () => (
              <SettingCategory title="Keybinds">
                <SettingRow title="Toggle Mute" trailing={<Badge type={{ text: "Ctrl+Shift+M" }} variant="secondary" />} />
              </SettingCategory>
            ),
          },
        ],
      },
      {
        id: "logout-group",
        hideTitle: true,
        items: [
          {
            id: "logout",
            label: "Log Out",
            icon: DoorExitIcon,
            variant: "destructive",
            onClick: () => showToast({ text: "Log Out clicked", variant: "critical" }),
          },
        ],
      },
    ],
    [
      editingUsername,
      username,
      revealEmail,
      revealPhone,
      noticeDismissed,
      telemetry,
      dmFriendsOnly,
      desktopNotifs,
      unreadBadge,
      compactMode,
      messageDensity,
    ],
  );

  const sidebarHeader = (
    <SettingsProfileHeader
      name="Mufaro"
      subtitle="Edit Profiles"
      onClick={() => showToast({ text: "Opened Profile Editor" })}
    />
  );

  const sidebarFooter = (
    <>
      <Text variant="footnote/normal" color="text-muted">
        canary 680942 (18dca36)
      </Text>
      <Text variant="footnote/normal" color="text-muted">
        <Anchor href="#privacy">Privacy</Anchor> · <Anchor href="#terms">Terms</Anchor>
      </Text>
    </>
  );

  return (
    <Stack gap={16}>
      <Stack direction="horizontal" align="center" justify="space-between" wrap gap={12}>
        <Text variant="body-sm/normal" color="text-muted">
          1:1 port of Discord&apos;s refreshed Settings Modal (Canary chunks 276530 / 528689 / 36525). Try searching,
          clicking sub-rail anchors, drilling into MFA / Devices, or toggling a setting to trigger the floating Save Bar.
        </Text>
        <Button variant="primary" size="sm" text="Open as Full Modal" onClick={() => setModalOpen(true)} />
      </Stack>

      <SettingsModal
        inline
        sections={sections}
        sidebarHeader={sidebarHeader}
        sidebarFooter={sidebarFooter}
        onClose={() => showToast({ text: "Close clicked (inline preview)" })}
        saveNotice={{ visible: dirty, onSave: handleSave, onReset: handleReset }}
      />

      <SettingsModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        sections={sections}
        sidebarHeader={sidebarHeader}
        sidebarFooter={sidebarFooter}
        saveNotice={{ visible: dirty, onSave: handleSave, onReset: handleReset }}
      />
    </Stack>
  );
}

function SettingPrimitivesStory({ emphasized, showBadge }: { emphasized: boolean; showBadge: boolean }) {
  const [checked, setChecked] = useState(true);
  return (
    <div style={{ maxWidth: 696, width: "100%" }}>
      <SettingCategory title="Setting Row Primitives" description="Reusable rows used inside SettingsModal panels." showDivider>
        <SettingRow
          title="Username"
          badge={showBadge ? "new" : undefined}
          trailing={
            <>
              <Text tag="span" variant="body-md/normal" color="text-default">
                mufaro
              </Text>
              <Button variant="secondary" size="sm" text="Edit" />
            </>
          }
        />
        <SettingDisclosureRow
          title="Logged-in Devices"
          description="Review active desktop, web, and mobile sessions."
          value="14 devices"
          onClick={() => showToast({ text: "Drilled into Devices" })}
        />
        <SettingToggleRow
          title="Enable Desktop Notifications"
          description="Show native alerts when mentioned."
          checked={checked}
          onChange={setChecked}
        />
        <SettingRow
          leading={<SettingIconTile icon={<UserCircleIcon size="md" />} />}
          title="Age Group"
          description="You're in the adult age group (18+)."
          trailing={<Text variant="body-md/medium">Adult</Text>}
        />
      </SettingCategory>

      <SettingCategory title="Split & Save Notice">
        <SettingSplit>
          <TextInput label="Display Name" defaultValue="Mufaro" />
          <TextInput label="Pronouns" defaultValue="he/him" />
        </SettingSplit>
        <SettingSaveNotice
          emphasized={emphasized}
          onReset={() => showToast({ text: "Reset changes" })}
          onSave={() => showToast({ text: "Saved changes", variant: "success" })}
        />
      </SettingCategory>
    </div>
  );
}

export const BLOCKS_COLLECTION: PlaygroundCollection = {
  id: "blocks",
  name: "Blocks",
  groups: [
    APP_CHROME_BLOCKS_GROUP,
    MESSAGES_GROUP,
    EMBEDS_GROUP,
    {
      title: "App Modals",
      stories: [
        {
          id: "blocks-settings-modal",
          name: "SettingsModal",
          component: () => <FullSettingsModalDemo />,
        },
        {
          id: "blocks-setting-primitives",
          name: "Setting Rows & Save Bar",
          component: (p) => <SettingPrimitivesStory emphasized={Boolean(p.emphasized)} showBadge={Boolean(p.showBadge)} />,
          controls: {
            emphasized: { label: "Emphasize Save Bar", type: "boolean", defaultValue: false },
            showBadge: { label: "Show New Badge", type: "boolean", defaultValue: true },
          },
        },
      ],
    },
  ],
};
