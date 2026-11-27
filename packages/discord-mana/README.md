# discord-mana-ui

Discord's Mana design system packaged as a single umbrella library: design tokens, standard CSS, 77 framework-agnostic Web Components, React components & 640+ icons, and composite UI blocks.

## Install

```bash
npm install discord-mana-ui
# or
pnpm add discord-mana-ui
```

## Usage

### React + Composite Blocks

```tsx
import "discord-mana-ui/css";
import "discord-mana-ui/blocks.css";
import { ManaProvider, Button } from "discord-mana-ui/react";
import { AppShell, HeaderBar, MessageItem } from "discord-mana-ui/blocks";

export function App() {
  return (
    <ManaProvider theme="darker">
      <AppShell header={<HeaderBar title="general" />}>
        <MessageItem author="Mufaro" timestamp="10:14 AM" content="Hello **Mana**!" />
        <Button variant="primary" text="Send" />
      </AppShell>
    </ManaProvider>
  );
}
```

### Web Components (Framework-Agnostic)

```ts
import "discord-mana-ui/css";
import "discord-mana-ui/blocks.css";
import { registerManaElements } from "discord-mana-ui/elements";

registerManaElements();
```

```html
<mana-provider theme="darker">
  <mana-stack gap="12">
    <mana-heading variant="heading-lg/semibold">Mana</mana-heading>
    <mana-button variant="primary">Save</mana-button>
    <mana-switch checked has-icon></mana-switch>
  </mana-stack>
</mana-provider>
```

### Plain HTML / CDN (No Build Step)

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/discord-mana-ui/dist/cdn/mana.min.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/discord-mana-ui/dist/cdn/mana-blocks.min.css" />
<script src="https://cdn.jsdelivr.net/npm/discord-mana-ui/dist/cdn/mana-elements.min.js"></script>

<mana-provider theme="darker">
  <mana-button variant="primary">Hello Mana</mana-button>
</mana-provider>
```

The CDN script automatically registers all `<mana-*>` custom elements and exposes `window.Mana` (including `Mana.showToast`, `Mana.applyThemeAttributes`, and `Mana.MANA_ELEMENTS`).

## Subpath Exports

| Export | Contents |
| --- | --- |
| `discord-mana-ui` | Tokens, core utilities, and Web Components |
| `discord-mana-ui/css` | Standalone CSS bundle (tokens + component styles + custom-element defaults) |
| `discord-mana-ui/tokens.css` | CSS custom properties and themes only |
| `discord-mana-ui/styles.css` | Component styles only (bring your own tokens) |
| `discord-mana-ui/blocks.css` | Composite blocks & chat stylesheets |
| `discord-mana-ui/tokens` | Token constants and `applyThemeAttributes` |
| `discord-mana-ui/tokens.json` | Machine-readable JSON token bundle |
| `discord-mana-ui/core` | Positioning, focus lock, calendar math, toast store |
| `discord-mana-ui/elements` | 77 Web Components (`registerManaElements`) |
| `discord-mana-ui/react` | React components and 640+ Mana icons |
| `discord-mana-ui/blocks` | `AppShell`, `SettingsModal`, `MessageItem`, `Embed`, `ComponentsV2`, `Markdown`, etc. |
| `discord-mana-ui/cdn/*` | Pre-minified browser IIFE and CSS bundles |
