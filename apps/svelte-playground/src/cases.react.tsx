import React from "react";
import {
  Accordion, Badge, Button, Checkbox, CheckboxGroup, Chip, Collapsible, ComboBox, ConfirmModal, DatePicker,
  Menu, MenuItem, MenuSeparator, Modal, NumberInput, Popover, BaseRadioGroup, RichTooltip, SearchBar, Select, Slider,
  Switch, Tabs, TextArea, TextInput, Tooltip, Text, Tag, TagGroup,
} from "@mana/react";
import {
  Card, Divider, FieldSet, GlobalBanner, Heading, IconButton, IndicatorDot, InlineNotice, NumberBadge, ProgressBar, ProgressCircle,
  Spinner, Stack, TextButton, ToggleButton, ToggleIconButton, ListBox, Calendar, Anchor, Scroller, CloseButton, ButtonGroup, Toast,
  SparklesIcon,
} from "@mana/react";
import { SettingsModal, SettingCategory, SettingRow, GuildRail, ChannelSidebar, UserDock, HeaderBar, MemberList, AppSidebar, AppShell, AppTopBar, AppStatusBar } from "@mana/blocks";
import { SegmentedControl, TableRowGroup, RowButton, TableSwitchRow, TwinButtons, NavigatorHeader, BottomTabBar, FloatingActionButton, AlertModal } from "@mana/react";
import { Table, TableHeader, TableBody, TableRow, TableColumn, TableCell, DateRangePicker, MiniPremiumTooltip, MultiStepPopover, Popout, EditableText, ClickableContainer } from "@mana/react";
import { Embed, MediaMosaic, MessageComponents, MessageComposer, FileAttachment } from "@mana/blocks";
import { Markdown, MessageItem, MessageList, MessageDivider } from "@mana/blocks";
import { PlusSmallIcon as PlusIconR, HashmarkIcon as HashR, SettingsIcon as GearR } from "@mana/react";

const opts = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Bravo" },
  { value: "c", label: "Charlie" },
];

export const CASE_NAMES = [
  "text-input", "text-input-field", "text-input-error", "textarea", "search", "number", "checkbox", "switch", "radio", "checkbox-group",
  "slider", "select", "select-open", "combobox", "combobox-open", "date-picker", "tabs", "buttons", "chip-badge", "tag-group",
  "tooltip", "rich-tooltip", "popover", "menu", "modal", "confirm-modal", "collapsible", "accordion", "settings-inline",
  "spinners", "card", "number-badge", "progress", "inline-notice", "global-banner", "toggle-buttons", "icon-buttons", "text-heading",
  "divider-stack", "fieldset", "indicator-dot", "listbox", "calendar", "anchor", "close-button", "button-group", "toast",
  "button-expressive", "table", "date-range-picker", "mini-premium-tooltip", "multistep-popover", "popout", "editable-text", "clickable-container", "m-segmented", "m-rows", "m-twin", "m-header", "m-tabbar", "m-fab", "m-alert", "embed", "media-mosaic", "message-components", "composer", "file-attachment", "markdown", "message-item", "message-list", "guild-rail", "channel-sidebar", "user-dock", "header-bar", "member-list", "app-sidebar", "app-shell",
];

export function ReactCases({ name }: { name: string }) {
  switch (name) {
    case "text-input": return <TextInput placeholder="Type here" defaultValue="hello" />;
    case "text-input-field": return <TextInput label="Name" description="Shown publicly" placeholder="Type" required />;
    case "text-input-error": return <TextInput label="Email" errorMessage="Invalid email" defaultValue="bad" />;
    case "textarea": return <TextArea label="Bio" rows={3} defaultValue="Hi" showCharacterCount maxLength={100} />;
    case "search": return <SearchBar placeholder="Search" defaultValue="abc" />;
    case "number": return <NumberInput label="Count" defaultValue={3} />;
    case "checkbox": return <Checkbox label="Accept" description="Terms" defaultChecked />;
    case "switch": return <Switch label="Notifications" defaultChecked />;
    case "radio": return <BaseRadioGroup label="Pick" options={[{ value: "x", label: "X" }, { value: "y", label: "Y" }]} defaultValue="x" />;
    case "checkbox-group": return <CheckboxGroup label="Roles" options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} defaultSelectedValues={["a"]} />;
    case "slider": return <Slider label="Volume" defaultValue={40} />;
    case "select": return <Select label="Letter" options={opts} defaultValue="b" />;
    case "select-open": return <OpenSelect />;
    case "combobox": return <ComboBox label="Letter" options={opts} />;
    case "combobox-open": return <OpenCombo />;
    case "date-picker": return <DatePicker label="Date" />;
    case "tabs": return <Tabs items={[{ id: "o", label: "Overview" }, { id: "s", label: "Settings" }]} defaultSelectedId="o" />;
    case "buttons": return (
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Button text="Primary" /><Button text="Secondary" variant="secondary" /><Button text="Critical" variant="critical-primary" /><Button text="Sm" size="sm" /><Button text="Load" loading />
      </div>
    );
    case "chip-badge": return <div style={{ display: "flex", gap: 8 }}><Chip text="Chip" /><Badge type="new" variant="primary" /></div>;
    case "tag-group": return <TagGroup items={[{ id: "1", label: "One" }, { id: "2", label: "Two" }]} />;
    case "tooltip": return <Tooltip text="Copy" keyboardShortcut="⌘C" forceOpen><Button text="Hover" /></Tooltip>;
    case "rich-tooltip": return <RichTooltip title="Locked" body="Requires admin." forceOpen><Button text="Hover" /></RichTooltip>;
    case "popover": return <Popover shouldShow title="Title" body="Body" badge="new" actions={[{ text: "OK", variant: "primary" }]} trigger={<Button text="Pop" />} />;
    case "menu": return <OpenMenu />;
    case "modal": return <Modal open title="Edit" subtitle="Sub" actions={[{ text: "Cancel", variant: "secondary" }, { text: "Save", variant: "primary" }]}>Body text</Modal>;
    case "confirm-modal": return <ConfirmModal open title="Delete?" confirmText="Delete" variant="critical">Cannot undo</ConfirmModal>;
    case "collapsible": return <Collapsible title="Advanced" subtitle="Filters" defaultOpen variant="card">Body</Collapsible>;
    case "accordion": return <Accordion variant="card" defaultValue="s1" items={[{ id: "s1", title: "One", content: "Body 1" }, { id: "s2", title: "Two", content: "Body 2" }]} />;
    case "settings-inline": return (
      <div style={{ height: 480, width: 900 }}>
        <SettingsModal
          inline
          sections={[{ id: "u", title: "User", items: [{ id: "acc", label: "My Account", render: () => <SettingCategory title="Account"><SettingRow title="Row" description="Desc" /></SettingCategory> }, { id: "c", label: "Content" }] }]}
        />
      </div>
    );
    case "spinners": return <div style={{ display: "flex", gap: 12 }}>{(["wanderingCubes", "chasingDots", "pulsingEllipsis", "spinningCircle", "spinningCircleSimple", "lowMotion"] as const).map((t) => <Spinner key={t} type={t} />)}</div>;
    case "card": return <Card type="primary" outline padding={16}>Card body</Card>;
    case "number-badge": return <NumberBadge count={12} />;
    case "progress": return <div style={{ display: "grid", gap: 12 }}><ProgressBar value={40} /><ProgressBar isIndeterminate size="sm" /><ProgressCircle percent={60} /></div>;
    case "inline-notice": return <div style={{ display: "grid", gap: 8 }}><InlineNotice type="info" title="Heads up" message="Something" /><InlineNotice type="critical" message="Broken" onDismiss={() => {}} /></div>;
    case "global-banner": return <GlobalBanner type="info" title="Update" message="New version" primaryAction={{ text: "Reload", variant: "overlay-primary" }} onDismiss={() => {}} />;
    case "toggle-buttons": return <div style={{ display: "flex", gap: 8 }}><ToggleButton pressed text="Bold" /><ToggleIconButton pressed icon={<SparklesIcon size="xs" />} aria-label="Spark" /></div>;
    case "icon-buttons": return <div style={{ display: "flex", gap: 8 }}><IconButton aria-label="x" icon={<SparklesIcon size="xs" />} /><TextButton text="Text" /></div>;
    case "text-heading": return <div><Heading variant="heading-lg/semibold">Heading</Heading><Text variant="body-md/normal">Body</Text></div>;
    case "divider-stack": return <Stack gap={12}><Text variant="body-md/normal">One</Text><Divider /><Text variant="body-md/normal">Two</Text></Stack>;
    case "fieldset": return <FieldSet label="Group" description="Desc"><TextInput label="A" /></FieldSet>;
    case "indicator-dot": return <div style={{ display: "flex", gap: 8 }}><IndicatorDot variant="primary" /><IndicatorDot variant="notification" size="sm" /></div>;
    case "listbox": return <ListBox items={opts.map((o) => ({ ...o, id: o.value }))} defaultSelectedItems={["a"]} aria-label="L" />;
    case "calendar": return <Calendar />;
    case "anchor": return <Anchor href="https://example.com">Link</Anchor>;
    case "close-button": return <CloseButton />;
    case "button-group": return <ButtonGroup size="sm"><Button text="A" variant="secondary" /><Button text="B" /></ButtonGroup>;
    case "toast": return <Toast item={{ id: "1", surface: "default", variant: "success", title: "Saved", message: "Done" } as never} />;
    case "button-expressive": return <Button text="Expressive" variant="expressive" />;
    case "table": return <Table sortDescriptor={{ column: "a", direction: "ascending" }} onSortChange={() => {}}><TableHeader><TableRow><TableColumn sortKey="a">A</TableColumn><TableColumn>B</TableColumn></TableRow></TableHeader><TableBody><TableRow selected><TableCell>1</TableCell><TableCell>2</TableCell></TableRow></TableBody></Table>;
    case "date-range-picker": return <DateRangePicker label="Range" />;
    case "mini-premium-tooltip": return <MiniPremiumTooltip title="Title" eyebrow="Eyebrow" body="Body" shouldShow><Button text="Hover" /></MiniPremiumTooltip>;
    case "multistep-popover": return <MultiStepPopover shouldShow steps={[{ title: "One", body: "First" }, { title: "Two", body: "Second" }]} trigger={<Button text="Pop" />} />;
    case "popout": return <Popout shouldShow renderPopout={() => <div>Popout</div>}>{(p) => <Button text="Trigger" {...p} />}</Popout>;
    case "editable-text": return <EditableText value="hello" onChange={() => {}} />;
    case "clickable-container": return <ClickableContainer onClick={() => {}}>Body</ClickableContainer>;
    case "m-segmented": return <SegmentedControl items={[{ id: "a", label: "One" }, { id: "b", label: "Two" }]} defaultValue="a" />;
    case "m-rows": return <TableRowGroup title="Group" helperText="Help"><RowButton label="Row" sublabel="Sub" trailingText="Val" /><TableSwitchRow label="Switch" defaultChecked /></TableRowGroup>;
    case "m-twin": return <TwinButtons leading={<Button text="Cancel" variant="secondary" />} trailing={<Button text="Ok" />} />;
    case "m-header": return <NavigatorHeader title="Title" subtitle="Sub" leadingAction="back" bordered />;
    case "m-tabbar": return <BottomTabBar items={[{ id: "h", label: "Home", icon: <SparklesIcon size="md" /> }, { id: "s", label: "Search", icon: <SparklesIcon size="md" />, badgeCount: 3 }]} activeId="h" />;
    case "m-fab": return <FloatingActionButton label="New" icon={<SparklesIcon size="sm" />} position="inline" />;
    case "m-alert": return <AlertModal open contained title="Title" body="Body" actions={[{ text: "OK", variant: "primary" } as never]} />;
    case "embed": return <Embed embed={EMBED} />;
    case "media-mosaic": return <MediaMosaic items={IMGS} />;
    case "message-components": return <MessageComponents components={COMPONENTS} />;
    case "composer": return <MessageComposer value="hi" replyingTo={{ author: "Ann", onCancel: () => {} }} onAttachClick={() => {}} />;
    case "file-attachment": return <FileAttachment url="https://x/y.zip" name="y.zip" size={2048} />;
    case "markdown": return <Markdown content={MD} users={{ "1": { name: "Ann" } }} />;
    case "message-item": return <MessageItem author="Ann" authorColor="#e91e63" timestamp="Today at 10:00" content="Hello **world** @<1> `x`" markdown={{ users: { "1": { name: "Ann" } } }} reactions={[{ id: "r", emoji: "👍", count: 2, active: true }]} replyTo={{ author: "Bob", preview: "earlier *msg*" }} />;
    case "message-list": return <MessageList><MessageDivider label="Today" unread /><MessageItem author="Ann" content="hi" timestamp="10:00" /><MessageItem author="Ann" grouped content="again" compactTimestamp="10:01" edited /></MessageList>;
    case "guild-rail": return <div style={{ height: 420, display: "flex" }}><GuildRail homeItem={{ id: "home", name: "Home" }} items={[{ id: "a", name: "Alpha Guild", mentions: 3 }, { id: "f", type: "folder", name: "Folder", defaultExpanded: true, items: [{ id: "b", name: "Beta" }, { id: "c", name: "Gamma", unread: true }] }]} footerItems={[{ id: "add", name: "Add", icon: <PlusIconR size="sm" /> }]} activeId="a" /></div>;
    case "channel-sidebar": return <div style={{ height: 420, width: 260, display: "flex" }}><ChannelSidebar title="Server" onHeaderClick={() => {}} categories={[{ id: "t", label: "Text", onAddClick: () => {}, channels: [{ id: "g", name: "general", unread: true }, { id: "r", name: "random", mentions: 2 }] }, { id: "v", label: "Voice", channels: [{ id: "vc", name: "Lounge", kind: "voice", participants: [{ id: "u", name: "Ann", speaking: true }] }] }]} activeChannelId="r" /></div>;
    case "user-dock": return <UserDock name="Mufaro" username="mufaro" status="online" onToggleMute={() => {}} onToggleDeafen={() => {}} onSettingsClick={() => {}} voiceConnection={{ channelName: "Lounge", onDisconnect: () => {} }} />;
    case "header-bar": return <HeaderBar icon={<HashR size="sm" />} title="general" topic="Welcome" actions={[{ id: "s", label: "Settings", icon: <GearR size="sm" />, active: true }]} searchable />;
    case "member-list": return <MemberList groups={[{ id: "on", label: "Online", items: [{ id: "1", name: "Ann", subtitle: "Playing", status: "online" }, { id: "2", name: "Bob", status: "idle", nameColor: "#e91e63" }] }, { id: "off", label: "Offline", items: [{ id: "3", name: "Cy", status: "offline" }] }]} />;
    case "app-sidebar": return <div style={{ height: 380, width: 240, display: "flex" }}><AppSidebar searchable groups={[{ id: "g", label: "General", collapsible: true, items: [{ id: "a", label: "Home" }, { id: "b", label: "Docs", badge: "3" }] }, { id: "h", items: [{ id: "c", label: "Danger", variant: "destructive" }] }]} activeId="a" /></div>;
    case "app-shell": return <div style={{ width: 900 }}><AppShell height={360} titleBar={{ title: "App" }} sidebar={<div>Sidebar</div>} header={<div>Header</div>} statusBar={<AppStatusBar>Ready</AppStatusBar>}>Content</AppShell></div>;
    default: return <div>unknown case</div>;
  }
}

function OpenSelect() {
  // open via click after mount
  React.useEffect(() => { requestAnimationFrame(() => (document.querySelector('[data-mana-component="select-input-field"]') as HTMLElement)?.click()); }, []);
  return <Select label="Letter" options={opts} defaultValue="b" />;
}
function OpenCombo() {
  React.useEffect(() => { requestAnimationFrame(() => (document.querySelector('[data-mana-component="combobox"] input') as HTMLElement)?.focus()); }, []);
  return <ComboBox label="Letter" options={opts} />;
}
function OpenMenu() {
  React.useEffect(() => { requestAnimationFrame(() => (document.querySelector("#case-root button") as HTMLElement)?.click()); }, []);
  return <Menu trigger={<Button text="Menu" />}><MenuItem label="Edit" /><MenuSeparator /><MenuItem label="Delete" danger /></Menu>;
}

const MD = "# Title\n**bold** *it* ~~s~~ ||spoiler|| `code` <@1> <t:1700000000:R>\n> quote\n- a\n- b\n```js\nlet x = 1\n```";

const EMBED = { type: "rich" as const, title: "Title", description: "Desc", url: "https://example.com", color: 0x5865f2, provider: { name: "Prov" }, author: { name: "Auth", icon_url: "https://x/a.png" }, fields: [{ name: "A", value: "1", inline: true }, { name: "B", value: "2", inline: true }, { name: "C", value: "3" }], thumbnail: { url: "https://x/t.png", width: 80, height: 80 }, footer: { text: "Foot" } };
const IMGS = [1, 2, 3].map((i) => ({ url: `https://x/${i}.png`, width: 400, height: 300, contentType: "image/png" }));
const COMPONENTS = [{ type: 17 as const, accent_color: 0x5865f2, components: [{ type: 10 as const, content: "Hello" }, { type: 14 as const }, { type: 1 as const, components: [{ type: 2 as const, style: 1, label: "Go" }, { type: 2 as const, style: 5, label: "Link", url: "https://x" }] }] }];
