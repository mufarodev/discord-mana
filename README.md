# discord-mana

Mana design system monorepo implementing Discord's tokens, component primitives, icons, composite UI blocks, and interactive playground.

## Packages

| Package | Description |
| --- | --- |
| [`@mana/tokens`](packages/tokens) | CSS custom properties and JSON design tokens (`dark`/`ash`, `light`, `darker`, `midnight`/`onyx` themes, density scales, high contrast, typography, and motion). |
| [`@mana/styles`](packages/styles) | Component stylesheets layered on top of `@mana/tokens`. |
| [`@mana/core`](packages/core) | Framework-agnostic utilities, floating positioning, focus management, calendar math, and toast store. |
| [`@mana/react`](packages/react) | React component library (primitives, buttons, inputs, selection controls, overlays, modals, toasts, Rive expressive buttons, and 640+ icons). |
| [`@mana/elements`](packages/elements) | Framework-agnostic Web Components (`mana-*`) with full parity for `@mana/react` and `@mana/blocks`, plus standard CSS entrypoint (`@mana/elements/css`). |
| [`@mana/blocks`](packages/blocks) | Composite application blocks: `AppShell`, `GuildRail`, `ChannelSidebar`, `UserDock`, `HeaderBar`, `MemberList`, `Message`, `MessageComposer`, `Embed`, `ComponentsV2`, `ServerTag`, `AppTag`, `SettingsModal`, and `Markdown`. |
| [`@mana/playground`](apps/playground) | Interactive Vite playground showcasing all Mana components, blocks, Canary collections, and the icon gallery. |

## Getting Started

```bash
pnpm install
pnpm fetch:markdown
pnpm dev
```

`pnpm fetch:markdown` downloads `discord_markdown_wasm_bg.wasm` into `packages/blocks/assets/` (gitignored) so the Markdown parser and tests can run locally.

## Scripts

```bash
pnpm dev             # Start the playground dev server (port 4174)
pnpm build           # Build all workspace packages and the playground
pnpm typecheck       # Type-check all workspace packages
pnpm test            # Run the Vitest test suite
pnpm fetch:markdown  # Download the markdown WASM parser asset
```
