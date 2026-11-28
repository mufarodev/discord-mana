<script lang="ts">
  import { onMount } from "svelte";
  import {
    Accordion, Badge, Button, Checkbox, CheckboxGroup, Chip, Collapsible, ComboBox, ConfirmModal, DatePicker,
    Menu, Modal, NumberInput, Popover, RadioGroup, RichTooltip, SearchBar, Select, Slider, Switch, Tabs,
    TextArea, TextInput, Tooltip, TagGroup, ManaProvider,
    Table, TableHeader, TableBody, TableRow, TableColumn, TableCell, DateRangePicker, MiniPremiumTooltip, MultiStepPopover, Popout, EditableText, ClickableContainer,
    Card, Divider, FieldSet, GlobalBanner, Heading, IconButton, IndicatorDot, InlineNotice, NumberBadge, ProgressBar, ProgressCircle,
    Spinner, Stack, TextButton, ToggleButton, ToggleIconButton, ListBox, Calendar, Anchor, CloseButton, ButtonGroup, Text, Toast,
  } from "@mana/svelte";
  import { SparklesIcon } from "@mana/svelte/icons";
  import { NavigationStack, MobilePage, SegmentedControl, TableRowGroup, RowButton, TableSwitchRow, TwinButtons, NavigatorHeader, BottomTabBar, FloatingActionButton, AlertModal } from "@mana/svelte/mobile";
  import { SettingsModal, SettingCategory, SettingRow, GuildRail, ChannelSidebar, UserDock, HeaderBar, MemberList, AppSidebar, AppShell, AppStatusBar, Embed, MediaMosaic, MessageComponents, MessageComposer, FileAttachment, Markdown, MessageItem, MessageList, MessageDivider, initMarkdown } from "@mana/svelte/blocks";
  import wasmUrl from "../../../packages/blocks/assets/discord_markdown_wasm_bg.wasm?url";
  initMarkdown(wasmUrl).catch(() => {});
  const EMBED = { type: "rich" as const, title: "Title", description: "Desc", url: "https://example.com", color: 0x5865f2, provider: { name: "Prov" }, author: { name: "Auth", icon_url: "https://x/a.png" }, fields: [{ name: "A", value: "1", inline: true }, { name: "B", value: "2", inline: true }, { name: "C", value: "3" }], thumbnail: { url: "https://x/t.png", width: 80, height: 80 }, footer: { text: "Foot" } };
  const IMGS = [1, 2, 3].map((i) => ({ url: `https://x/${i}.png`, width: 400, height: 300, contentType: "image/png" }));
  const COMPONENTS = [{ type: 17 as const, accent_color: 0x5865f2, components: [{ type: 10 as const, content: "Hello" }, { type: 14 as const }, { type: 1 as const, components: [{ type: 2 as const, style: 1, label: "Go" }, { type: 2 as const, style: 5, label: "Link", url: "https://x" }] }] }];
  const MD = "# Title\n**bold** *it* ~~s~~ ||spoiler|| `code` <@1> <t:1700000000:R>\n> quote\n- a\n- b\n```js\nlet x = 1\n```";
  import { PlusSmallIcon, HashmarkIcon, SettingsIcon } from "@mana/svelte/icons";

  let { name }: { name: string } = $props();
  const opts = [
    { value: "a", label: "Alpha" },
    { value: "b", label: "Bravo" },
    { value: "c", label: "Charlie" },
  ];
  let modalOpen = $state(true);
  let menuOpen = $state(false);
  let popOpen = $state(true);
  let pageOpen = $state(false);

  onMount(() => {
    requestAnimationFrame(() => {
      if (name === "select-open") (document.querySelector('[data-mana-component="select-input-field"]') as HTMLElement)?.click();
      if (name === "combobox-open") (document.querySelector('[data-mana-component="combobox"] input') as HTMLElement)?.focus();
      if (name === "menu") menuOpen = true;
    });
  });
</script>

<ManaProvider>
  <div id="case-root" data-case={name} style="padding: 24px; width: 520px;">
    {#if name === "text-input"}
      <TextInput placeholder="Type here" value="hello" />
    {:else if name === "text-input-field"}
      <TextInput label="Name" description="Shown publicly" placeholder="Type" required />
    {:else if name === "text-input-error"}
      <TextInput label="Email" errorMessage="Invalid email" value="bad" />
    {:else if name === "textarea"}
      <TextArea label="Bio" rows={3} value="Hi" showCharacterCount maxlength={100} />
    {:else if name === "search"}
      <SearchBar placeholder="Search" value="abc" />
    {:else if name === "number"}
      <NumberInput label="Count" value={3} />
    {:else if name === "checkbox"}
      <Checkbox label="Accept" description="Terms" checked />
    {:else if name === "switch"}
      <Switch label="Notifications" checked />
    {:else if name === "radio"}
      <RadioGroup label="Pick" options={[{ value: "x", label: "X" }, { value: "y", label: "Y" }]} value="x" />
    {:else if name === "checkbox-group"}
      <CheckboxGroup label="Roles" options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} values={["a"]} />
    {:else if name === "slider"}
      <Slider label="Volume" value={40} />
    {:else if name === "select" || name === "select-open"}
      <Select label="Letter" options={opts} value="b" />
    {:else if name === "combobox" || name === "combobox-open"}
      <ComboBox label="Letter" options={opts} />
    {:else if name === "date-picker"}
      <DatePicker label="Date" />
    {:else if name === "tabs"}
      <Tabs items={[{ id: "o", label: "Overview" }, { id: "s", label: "Settings" }]} value="o" />
    {:else if name === "buttons"}
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        <Button text="Primary" /><Button text="Secondary" variant="secondary" /><Button text="Critical" variant="critical-primary" /><Button text="Sm" size="sm" /><Button text="Load" loading />
      </div>
    {:else if name === "chip-badge"}
      <div style="display: flex; gap: 8px;"><Chip text="Chip" /><Badge type="new" variant="primary" /></div>
    {:else if name === "tag-group"}
      <TagGroup items={[{ id: "1", label: "One" }, { id: "2", label: "Two" }]} />
    {:else if name === "tooltip"}
      <Tooltip text="Copy" shortcut="⌘C" forceOpen><Button text="Hover" /></Tooltip>
    {:else if name === "rich-tooltip"}
      <RichTooltip title="Locked" body="Requires admin." forceOpen><Button text="Hover" /></RichTooltip>
    {:else if name === "popover"}
      <Popover bind:open={popOpen} title="Title" body="Body" badge="new" actions={[{ text: "OK", variant: "primary" }]}>
        {#snippet trigger()}<Button text="Pop" />{/snippet}
      </Popover>
    {:else if name === "menu"}
      <Menu bind:open={menuOpen} items={[{ id: "e", label: "Edit" }, { type: "separator" }, { id: "d", label: "Delete", variant: "danger" }]}>
        {#snippet trigger()}<Button text="Menu" />{/snippet}
      </Menu>
    {:else if name === "modal"}
      <Modal bind:open={modalOpen} title="Edit" subtitle="Sub" body="Body text" actions={[{ text: "Cancel", variant: "secondary" }, { text: "Save", variant: "primary" }]} />
    {:else if name === "confirm-modal"}
      <ConfirmModal open title="Delete?" confirmText="Delete" variant="critical" body="Cannot undo" />
    {:else if name === "collapsible"}
      <Collapsible title="Advanced" subtitle="Filters" open variant="card">Body</Collapsible>
    {:else if name === "accordion"}
      <Accordion variant="card" value="s1" items={[{ id: "s1", title: "One", content: "Body 1" }, { id: "s2", title: "Two", content: "Body 2" }]} />
    {:else if name === "settings-inline"}
      <div style="height: 480px; width: 900px;">
        <SettingsModal inline sections={[{ id: "u", title: "User", items: [{ id: "acc", label: "My Account", render: accountPanel }, { id: "c", label: "Content" }] }]} />
      </div>
    {:else if name === "spinners"}
      <div style="display: flex; gap: 12px;">{#each ["wanderingCubes", "chasingDots", "pulsingEllipsis", "spinningCircle", "spinningCircleSimple", "lowMotion"] as t (t)}<Spinner type={t as never} />{/each}</div>
    {:else if name === "card"}
      <Card type="primary" outline padding={16}>Card body</Card>
    {:else if name === "number-badge"}
      <NumberBadge count={12} />
    {:else if name === "progress"}
      <div style="display: grid; gap: 12px;"><ProgressBar value={40} /><ProgressBar isIndeterminate size="sm" /><ProgressCircle percent={60} /></div>
    {:else if name === "inline-notice"}
      <div style="display: grid; gap: 8px;"><InlineNotice type="info" title="Heads up" message="Something" /><InlineNotice type="critical" message="Broken" dismissible /></div>
    {:else if name === "global-banner"}
      <GlobalBanner type="info" title="Update" message="New version" primaryAction={{ text: "Reload", variant: "overlay-primary" }} dismissible />
    {:else if name === "toggle-buttons"}
      <div style="display: flex; gap: 8px;"><ToggleButton pressed text="Bold" /><ToggleIconButton pressed icon={SparklesIcon} aria-label="Spark" /></div>
    {:else if name === "icon-buttons"}
      <div style="display: flex; gap: 8px;"><IconButton aria-label="x" icon={SparklesIcon} /><TextButton text="Text" /></div>
    {:else if name === "text-heading"}
      <div><Heading variant="heading-lg/semibold">Heading</Heading><Text variant="body-md/normal">Body</Text></div>
    {:else if name === "divider-stack"}
      <Stack gap={12}><Text variant="body-md/normal">One</Text><Divider /><Text variant="body-md/normal">Two</Text></Stack>
    {:else if name === "fieldset"}
      <FieldSet label="Group" description="Desc"><TextInput label="A" /></FieldSet>
    {:else if name === "indicator-dot"}
      <div style="display: flex; gap: 8px;"><IndicatorDot variant="primary" /><IndicatorDot variant="notification" size="sm" /></div>
    {:else if name === "listbox"}
      <ListBox items={opts} value="a" aria-label="L" />
    {:else if name === "calendar"}
      <Calendar />
    {:else if name === "anchor"}
      <Anchor href="https://example.com">Link</Anchor>
    {:else if name === "close-button"}
      <CloseButton />
    {:else if name === "button-group"}
      <ButtonGroup size="sm"><Button text="A" variant="secondary" /><Button text="B" /></ButtonGroup>
    {:else if name === "toast"}
      <Toast item={{ id: "1", surface: "default", variant: "success", title: "Saved", message: "Done" } as never} />
    {:else if name === "button-expressive"}
      <Button text="Expressive" variant="expressive" />
    {:else if name === "table"}
      <Table sortDescriptor={{ column: "a", direction: "ascending" }} onSortChange={() => {}}><TableHeader><TableRow><TableColumn sortKey="a">A</TableColumn><TableColumn>B</TableColumn></TableRow></TableHeader><TableBody><TableRow selected><TableCell>1</TableCell><TableCell>2</TableCell></TableRow></TableBody></Table>
    {:else if name === "date-range-picker"}
      <DateRangePicker label="Range" />
    {:else if name === "mini-premium-tooltip"}
      <MiniPremiumTooltip title="Title" eyebrow="Eyebrow" body="Body" shouldShow><Button text="Hover" /></MiniPremiumTooltip>
    {:else if name === "multistep-popover"}
      <MultiStepPopover open steps={[{ title: "One", body: "First" }, { title: "Two", body: "Second" }]}>{#snippet trigger()}<Button text="Pop" />{/snippet}</MultiStepPopover>
    {:else if name === "popout"}
      <Popout shouldShow>{#snippet renderPopout()}<div>Popout</div>{/snippet}{#snippet children(p)}<Button text="Trigger" {...p} />{/snippet}</Popout>
    {:else if name === "editable-text"}
      <EditableText value="hello" />
    {:else if name === "clickable-container"}
      <ClickableContainer onclick={() => {}}>Body</ClickableContainer>
    {:else if name === "mobile-page"}
      <button id="open" onclick={() => (pageOpen = true)}>open</button>
      <MobilePage bind:open={pageOpen} title="Detail"><div style="padding: 16px;">Body</div></MobilePage>
    {:else if name === "nav-stack"}
      <div style="height: 500px; width: 380px; position: relative;">
        <NavigationStack initialScreen="home" initialTitle="Home">
          {#snippet screen(entry, nav)}
            <div style="padding: 16px;">
              <p>Screen {entry.id}</p>
              <button id="push" onclick={() => nav.push("detail", {}, { title: "Detail" })}>push</button>
              <button id="pop" onclick={() => nav.pop()}>pop</button>
            </div>
          {/snippet}
        </NavigationStack>
      </div>
    {:else if name === "m-segmented"}
      <SegmentedControl items={[{ id: "a", label: "One" }, { id: "b", label: "Two" }]} value="a" />
    {:else if name === "m-rows"}
      <TableRowGroup title="Group" helperText="Help"><RowButton label="Row" sublabel="Sub" trailingText="Val" /><TableSwitchRow label="Switch" checked /></TableRowGroup>
    {:else if name === "m-twin"}
      <TwinButtons><Button text="Cancel" variant="secondary" /><Button text="Ok" /></TwinButtons>
    {:else if name === "m-header"}
      <NavigatorHeader title="Title" subtitle="Sub" leadingAction="back" bordered />
    {:else if name === "m-tabbar"}
      <BottomTabBar items={[{ id: "h", label: "Home", icon: SparklesIcon } as never, { id: "s", label: "Search", icon: SparklesIcon, badgeCount: 3 } as never]} activeId="h" />
    {:else if name === "m-fab"}
      <FloatingActionButton label="New" position="inline">{#snippet icon()}<SparklesIcon size="sm" />{/snippet}</FloatingActionButton>
    {:else if name === "m-alert"}
      <AlertModal open contained title="Title" body="Body" actions={[{ text: "OK", variant: "primary" } as never]} />
    {:else if name === "embed"}
      <Embed embed={EMBED} />
    {:else if name === "media-mosaic"}
      <MediaMosaic items={IMGS} />
    {:else if name === "message-components"}
      <MessageComponents components={COMPONENTS} />
    {:else if name === "composer"}
      <MessageComposer value="hi" replyingTo={{ author: "Ann", onCancel: () => {} }} onAttachClick={() => {}} />
    {:else if name === "file-attachment"}
      <FileAttachment url="https://x/y.zip" name="y.zip" size={2048} />
    {:else if name === "markdown"}
      <Markdown content={MD} users={{ "1": { name: "Ann" } }} />
    {:else if name === "message-item"}
      <MessageItem author="Ann" authorColor="#e91e63" timestamp="Today at 10:00" content="Hello **world** @<1> `x`" markdown={{ users: { "1": { name: "Ann" } } }} reactions={[{ id: "r", emoji: "👍", count: 2, active: true }]} replyTo={{ author: "Bob", preview: "earlier *msg*" }} />
    {:else if name === "message-list"}
      <MessageList><MessageDivider label="Today" unread /><MessageItem author="Ann" content="hi" timestamp="10:00" /><MessageItem author="Ann" grouped content="again" compactTimestamp="10:01" edited /></MessageList>
    {:else if name === "guild-rail"}
      <div style="height: 420px; display: flex;"><GuildRail homeItem={{ id: "home", name: "Home" }} items={[{ id: "a", name: "Alpha Guild", mentions: 3 }, { id: "f", type: "folder", name: "Folder", defaultExpanded: true, items: [{ id: "b", name: "Beta" }, { id: "c", name: "Gamma", unread: true }] }]} footerItems={[{ id: "add", name: "Add", icon: PlusSmallIcon }]} activeId="a" /></div>
    {:else if name === "channel-sidebar"}
      <div style="height: 420px; width: 260px; display: flex;"><ChannelSidebar title="Server" onHeaderClick={() => {}} categories={[{ id: "t", label: "Text", onAddClick: () => {}, channels: [{ id: "g", name: "general", unread: true }, { id: "r", name: "random", mentions: 2 }] }, { id: "v", label: "Voice", channels: [{ id: "vc", name: "Lounge", kind: "voice", participants: [{ id: "u", name: "Ann", speaking: true }] }] }]} activeChannelId="r" /></div>
    {:else if name === "user-dock"}
      <UserDock name="Mufaro" username="mufaro" status="online" onmutetoggle={() => {}} ondeafentoggle={() => {}} onsettingsclick={() => {}} voiceConnection={{ channelName: "Lounge", onDisconnect: () => {} }} />
    {:else if name === "header-bar"}
      <HeaderBar icon={HashmarkIcon} title="general" topic="Welcome" actions={[{ id: "s", label: "Settings", icon: SettingsIcon, active: true }]} searchable />
    {:else if name === "member-list"}
      <MemberList groups={[{ id: "on", label: "Online", items: [{ id: "1", name: "Ann", subtitle: "Playing", status: "online" }, { id: "2", name: "Bob", status: "idle", nameColor: "#e91e63" }] }, { id: "off", label: "Offline", items: [{ id: "3", name: "Cy", status: "offline" }] }]} />
    {:else if name === "app-sidebar"}
      <div style="height: 380px; width: 240px; display: flex;"><AppSidebar searchable groups={[{ id: "g", label: "General", collapsible: true, items: [{ id: "a", label: "Home" }, { id: "b", label: "Docs", badge: "3" }] }, { id: "h", items: [{ id: "c", label: "Danger", variant: "destructive" }] }]} activeId="a" /></div>
    {:else if name === "app-shell"}
      <div style="width: 900px;"><AppShell height={360} titleBar={{ title: "App" }} {sidebar} {header} statusBar={status}>Content</AppShell></div>
    {:else}
      <div>unknown case</div>
    {/if}
  </div>
</ManaProvider>

{#snippet accountPanel()}
  <SettingCategory title="Account"><SettingRow title="Row" description="Desc" /></SettingCategory>
{/snippet}

{#snippet sidebar()}<div>Sidebar</div>{/snippet}
{#snippet header()}<div>Header</div>{/snippet}
{#snippet status()}<AppStatusBar>Ready</AppStatusBar>{/snippet}
