# discord-mana-ui

Discord's Mana design system packaged as a single umbrella library: design tokens, modular standard CSS, 96 framework-agnostic Web Components, native Svelte 5 & React components (including Discord Mobile web components & NavigationStack), 660+ tree-shakeable icons, composite UI blocks, and IDE autocomplete manifests.

- **Live Playground**: https://mufarodev.github.io/discord-mana/
- **Repository**: https://github.com/mufarodev/discord-mana

## Install

```bash
npm install discord-mana-ui
# or
pnpm add discord-mana-ui
```

## Usage

### React + Composite Blocks (Vite / Next.js App Router & SSR)

All React and block entrypoints include `"use client"` directives and are SSR-safe; `discord-mana-ui/tokens`, `discord-mana-ui/core`, and `discord-mana-ui/icons` are also directly usable in React Server Components.

```tsx
import "discord-mana-ui/css/base";
import "discord-mana-ui/css/themes/darker";
import "discord-mana-ui/blocks.css";
import { ManaProvider, Button } from "discord-mana-ui/react";
import { SparklesIcon } from "discord-mana-ui/icons";
import { AppShell, HeaderBar, MessageItem } from "discord-mana-ui/blocks";

export function App() {
  return (
    <ManaProvider theme="darker">
      <AppShell header={<HeaderBar title="general" />}>
        <MessageItem author="Mufaro" timestamp="10:14 AM" content="Hello **Mana**!" />
        <Button variant="primary" icon={SparklesIcon} text="Send" />
      </AppShell>
    </ManaProvider>
  );
}
```

> Use `import "discord-mana-ui/css"` if you want all 4 themes + high-contrast bundled together, or combine `discord-mana-ui/css/base` with individual theme stylesheets (`dark`, `darker`, `light`, `midnight`, `high-contrast`) to cut CSS size roughly in half.

### Native Svelte 5 + SvelteKit (SSR-ready)

```svelte
<script lang="ts">
  import "discord-mana-ui/css/base";
  import "discord-mana-ui/css/themes/darker";
  import "discord-mana-ui/blocks.css";
  import { ManaProvider, Button, Switch, Modal } from "discord-mana-ui/svelte";
  import { SparklesIcon } from "discord-mana-ui/svelte/icons";
  import { AppShell, HeaderBar, MessageItem } from "discord-mana-ui/svelte/blocks";

  let enabled = $state(true);
  let open = $state(false);
</script>

<ManaProvider theme="darker">
  <AppShell>
    {#snippet header()}<HeaderBar title="general" />{/snippet}
    <MessageItem author="Mufaro" timestamp="10:14 AM" content="Hello native Svelte 5!" />
    <Switch bind:checked={enabled} hasIcon label="Compact mode" />
    <Button variant="primary" icon={SparklesIcon} onclick={() => (open = true)}>Open Modal</Button>
    <Modal bind:open title="Settings">Configured with runes &amp; SSR.</Modal>
  </AppShell>
</ManaProvider>
```

### Web Components (Framework-Agnostic)

```ts
import "discord-mana-ui/css/base";
import "discord-mana-ui/css/themes/darker";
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
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/discord-mana-ui/dist/cdn/mana-base.min.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/discord-mana-ui/dist/cdn/themes/darker.min.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/discord-mana-ui/dist/cdn/mana-blocks.min.css" />
<script src="https://cdn.jsdelivr.net/npm/discord-mana-ui/dist/cdn/mana-elements.min.js"></script>

<mana-provider theme="darker">
  <mana-button variant="primary">Hello Mana</mana-button>
</mana-provider>
```

The CDN script automatically registers all 96 `<mana-*>` custom elements and exposes `window.Mana` (including `Mana.showToast`, `Mana.applyThemeAttributes`, and `Mana.MANA_ELEMENTS`).

### IDE Autocomplete & JSX Types for `<mana-*>`

- **Custom Elements Manifest**: published at `customElements` (`discord-mana-ui/custom-elements.json`) for WebStorm, Storybook, and custom-element tooling.
- **VS Code HTML autocomplete**: add to `.vscode/settings.json`:
  ```json
  {
    "html.customData": ["./node_modules/discord-mana-ui/dist/vscode.html-custom-data.json"]
  }
  ```
- **TypeScript JSX & DOM types**: importing `discord-mana-ui/elements` augments `HTMLElementTagNameMap`; add `import type {} from "discord-mana-ui/elements/jsx";` for typed `<mana-*>` JSX intrinsic elements in React/Preact/Solid.

## Subpath Exports

| Export | Contents |
| --- | --- |
| `discord-mana-ui` | Tokens, core utilities, and Web Components |
| `discord-mana-ui/css` | Full standalone CSS bundle (all themes + high-contrast + component styles) |
| `discord-mana-ui/css/base` | Slim base CSS (primitives + density + typography + motion + component styles; pair with a theme) |
| `discord-mana-ui/css/tokens-core` | Core tokens only (no themes or component styles) |
| `discord-mana-ui/css/themes/*` | Individual themes: `dark`, `darker`, `light`, `midnight`, `high-contrast` (~43 KB each) |
| `discord-mana-ui/css/custom-theme` | Opt-in custom-theme tinting (`--custom-theme-*-color` / `-amount`). Not needed otherwise, and not part of the default bundles |
| `discord-mana-ui/tokens.css` | All CSS custom properties and themes |
| `discord-mana-ui/styles.css` | Component styles only (bring your own tokens) |
| `discord-mana-ui/blocks.css` | Composite blocks & chat stylesheets |
| `discord-mana-ui/tokens` | Token constants and `applyThemeAttributes` (RSC-safe) |
| `discord-mana-ui/tokens.json` | Machine-readable JSON token bundle |
| `discord-mana-ui/core` | Positioning, focus lock, calendar math, toast store (RSC-safe) |
| `discord-mana-ui/elements` | 96 Web Components (`registerManaElements`, SSR-safe) including Discord Mobile web elements |
| `discord-mana-ui/elements/jsx` | TypeScript JSX intrinsic element declarations for all 96 `<mana-*>` tags |
| `discord-mana-ui/elements/svelte` | Svelte `svelte/elements` type augmentation for all 96 `<mana-*>` tags |
| `discord-mana-ui/svelte` | Native Svelte 5 components (`$props`, `$bindable`, actions, reactive toasts, mobile web components, SSR-ready) |
| `discord-mana-ui/svelte/icons` | 672 tree-shakeable native Svelte 5 SVG icons |
| `discord-mana-ui/svelte/icons/<Name>` | One icon per module, e.g. `import SparklesIcon from "discord-mana-ui/svelte/icons/SparklesIcon"` (no 400 KB barrel in dev) |
| `discord-mana-ui/svelte/<dir>/<Name>.svelte` | One component per module, e.g. `import Checkbox from "discord-mana-ui/svelte/inputs/Checkbox.svelte"` (avoids the ~160-file barrel waterfall in `vite dev`) |
| `discord-mana-ui/svelte/blocks` | Native Svelte 5 composite blocks (`AppShell`, `GuildRail`, `ChannelSidebar`, `MessageItem`, `Embed`, `SettingsModal`, etc.) |
| `discord-mana-ui/svelte/mobile` | Native Svelte 5 Discord Mobile web components (`BottomSheet`, `ActionSheet`, `MobileDrawer`, `NavigationStack`, `FloatingTabBar`, `TableRowGroup`, `SegmentedControl`, `NavigatorHeader`, `MobileChatInput`, etc.) |
| `discord-mana-ui/icons` | 640+ tree-shakeable SVG React icons (RSC-safe) |
| `discord-mana-ui/react` | React components (`"use client"`, tree-shakeable icons) |
| `discord-mana-ui/blocks` | `AppShell`, `SettingsModal`, `MessageItem`, `Embed`, `ComponentsV2`, `Markdown`, etc. |
| `discord-mana-ui/custom-elements.json` | Custom Elements Manifest (schema 2.1.0) |
| `discord-mana-ui/vscode.html-custom-data.json` | VS Code HTML Custom Data (version 1.1) |
| `discord-mana-ui/cdn/*` | Pre-minified browser IIFE and CSS bundles (`mana.min.css`, `mana-base.min.css`, `themes/*.min.css`) |

## Performance

- **Ship one theme, not all.** `css/base` + `css/themes/dark` is ~480 KB raw; the full `css` bundle contains every theme and high-contrast.
- **No `color-mix` bloat.** Custom-theme tinting used to duplicate every token of every theme (~1,900 `color-mix(in oklab, …)` declarations). It now lives in `css/custom-theme`, which you only import if you tint themes at runtime.
- **Individual imports.** In `vite dev` the Svelte barrels make the browser fetch every component; import `discord-mana-ui/svelte/<dir>/<Name>.svelte` and `discord-mana-ui/svelte/icons/<Name>` to load only what a page uses (a 3-component page: ~160 → ~38 module requests).
- **Tabs indicator.** The sliding indicator is positioned after hydration; until then a CSS fallback draws the same bar under `[aria-selected="true"]`, so SSR output no longer shows an unmarked tab strip.

### Vue 3

Install `vue` alongside `discord-mana-ui`. Import Vue components from
`discord-mana-ui/vue` and load the shared stylesheet once in your app.

```vue
<script setup>
import { ref } from "vue";
import { Button, ManaProvider, PlusSmallIcon } from "discord-mana-ui/vue";
import "discord-mana-ui/css";

const count = ref(0);
</script>

<template>
  <ManaProvider>
    <Button @click="count++"><PlusSmallIcon size="sm" /> {{ count }}</Button>
  </ManaProvider>
</template>
```

The Vue components wrap the Mana custom elements. Their attributes and DOM
events follow the Web Components API. Icons render as Vue SVG components.
