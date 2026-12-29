# Naikelas — Design System Patterns

## Direction & Feel

- **Theme:** Warm Ivory Desk & Soft Y2K Office (ramah untuk siswa SMK/SMA, fresh graduate, dan pencari kerja).
- **Color Palette (Domain-Grounded Tokens in `frontend/src/styles/tokens.css`):**
    - Surfaces: `--desk-canvas` (`#f8f3e6`), `--desk-recessed` (`#f1ead8`), `--paper-sheet` (`#fffdf8`), `--paper-raised` (`#ffffff`), `--manila-tint` (`#f5eedb`).
    - Controls (inset): `--control-bg` (`#f4eee0`), `--control-bg-focus` (`#fffdf8`), `--control-border` (`rgba(74, 61, 51, 0.22)`).
    - Ink (4 levels): `--ink-primary` (`#2e2620`), `--ink-secondary` (`#5c4f45`), `--ink-tertiary` (`#7d6f64`), `--ink-muted` (`#9e9084`).
    - Primary Brand Accent: `--accent-bg` (`#cfe6fa`), `--accent-solid` (`#3a75a8`), `--accent-ink` (`#1d4264`).
    - Semantic Stamps: Mint (selesai/lulus), Butter (catatan Koko AI / sticky note), Lavender (validasi/latihan), Blush (error/peringatan).

## Depth & Spacing

- **Depth Strategy:** Layered transparent `box-shadow` (subtle 1px hairline ring + soft depth shadows) instead of harsh solid borders.
- **Spacing Base Unit:** `4px` grid (`4, 8, 12, 16, 20, 24, 32`).
- **Concentric Radius:** `--radius-window: 12px` · `--radius-card: 10px` · `--radius-control: 6px` · `--radius-pill: 999px`.

## Hierarchy & Typography

- **Display Font:** `Pixelify Sans` (headings with `text-wrap: balance` and tight tracking `-0.015em`).
- **Body Font:** `Plus Jakarta Sans` (15px base, ratio ~1.25, `text-wrap: pretty`).
- **Numeric Data:** Always use `.tabular-nums` (`font-variant-numeric: tabular-nums`) on progress percentages, stage counters, scores, and salaries.
- **Focal Pattern:** One clear focal window per view (e.g., Dashboard active stage CTA + mascot sticky note), followed by supporting layers with asymmetric grid proportions (`7/5`, `8/4`).

## Key Component Patterns

- **PixelWindow:** `12px` radius · `40px` min-height pastel title bar · `--shadow-window` · `20px–28px` body padding.
- **Button (`.y2k-bevel-btn`):** `40px` min-height · `6px` radius · `--shadow-bevel` · `scale(0.97)` on `:active` · `140ms cubic-bezier(0.23, 1, 0.32, 1)`.
- **Card (`.y2k-card`):** `10px` radius · `16px–20px` symmetrical padding · `--shadow-card` (`--shadow-card-hover` when interactive).
- **Input (`.y2k-input`):** `42px` min-height · `6px` radius · inset `--control-bg` darker than `--paper-sheet` · `3px` `--accent-ring` on focus.
- **Stepper:** `48px` min-height buttons · 2 cols mobile / 3 cols tablet / 6 cols desktop · semantic state tinting (active blue, completed mint, locked recessed).
- **Navigation:** Sticky `64px` top bar on desktop + fixed `46px+` hit-target bottom navigation bar on mobile.

## Motion & Accessibility

- Animate only `transform` and `opacity` (never `transition: all`).
- Respect `prefers-reduced-motion: reduce`.
- Maintain minimum `40px–44px` hit areas on all interactive controls and visible `:focus-visible` rings.
