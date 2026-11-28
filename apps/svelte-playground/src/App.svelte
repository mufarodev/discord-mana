<script lang="ts">
  import {
    Accordion,
    Button,
    Collapsible,
    ComboBox,
    ConfirmModal,
    DatePicker,
    ExpressiveModal,
    Menu,
    Modal,
    MultiStepModal,
    Popover,
    RichTooltip,
    Select,
    Switch,
    Tooltip,
    ManaProvider,
    VoidConfirmModal,
    LayerModal,
    Text,
  } from "@mana/svelte";
  import { SparklesIcon } from "@mana/svelte/icons";
  import {
    SettingsModal,
    SettingCategory,
    SettingRow,
    SettingToggleRow,
    SettingDisclosureRow,
    SettingSplit,
    SettingsProfileHeader,
    type SettingsSection,
  } from "@mana/svelte/blocks";

  const options = [
    { value: "a", label: "Alpha" },
    { value: "b", label: "Bravo" },
    { value: "c", label: "Charlie" },
    { value: "d", label: "Delta" },
  ];
  let sel = $state("b");
  let combo = $state("");
  let modalOpen = $state(false);
  let confirmOpen = $state(false);
  let expressiveOpen = $state(false);
  let voidOpen = $state(false);
  let layerOpen = $state(false);
  let multiOpen = $state(false);
  let settingsOpen = $state(false);
  let settingsInline = $state(false);
  let popOpen = $state(false);
  let menuOpen = $state(false);
  let date = $state("");
  let colOpen = $state(true);
  let toggle = $state(true);
  let unsaved = $state(false);
  let cbItems = $state([{ id: "a", type: "checkbox" as const, label: "Show archived", checked: false }]);

  const sections: SettingsSection[] = [
    {
      id: "user",
      title: "User Settings",
      items: [
        {
          id: "account",
          label: "My Account",
          icon: SparklesIcon,
          subItems: [
            { id: "security", label: "Security" },
            { id: "profile", label: "Profile" },
          ],
          content: "Account",
        },
        { id: "content", label: "Content & Social", content: "Content" },
      ],
    },
    { id: "app", title: "App Settings", items: [{ id: "appearance", label: "Appearance" }, { id: "accessibility", label: "Accessibility" }] },
  ];
</script>

<ManaProvider>
  <div style="padding: 24px; display: grid; gap: 28px; max-width: 760px;">
    <section id="selects" style="display:grid;gap:16px">
      <h3 class="mana-text-heading-md-semibold">Select / ComboBox</h3>
      <div style="width: 320px"><Select options={options} bind:value={sel} /></div>
      <div style="width: 320px"><ComboBox options={options} bind:value={combo} placeholder="Search…" /></div>
      <div style="width: 220px"><DatePicker bind:value={date} /></div>
    </section>

    <section id="overlays" style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
      <Tooltip text="Copy link" shortcut="⌘C" position="top"><Button text="Hover me" variant="secondary" /></Tooltip>
      <RichTooltip title="Experiment locked" body="Requires admin permission to modify rollout." position="bottom">
        <Button text="Rich tooltip" variant="secondary" />
      </RichTooltip>
      <Popover bind:open={popOpen} title="Nitro boost" body="Unlock bigger uploads." badge="new" placement="bottom"
        actions={[{ text: "Got it", variant: "primary", onclick: () => (popOpen = false) }]}>
        {#snippet trigger({ toggle })}<Button text="Popover" variant="secondary" onclick={toggle} />{/snippet}
      </Popover>
      <Menu bind:open={menuOpen} items={[
        { id: "e", label: "Edit", icon: SparklesIcon, trailing: "⌘E" },
        { type: "separator" },
        { id: "d", label: "Delete", variant: "danger" },
      ]}>
        {#snippet trigger({ toggle })}<Button text="Menu" variant="secondary" onclick={toggle} />{/snippet}
      </Menu>
      <Button text="Modal" onclick={() => (modalOpen = true)} />
      <Button text="Confirm" variant="critical-primary" onclick={() => (confirmOpen = true)} />
      <Button text="Expressive" onclick={() => (expressiveOpen = true)} />
      <Button text="Void confirm" onclick={() => (voidOpen = true)} />
      <Button text="Layer" onclick={() => (layerOpen = true)} />
      <Button text="Multi-step" onclick={() => (multiOpen = true)} />
      <Button text="Settings" onclick={() => (settingsOpen = true)} />
      <Button text="Inline settings" onclick={() => (settingsInline = !settingsInline)} />
    </section>

    <section id="cbmenu">
      <Menu items={cbItems} onchange={(item, checked) => { cbItems = cbItems.map((i) => (i.id === item.id ? { ...i, checked } : i)); }}>
        {#snippet trigger({ toggle })}<Button text="Filters" variant="secondary" onclick={toggle} />{/snippet}
      </Menu>
    </section>

    <section id="collapse" style="display:grid;gap:12px">
      <Collapsible bind:open={colOpen} title="Advanced" subtitle="Rollout filters" variant="card">
        <Text variant="body-md/normal">Collapsible body content that should animate closed, not snap.</Text>
      </Collapsible>
      <Accordion variant="card" items={[{ id: "s1", title: "Section 1", content: "Body 1" }, { id: "s2", title: "Section 2", content: "Body 2" }]} value="s1" />
    </section>

    <Modal bind:open={modalOpen} title="Edit profile" subtitle="Changes are public" body="Modal body text." actions={[
      { text: "Cancel", variant: "secondary", onclick: () => (modalOpen = false) },
      { text: "Save", variant: "primary", onclick: () => (modalOpen = false) },
    ]} />
    <ConfirmModal bind:open={confirmOpen} title="Delete server" body="This cannot be undone." variant="critical" confirmText="Delete" />
    <ExpressiveModal bind:open={expressiveOpen} title="Welcome to Nitro" subtitle="Perks await" actions={[{ text: "Continue", variant: "primary", onclick: () => (expressiveOpen = false) }]} />
    <VoidConfirmModal bind:open={voidOpen} header="Leave server?" />
    <LayerModal bind:open={layerOpen} aria-label="Layer"><div style="padding: 32px;">Layer modal</div></LayerModal>
    <MultiStepModal bind:open={multiOpen} steps={[
      { title: "Step one", body: stepBody1 },
      { title: "Step two", body: stepBody2 },
    ]} />
    {#snippet stepBody1()}<Text>First step</Text>{/snippet}
    {#snippet stepBody2()}<Text>Second step</Text>{/snippet}

    <SettingsModal bind:open={settingsOpen} {sections} {unsaved} onsave={() => (unsaved = false)} onreset={() => (unsaved = false)}>
      {#snippet sidebarHeader()}<SettingsProfileHeader name="Mufaro" />{/snippet}
      {#snippet panel(item)}
        <SettingCategory title={item.label} description="Panel description" showDivider>
          <SettingToggleRow title="Enable thing" description="Toggle row" bind:checked={toggle} onchange={() => (unsaved = true)} />
          <SettingDisclosureRow title="Language" value="English" onclick={() => {}} />
          <SettingRow title="Plain row" description="Description" />
        </SettingCategory>
        <SettingCategory id="security" title="Security">
          <SettingSplit><SettingRow title="Two-factor" /></SettingSplit>
        </SettingCategory>
        <SettingCategory id="profile" title="Profile"><SettingRow title="Display name" /></SettingCategory>
      {/snippet}
    </SettingsModal>
    {#if settingsInline}
      <div style="height: 520px;">
        <SettingsModal inline {sections}>
          {#snippet panel(item)}<SettingCategory title={item.label}><SettingRow title="Row" /></SettingCategory>{/snippet}
        </SettingsModal>
      </div>
    {/if}
  </div>
</ManaProvider>
