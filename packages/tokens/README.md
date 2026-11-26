# Mana Design Tokens (`packages/tokens`)

Framework-agnostic CSS custom properties and JSON tokens reconstructed from **Discord Canary Web** (build `680942`) and verified 1-to-1 against **Discord Android RN** (`355.10 - Stable`).

## Usage

Import the full bundle in any web framework (React, Vue, Svelte, Solid, Angular, Astro, plain CSS):

```css
@import "./css/index.css";
```

Or import individual layers:

| File | Contents |
| --- | --- |
| `css/primitives.css` | `:root` raw color palette (1,720 colors + `-hsl` channels), radii, spacing, sizes, breakpoints, font stacks (including `:lang()` CJK/Cyrillic), and module primitives |
| `css/themes.css` | All 4 themes (`dark`/`ash` default, `light`, `darker`, `midnight`/`onyx`) with `color-scheme`, shadows, and `@supports (color: color-mix(...))` adaptive theming |
| `css/theme-{dark,light,darker,midnight}.css` | Standalone per-theme files for tree-shaking |
| `css/density.css` | Density scales (`default`, `compact`, `cozy`) |
| `css/high-contrast.css` | High-contrast overrides for all 4 themes |
| `css/typography.css` | All 37 Mana Typography Scale variants (`.mana-text-*` classes + `--text-*` variables) |
| `css/motion.css` | Motion tokens (`SUBTLE_SPRING`) |
| `css/experiments.css` | Optional `.visual-refresh` aliases and `.mana-badge-refresh` overrides |
| `json/tokens.json` | Unified machine-readable token bundle for JS/TS/codegen consumers |

## Theme, Density, and High-Contrast Switching

Both Discord's class names and standard `data-*` attributes are supported on `<html>` (or any subtree):

- **Themes**: default is `dark` (`ash`). Switch with `.theme-light` / `data-theme="light"`, `.theme-darker` / `data-theme="darker"`, or `.theme-midnight` / `data-theme="midnight"` (`data-theme="onyx"`).
- **Density**: default is `default`. Switch with `.density-compact` / `data-density="compact"` or `.density-cozy` / `data-density="cozy"`.
- **High Contrast**: enable with `.high-contrast-mode` / `data-high-contrast="true"`.
