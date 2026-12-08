# Looper Tasks — design foundation (v4.3)

The look of the app lives in two files:

| File | What it holds |
|---|---|
| `src/styles/tokens.css` | Every colour, size, radius, shadow and timing — dark and light |
| `src/styles/app.css` | Components. Uses tokens only; no raw hex, no pixel font sizes |

**Rule for all future page work:** reach for a token. If a value you need isn't one, add it to `tokens.css` (both themes) rather than writing it inline. `Customize → Style guide` (developer only) shows every token live.

## Themes
- Dark is the original palette. Light is derived from it (same violet, same hue family, inverted lightness).
- Three-way switch (Light / Match system / Dark) in the sidebar and on the sign-in/registration screens. The choice is stored per device (`localStorage: looper:theme`); the default follows the device. An inline script in `index.html` applies it before first paint, so there is no flash.
- Switch is `[data-theme="dark|light"]` on `<html>`. `color-scheme` is set per theme, so native date pickers, scrollbars and form controls follow.

## Colour
| Role | Tokens |
|---|---|
| Surfaces (low → high) | `--page`, `--surface`, `--surface2`, `--surface3` |
| Borders | `--border`, `--border2` |
| Text | `--text`, `--text-2`, `--muted`, `--dim` |
| Accent (user-settable in Workspace) | `--violet`, `--violet-hover`, `--violet-soft`; derived `--accent-fill` (buttons), `--violet-text` (links, active labels) |
| Status | `--ok --amber --danger --info` (fills) · `*-text` (readable labels) · `*-soft` (tinted backgrounds) |
| Charts | `--chart-delivered / -internal / -client` |

- **Fills vs text.** A status colour that works as a bar or dot often fails as small text on white. Use `--x` for fills and `--x-text` for words.
- **Option colours** (stages, priorities, types — chosen by people) are handed to CSS as `--c` by `badgeStyle()`; `.tag` tints the background and mixes the text toward the page ink in light mode.
- **Contrast.** Every text token passes WCAG AA (4.5:1) on the surfaces it is used on, in both themes; white on `--accent-fill` is 5.2:1. Chart colours pass the dataviz validator (lightness band, CVD separation, contrast ≥ 3:1) in both themes; the legend and the numbers beside each bar carry meaning too, so colour is never the only signal.
- Changing the accent in Workspace still works; the light-theme link colour is derived from it with `color-mix`.

## Type
Geist (text), Noto Sans Georgian (ქართული; the browser falls back to it per glyph), Geist Mono (codes, emails). Self-hosted via `@fontsource-variable/*` — no Google Fonts request. Scale: `--fs-xs 12 · sm 13 · md 14 · lg 16 · xl 18 · 2xl 22 · 3xl 28`. Nothing is smaller than 12 px. Numerals are tabular, so columns of figures line up. Small caps-lock labels were removed; labels are sentence case.

## Shape, space, depth, motion
- Radius: `--r-1 4` keys · `--r-2 6` controls · `--r-3 8` cards · `--r-4 12` containers · `--r-full` pills.
- Spacing on a 4 px grid: `--sp-1 … --sp-7`.
- Depth: `--shadow-1` (raised), `--shadow` (floating), `--lit` (faint top edge). Light theme uses real shadows; dark uses the lit edge plus darker shadow.
- Motion: `--dur-1 120ms` (hover) · `--dur-2 180ms` · `--dur-3 280ms`, `--ease`. Everything is disabled under `prefers-reduced-motion`.
- Keyboard focus: `:focus-visible` ring (inputs get a soft violet halo). Mouse clicks stay quiet.

## What is intentionally not done yet
Page-level redesigns (board cards, drawer, tables, inbox, report scorecards, login layout, command palette, skeleton/empty states, non-drag way to move cards). The foundation is ready for them.
