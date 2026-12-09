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

## Morphing navigation and the brief panel (v4.6)
- `src/lib/morph.js` wraps `document.startViewTransition`. `morph(update, { kind, from, to })`: the source element (a button, card or row) gets the shared transition name `morph` just before the snapshot, the destination selector gets it after React has rendered, so the browser animates one shape into the other. Kinds: `page` (cross-fade + slight rise), `swap` (view/tab changes), `morph` (element to element).
- Persistent pieces keep their own names so they glide instead of blinking: the sidebar pill (`nav-pill`), view tabs (`vtab-active`), settings tabs (`stab-active`).
- `::view-transition` ignores the pointer, so a running transition never blocks a click. Unsupported browsers and reduced-motion run the update immediately.
- **Brief panel**: `.db-split.has-pane` makes the page body a split; `.brief-pane` is exactly 50% wide on the left, the list/board lives in the right half. From a client or campaign drawer a task opens in a wide drawer instead (same `TaskBrief`).
- **Skeleton** sections: `text`, `line`, `links`, `checklist`. Definition on `config_options.meta.skeleton` (shared per type), answers in `tasks.brief_data[sectionId]`.

## Dithered effects (v4.7)
- Engine: `src/lib/dither.js`. One shared full-screen canvas (`.fx-layer`, pointer-events none) at 1/3 resolution so every particle is a 3 px square. A particle is drawn only while its remaining life is above a 4×4 Bayer threshold, so it *thins out* rather than fading; colour steps through a palette as it ages (`PALETTES`: signin, delivered, internal, client, record).
- Triggers go through one event: `emitFx('task-updated' | 'bounce' | 'record' | 'logo', detail)` → `FxLayer` (in `Dither.jsx`). Nothing else touches the canvas.
- `dissolve(el, …)` erases a whole element through a dithered CSS mask (radial from the loop on sign-in, top-down for the loading screen). `Cover` keeps the sign-in scene or loading screen mounted while it plays its exit.
- Still art: `drawStillBurst` (empty/error states), `drawGradient` (header backdrop), `drawLoadingLoop`. All redraw on resize and theme change.
- Gate: `fxAllowed()` = not turned off on this device (`localStorage looper:fx`) and no `prefers-reduced-motion`. Test hook: `window.__fxSlow = n` slows everything n×.

## The sign-in look, app-wide (v4.9)
- **Tokens**: dark `--page #02050D`, `--surface #070D1A` (was navy); new `--page-glow`, `--sheen`, `--glass`, `--glass-2`, `--rim-o`, `--rim-edge` (light theme has its own softer values).
- **Header band**: `PageHeader` (Dither.jsx) = title + subtitle + actions over `DitherBackdrop tone=…` (`violet | blue | teal | pink`; pale and ~40% strength in light theme). Tone per page lives in `PAGE_TONE` (DatabasePage) or the page itself.
- **Glass**: `.modal`, `.drawer`, `.pop`, `.toast` use `var(--sheen), var(--glass)` + backdrop blur; modals get a conic prism rim (`::before`), side panels a 1px spectrum line. `prefers-reduced-transparency` falls back to a solid surface.
- **MiniLoop** (`MiniLoop.jsx` → `LoopCanvas mini`): ~6,000 particles, 2px cells, tighter cursor radius, always on a dark tile; pauses off-screen / hidden tab; one still frame when effects are off.
- **Sign-in page**: no logo block; `.as-wordmark` under the loop (85% down on wide screens, `16% + min(30vw,16vh)` on narrow ones, where the loop is also smaller and higher).

## Panels, menu and view changes (v4.12)
- **Half-page panels.** Inside `.db-split.has-pane` (DatabasePage): a task opens as `.brief-pane` and a client / campaign as `RecordDrawer inline` (`.drawer.record-pane`), both absolutely positioned on the left 50%; New … is `NewRecordModal` → `.create-pane` on the right 50%. `.panel-dim` darkens the page behind them without blocking clicks, so another card can be opened to swap; Esc and ✕ close. Opening / closing / creating use `morph()` (View Transitions): the clicked card or button and the panel share the name `morph`; after creating, the form morphs across to the new record's left panel. Phones: panels are full width. A task opened from inside a client or campaign still uses the overlay drawer (`.drawer-overlay`).
- **Menu.** `.app-shell` is a row: `.sidebar` + `.shell-main` (top bar + `<main>`). Closed = `margin-left: -224px` and `visibility: hidden` (out of the tab order); `.nav-open` on the shell slides it in and the page follows. State is stored in `looper-tasks:nav` (`open` / `closed`, wide screens only). Under 900px the sidebar is `position: fixed` over a scrim, opens with the button, closes on Esc, scrim or choosing a page.
- **View wipe.** `wipe()` in `lib/morph.js` names `.view-area` (`view-transition-name: view-area`) and runs a view transition with `html[data-vt='wipe']`: the root snapshot does not animate (header, tabs, toolbar stay), the old view stays, and the new one is revealed by the `view-wipe` keyframes, a `clip-path` polygon whose left edge trails the right edge by 35% of the height while it rises from below. Used by `selectView` and by the Table / Board switch. Reduced motion or no View Transitions API: instant.
- **Light sign-in.** `AuthScene` sets `data-theme` from `useTheme()`; `.auth-scene[data-theme='light']` restyles the backdrop, card, wordmark and fields; `SceneGlow` takes a `light` palette; `LoopCanvas` takes `light` and switches between `RAMPS` / `RAMPS_L` and `DUSTC` / `DUSTC_L` without rebuilding the loop. `.as-theme` holds a `ThemeToggle`.
- Dialogs (`<Modal>`) still fade and rise (`modal-pop`, 180 ms).

## Audit fixes (v4.11)
- **Phone layout** (`max-width: 899px`): `.topbar` (menu button, 44 px) + off-canvas `.sidebar` (`.open`, scrim, Escape closes, closing on navigation, hidden from tab order when closed); brief pane and drawers full width; dialogs capped to the viewport.
- **Tables**: `td` height 52 px; `.cell-text`/`.cell-title` clamp to two lines; `.sel-chips` do not wrap inside cells.
- **Contrast**: avatars `hsl(h 45% 32%)` with a 10 px minimum initial; `.logo-mark` and `.topbar-mark` use `--accent-fill`; light `--dim` is `#56657E`; ghost buttons on header bands get a solid glass fill. Disabled buttons (`opacity .55`) are exempt from contrast.
- **Hit areas**: `.icon-btn`, `.kcol-hide`, `.swatch-btn` get an invisible `::after` (±4 px, ±9 px on phones); `.opt-flag` labels are 28 px tall.
- **Semantics**: `h1.page-title`; skip link (first element in `.app-shell`, must stay there so the sign-in cover keeps its place in the React tree); `#main` is focusable; Customize tabs use `role=tablist/tab`; Table/Board and the Customize entity switch use `aria-pressed`; the active view button has `aria-current`; `<Modal>` has `role=dialog`, `aria-modal`, `aria-labelledby`, a Tab trap and returns focus on close; `.toasts` is `role=status aria-live=polite`.
- **Tokens**: weights 400/500/600 (`strong`, `b`, headings included); off-grid paddings snapped to 4/8/12.

## Sign-in and registration scene
`AuthScene.jsx` is the full-screen stage for sign-in, registration links and "no access". It is always dark (the theme switch doesn't apply there) and nothing from the app renders behind it.
- **Layers** (back → front): near-black base, two static dithered glows (violet top-left, blue bottom-right), faint blurred blobs and prism bands, the particle loop, film grain, then the glass card. Each layer moves a different distance with the pointer (`--px` / `--py`, smoothed), which is the parallax. The card tilts slightly and its prism-coloured rim slides as you move.
- **The loop** (`LoopCanvas.jsx`): the Looper infinity as ~30,000 dithered particles on a 2D canvas (1 cell = 3 px). The ribbon's surface (a rounded band swept along a figure-8 with one twist) is sampled once; every frame it is rotated in 3D (idle sway + pointer parallax), projected, shaded (diffuse, specular, rim) and drawn with an ordered Bayer dither across a seven-shade ramp (deep blue → bright blue → cyan → white-hot), with hidden-surface culling and a depth buffer. Plus ~380 drifting dust specks. **Cursor:** each particle has a home; within 46 cells of the pointer it is pushed away and curled sideways (and glows while displaced); a spring pulls it home when the cursor moves on or leaves the window. On sign-in the `looper:loop-scatter` event flings every particle outward. No WebGL / three.js needed.
- **Safety nets:** `prefers-reduced-motion` renders one still frame with no parallax and no cursor interaction; it is plain 2D canvas, so there is no WebGL fallback to maintain; the form always works.
- To change the look: particle count, repel radius/strength (`RADIUS`, `PUSH`, `SWIRL`, `SPRING`), colours and lighting in `LoopCanvas.jsx`; the glows in `SceneGlow` (`Dither.jsx`); gradient, prism and card in the "Sign-in / registration scene" block at the end of `app.css`.

## Department curtain (v4.13)
`DeptCurtain.jsx` + `src/lib/particleLogo.js`. A fixed sheet (always dark, like the sign-in scene) translates in from the top; cards fade/drop in with a 70 ms stagger; logos start assembling 0.28 s + 0.09 s per card after the sheet starts.
- **Logos**: each is a cloud of particles with a *home* position that can move (pen highlight travelling along the curve, iris blades turning and breathing, arrow flying into the target and ripples, caret typing three lines). Particles fall in from above, spring to their home (`SPRING 30`, per-second damping), run away from the cursor (`RADIUS/PUSH/SWIRL`, in cells) and are shaded through a 7-step ordered-dither (Bayer) ramp of the department's colour. Cells are 3 px, 2 px on cards narrower than 230 px.
- **Adding a logo**: add a builder to `SHAPES` and a mover to `POS`, then map the department name in `SHAPE` (`DeptCurtain.jsx`). Unknown names get a dithered letter.
- **Safety nets**: effects off or reduced motion → one still frame, no cursor interaction, sheet appears without transition; drawing stops when the tab is hidden and the canvases are removed when the curtain closes.

## What is intentionally not done yet
Page-level redesigns (board cards, drawer, tables, inbox, report scorecards, login layout, command palette, skeleton/empty states, non-drag way to move cards). The foundation is ready for them.
