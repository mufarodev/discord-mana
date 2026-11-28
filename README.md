# discord-mana

Mana design system monorepo implementing Discord's tokens, standard CSS, 96 framework-agnostic Web Components, native Svelte 5 & React component libraries (including full Discord Mobile web components & NavigationStack), 660+ tree-shakeable icons, composite UI blocks, and an interactive playground.

- **Live Playground**: https://mufarodev.github.io/discord-mana/
- **npm Package**: https://www.npmjs.com/package/discord-mana-ui

## Install (`discord-mana-ui`)

```bash
npm install discord-mana-ui
# or
pnpm add discord-mana-ui
```

Or use directly in plain HTML via CDN (no bundler required):

```html
<!-- All themes or slim base + single theme -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/discord-mana-ui/dist/cdn/mana-base.min.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/discord-mana-ui/dist/cdn/themes/dark.min.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/discord-mana-ui/dist/cdn/mana-blocks.min.css" />
<script src="https://cdn.jsdelivr.net/npm/discord-mana-ui/dist/cdn/mana-elements.min.js"></script>
```

See [packages/discord-mana/README.md](packages/discord-mana/README.md) for React, Next.js/SSR, modular per-theme CSS, Web Components, and IDE autocomplete setup (`custom-elements.json`, VS Code custom data, JSX types).

## Workspace Packages

| Package | Description |
| --- | --- |
| [`discord-mana-ui`](packages/discord-mana) | Publishable umbrella package bundling all subpath exports (`/css`, `/css/base`, `/css/themes/*`, `/blocks.css`, `/tokens`, `/core`, `/elements`, `/elements/jsx`, `/icons`, `/react`, `/blocks`), IDE manifests, and standalone minified CDN assets. |
| [`@mana/tokens`](packages/tokens) | CSS custom properties and JSON design tokens (`dark`/`ash`, `light`, `darker`, `midnight`/`onyx` themes, density scales, high contrast, typography, and motion). |
| [`@mana/styles`](packages/styles) | Standard flat component stylesheets and custom-element host defaults layered on top of `@mana/tokens`. |
| [`@mana/core`](packages/core) | Framework-agnostic utilities, floating positioning, focus management, calendar math, and toast store. |
| [`@mana/react`](packages/react) | React component library (primitives, buttons, inputs, selection controls, overlays, modals, toasts, Rive expressive buttons, Discord Mobile web components, and 640+ tree-shakeable icons). |
| [`@mana/svelte`](packages/svelte) | Native Svelte 5 runes component library (`$props`, `$bindable`, `{#snippet}`, SSR-ready) with 100 components, blocks & mobile components, plus 667 tree-shakeable icons. |
| [`@mana/elements`](packages/elements) | Framework-agnostic Web Components (`mana-*`, 96 elements) with full parity for `@mana/react`, `@mana/blocks`, and Discord Mobile web components, plus standard CSS entrypoint (`@mana/elements/css`). |
| [`@mana/blocks`](packages/blocks) | Composite application blocks: `AppShell`, `GuildRail`, `ChannelSidebar`, `UserDock`, `HeaderBar`, `MemberList`, `Message`, `MessageComposer`, `Embed`, `ComponentsV2`, `ServerTag`, `AppTag`, `SettingsModal`, and `Markdown`. |
| [`@mana/playground`](apps/playground) | Interactive Vite playground showcasing all Mana components, blocks, Canary collections, and the icon gallery (auto-deployed to GitHub Pages). |

## Development

```bash
pnpm install
pnpm fetch:markdown
pnpm dev
```

`pnpm fetch:markdown` downloads `discord_markdown_wasm_bg.wasm` into `packages/blocks/assets/` (gitignored) so the Markdown parser and tests can run locally.

## Scripts

```bash
pnpm dev             # Start the playground dev server (port 4174)
pnpm build           # Build all workspace packages, discord-mana-ui dist/CDN bundles, and playground
pnpm pack:dist       # Build and pack the discord-mana-ui npm tarball locally
pnpm typecheck       # Type-check all workspace packages
pnpm test            # Run the Vitest test suite
pnpm fetch:markdown  # Download the markdown WASM parser asset
pnpm dev:svelte      # Svelte parity harness (port 4175): /?case=<name> (Svelte) next to /react.html?case=<name> (React)
```

### Keeping Svelte and React in sync

`apps/svelte-playground` renders the same component with the same props in both frameworks. `pnpm test` runs
`apps/svelte-playground/src/__tests__/parity.test.tsx`, which fails when the Svelte DOM (tags, `mana-*` classes,
`data-*`/`aria-*`/`role` attributes, text) drifts from the React DOM. When you add or change a component, add a case to
`cases.react.tsx` and `Parity.svelte`; use the dev server to compare them visually.

## Releasing

Push a semver tag to publish `discord-mana-ui` to npm via GitHub Actions Trusted Publishing (OIDC, no stored `NPM_TOKEN`) and attach the prebuilt CDN bundles and manifests to a GitHub Release:

```bash
git tag v0.1.1
git push origin v0.1.1
```
