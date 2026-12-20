---
name: Digi Injector
description: A payload builder that draws a Digispark sketch as a timed event track.
colors:
  ground: "#0A0B10"
  panel: "#11131A"
  raised: "#171A23"
  track: "#0E1016"
  line: "#252936"
  line-strong: "#363B4D"
  ink: "#E8EAF2"
  dim: "#9AA0B4"
  faint: "#6A7086"
  accent: "#5C8DFF"
  accent-hi: "#7FA3FF"
  accent-ink: "#06091A"
  key: "#FF5FA0"
  print: "#B79CFF"
  event-ink: "#12060D"
  ok: "#4FD08A"
  ok-tint: "#102319"
  caution: "#F5B945"
  caution-tint: "#2A2110"
  danger: "#FF6B63"
  danger-tint: "#2A1416"
typography:
  display:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 650
    lineHeight: 1.3
    letterSpacing: "-0.005em"
  body:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.01em"
  code:
    fontFamily: "Spline Sans Mono, ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.7
  data:
    fontFamily: "Spline Sans Mono, ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.2
    fontFeature: "'tnum'"
rounded:
  block: "3px"
  control: "4px"
  panel: "6px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  xxl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hi}"
  button-ghost:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-danger:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.danger}"
    rounded: "{rounded.control}"
    height: "40px"
  button-flash:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.caution}"
    rounded: "{rounded.control}"
    height: "40px"
  field:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "40px"
  panel:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.panel}"
    padding: "16px"
  timeline-track:
    backgroundColor: "{colors.track}"
    rounded: "{rounded.panel}"
    height: "48px"
  event-keystroke:
    backgroundColor: "{colors.key}"
    textColor: "{colors.event-ink}"
    rounded: "{rounded.block}"
  event-print:
    backgroundColor: "{colors.print}"
    textColor: "{colors.event-ink}"
    rounded: "{rounded.block}"
  notice-caution:
    backgroundColor: "{colors.caution-tint}"
    textColor: "{colors.caution}"
    rounded: "{rounded.control}"
  notice-error:
    backgroundColor: "{colors.danger-tint}"
    textColor: "{colors.danger}"
    rounded: "{rounded.control}"
  notice-success:
    backgroundColor: "{colors.ok-tint}"
    textColor: "{colors.ok}"
    rounded: "{rounded.control}"
---

# Design System: Digi Injector

Status: directional spec written before the build (replaces the "Phosphor Terminal" system, which is discarded and is anti-reference only). After the build, the shipped documenter re-verifies every value against `src/app/globals.css` and writes `.impeccable/design.json`.

## Overview

**Creative north star: "The Clock Under the Code."** A Digispark sketch is a short script of timed events: wait, press a key, type some text. The product draws that script as what it is, a ruled horizontal track where a delay is a literal gap and keystrokes and typed text are sized blocks, and everything else in the app (the list, the sketch, the compile dock) is quiet equipment around that track.

Physical scene: a tinkerer at a desk in the evening, one monitor, a Digispark in a drawer or already in a USB port. A dark ground is forced by that scene, not by the category. The ground is blue-slate rather than neutral black or green-black, so it reads as an instrument surface and not a terminal.

Mode: Operate. Scanability and consistency lead. Ambition shows as one decisive hero (the timeline), a strict color vocabulary where each hue means one thing, and precise craft in every state. Controls are plain and familiar; the track is the signature.

What it refuses:
- The terminal costume (green or amber on black, blinking cursor, fake window dots). The old look is the anti-reference.
- The generic "styled list in a card stack" for the builder.
- Neon glow, gradient text, glass, and one-sided accent stripes.
- Mono type as decoration. Mono appears only where the content is code, a time, or a byte count.

## Colors

Strategy: **Restrained**. Tinted blue-slate neutrals plus one accent, with three event hues that are data, not decoration. Color never carries meaning alone; kinds also differ by shape and label.

- **Ground** (`#0A0B10`): page. **Panel** (`#11131A`): every panel. **Raised** (`#171A23`): fields, hovered and dragged rows. **Track** (`#0E1016`): recessed lane the events sit in.
- **Line** (`#252936`) is the 1px panel border and ruler baseline. **Line-strong** (`#363B4D`) is the secondary button border and decorative separators only. Ruler ticks and the wait hatch use **Faint** (`#6A7086`, 3.87:1 on `track`) so the delay mark meets the 3:1 non-text rule. Neither is used as the boundary of an input (see Faint).
- **Ink** (`#E8EAF2`, 15.4:1 on panel) body text. **Dim** (`#9AA0B4`, 7.1:1) helper text, labels, boilerplate code. **Faint** (`#6A7086`, 3.8:1 on panel) is non-text only: input borders, and drag handle and delete icons at rest. Never for text a user must read.
- **Accent** (`#5C8DFF`, 5.9:1 on panel; ink on it 6.3:1): primary action (Add line, Compile), focus ring, playhead, compile progress fill, links. Hover `#7FA3FF`.
- **Key** (`#FF5FA0`) keystroke blocks. **Print** (`#B79CFF`) typed-text blocks. Both carry `#12060D` label text (above 6.9:1). Wait has no fill: a hatched gap (strokes in `faint`) with a `dim`-toned label.
- **Caution** (`#F5B945`) means hardware: the Flash control, the "unverified on real hardware" notices, the flashing progress fill. **OK** (`#4FD08A`) only for a finished compile. **Danger** (`#FF6B63`) only for Clear Screen, delete, errors. Each has a tint (`caution-tint`, `ok-tint`, `danger-tint`) for notice backgrounds.

Rules:
- The Accent is used on well under 10% of the surface. The timeline's three event hues are the loudest thing on screen by design.
- Blue means "software action", amber means "touches hardware". They never swap roles.
- Key vs Print contrast is only 1.25:1, so they are distinguished by shape (see Components) and always carry a label, never color alone.

## Typography

- **Schibsted Grotesk** (variable, weights 400 to 800) for headlines, titles, buttons, labels and prose. It is a sharp, slightly condensed grotesque with real weight at 800; it is not on the saturated-default list. Loaded with `next/font/google` as `--font-grotesk`.
- **Spline Sans Mono** (400, 500, 600) only for: the sketch window and its list rows, key/modifier/delay/text field values, ruler and block labels, byte counts, and compile logs. Loaded as `--font-code`.
- Fallbacks: `system-ui, sans-serif` and `ui-monospace, "SF Mono", Menlo, Consolas, monospace`. If the build cannot fetch fonts (offline), use the fallbacks with the same tokens and say so in the build report.
- Scale (px): 28 display (the hero h2, 800, the loudest type on the main screen), 24 gate title, 16 title (weight 650; also the Timeline h2), 14 body and controls, 13 code, 12 label and helper, 11 data (ruler, block labels, legend). 11px is the floor and only for mono data on `track` or `panel`.
- Display: weight 800, tracking `-0.02em`, `text-wrap: balance`. Body measure capped at 62ch. Numerals in ruler, blocks, byte counts use `tabular-nums`.
- Buttons: 14px, weight 600, sentence case, no uppercase. No kicker or eyebrow text anywhere.

## Layout

- Single shared column: header content and main content are each wrapped in `mx-auto w-full max-w-[1080px] px-4 sm:px-8` (padding inside the 1080px box, so content is 1016px wide, starting 32px in), vertical rhythm `py-8`; `<main>` and `Builder` add no horizontal padding or max-width of their own. The column is a full 1080px at every viewport of 1144px or more, so 1280 and 1440 render identically. Desktop-first; below 640px the layout stacks and the timeline scrolls horizontally. The product is desktop-only in practice, so mobile only needs to not break.
- Page order: header, hero, toolbar, **Timeline**, add-line form, sketch window with the editable list, compile dock, footer.
- Spacing scale: 4, 8, 12, 16, 24, 40. Panel padding 16 (`p-4`), 20 from `sm`. Gap between stacked panels 16. More space above than below a heading (hero h2: `mb-2`, section above it 40).
- Header: 56px, `panel` ground, content row in the shared column above, so the lockup, toolbar and Timeline share one left edge at every width; 1px `line` bottom border and a one-axis ruler edge (ticks every 12px, taller every 60px, in `line-strong`, 6px high, pinned to the border) spanning the full viewport. The ruler edge is the only decorative texture and it is justified as a measuring scale.
- Hero (rendered; supported-browser branch only): h2 in `display` (28px, 800, `-0.02em`, `text-wrap: balance`) reading "A payload is a sequence of timed events.", then one sentence of body copy in `dim`, `max-w-[62ch]`: "Pick actions or a template, then compile in this tab. No Arduino IDE, no C." The sentence does not mention flashing; Flash appears only beside its unverified-hardware note in the dock, and in the footer.

## Elevation & Depth

Flat. Depth comes from tonal steps (`ground` to `panel` to `raised`) and 1px borders. Declared once: **borders, no resting shadows**. The only shadow in the app is the dragged list row (`0 10px 24px -12px rgb(0 0 0 / 0.6)`, offset and blurred) together with a 1px `accent` outline. Focus is a 2px `accent` outline with 2px offset on every focusable element, applied globally with `:focus-visible`.

## Shapes

Square-leaning, instrument-like: 3px event blocks, 4px controls, 6px panels and the track. No pills. Progress and budget meters are 10px-tall rectangles with the same 3px radius, never fully round. Event blocks have 2px of track-colored separation on their right edge so adjacent blocks read as separate, implemented as `box-shadow: 2px 0 0 0 var(--color-track) inset` (not a `border-right`), so it does not add to the element's content/border box and does not shift the container-query width threshold used for label hiding (see Components, Timeline, "Horizontal overflow").

## Components

**Timeline (signature, new).** Panel with a title row, ruler, one 48px lane, and a foot row.
- Title row: "Timeline" (title, 16) then `setup() · 8 events` in `data`/`dim` (singular at exactly 1: `1 event`; `0 events` when empty); right side `Delays total 1.8s` in `data`.
- Scale: 7 to 12 px per layout unit. The lane is `max(units*7px, min(100%, units*12px))` wide and left-aligned, so a short timeline (for example `lock-screen`, 36 lu = 432px) is not stretched; the remainder of the panel is empty `track`.
- Ruler: 20px tall above the lane, baseline `line`, ticks 6px `faint`, tick labels in `data` `dim`, positioned by layout units so ticks sit where that elapsed time falls on the lane. Left edge always labeled `0`.
- Lane: recessed `track`, `rounded.panel`, clip overflow. The 1px `line` border is a `box-shadow: 0 0 0 1px` ring, not a CSS border, so it takes no layout space and segments are exactly `units / totalUnits` of the ruler box. Segments are CSS grid columns sized in proportional `fr` units.
  - **Wait** (delay): no fill, 135-degree 1px hatch in `faint` on a 6px pitch, label centered in `data`/`dim` (`500ms`, `1.5s`). A wait that was compressed (over 2 s) shows a small `//` break glyph before its label. The wait label and the `//` glyph sit on a `track`-colored chip (`padding: 0 3px`) so `dim` text keeps 7.3:1 instead of overlapping the hatch (`dim` on `line-strong` is only 4.27:1).
  - **Keystroke**: solid `key` block, full lane height, with a 3px cap along the top edge (`event-ink` at 60%, 3.49:1 on `key`, meeting the 3:1 non-text rule) so it reads as a key-down mark. Label like `Win+R`, `Enter`, in `data` weight 600, `event-ink`.
  - **Print**: solid `print` block, full lane height, with two 1px horizontal text-line marks at 60% `event-ink` (3.87:1 on `print`) near the bottom (suggesting a typed line). Label is the quoted text, truncated with an ellipsis: `"notepad"`.
  - **Invalid** (a line the sketch would reject): `danger` 1px dashed outline, hatch in `danger-tint`, label `?`.
- Foot row: legend (three 10px swatches: hatch, key, print, with labels `wait`, `keystroke`, `print`) and a one-line `label`-size note: "Gap width shows delay time (waits under 50 ms are drawn at a minimum width). Keystrokes and typed text take no time on this ruler and are drawn as marks. Scale adjusts to fit as events are added." plus " Delays over 2 s are compressed (//)." only when at least one wait is compressed, plus "Wait labels are rounded to the nearest tenth of a second; the exact value is in the block's title." whenever any wait has a duration greater than 0.
- Playhead: a 2px `accent` line with a 7px triangle head. It exists only in the load sweep animation (see Motion): keyframes `0% {left:0; opacity:1} 85% {opacity:1} 100% {left:100%; opacity:0; visibility:hidden}` with `animation-fill-mode: forwards`, so it ends invisible at the right edge and never snaps back.
- Empty state: the lane shows a dashed `line-strong` outline, the ruler keeps its `0` label plus unlabeled ghost ticks at fixed 10% intervals, and centered `dim` label text: "No events yet. Add an action or load a template to see it here."
- Horizontal overflow: the lane's inner track is at least `totalUnits * 7px` wide and the scroll wrapper scrolls on x. Layout units: keystroke 8, print 8.75 to 26, wait `ms / 25` up to 2 s (80), then log-compressed to a cap of 160. Every shipped template fits the 974px lane (1080 column, minus 2x32 page padding, 2x20 panel padding, 2px lane ring) at 1280 and 1440px with no scrollbar (largest: 947px). Blocks narrower than 36px hide their label (only waits under about 130 ms; hover `title` still names them). Labels have 4px horizontal padding; a keystroke label longer than 7 characters ellipsizes, with the full name in `title` and the list.

**Sketch window.** Panel with a 36px header strip (`generated_code.ino` in `data`/`dim`, bottom border `line`), then the code body in `code` type. Boilerplate `<pre>`s are `dim`; list rows are `ink`. The fake window dots from the old look are removed. Empty list shows the existing hint text in `dim`, with no blinking cursor.

**List row.** `raised` background on hover, 4px radius, 36px tall. `li` is `flex items-center gap-2 min-w-0` (not `justify-between`, so the numeral, content and delete button lay out left to right instead of spreading across the row). Visual order: index numeral (`dim`, 11px mono, tabular, drawn with a CSS counter and `content: counter(line) / ""` so it adds no text to the row's accessible name, `flex-shrink: 0`) → drag handle → an 8px kind chip (3px radius) in the matching event color (`key`, `print`, hatched for delay, danger dashed for a line the sketch rejects (`data-fn="invalid"`), via `data-fn` on the `li` and drawn on `code::before` so it scrolls with the code) → the sketch line (inside a `min-w-0 flex-1` span so it still truncates) → delete button (`shrink-0`). Handle and delete icons are `faint` at rest and `ink` / `danger` on hover. Dragging: `raised` fill, 1px `accent` outline, the shadow above.

**Buttons** (40px, 4px radius, 14px/600):
- `button-primary`: accent fill, `accent-ink` text, hover `accent-hi`. Used for Add line and Compile.
- `button-ghost` (Download .ino File): `panel` fill, 1px `line-strong` border, `ink` text, hover `raised`.
- `button-danger` (Clear Screen): `panel` fill, 1px `danger` at 40% border, `danger` text, hover `danger-tint`.
- `button-flash` (Flash): `panel` fill, 1px `caution` border, `caution` text, hover `caution-tint`. Outline, not filled, on purpose: the action is unverified on real hardware and must not be the loudest control on the page.
- Disabled: 40% opacity, `not-allowed`. Active: `translateY(1px)`.

**Fields**: 40px, `raised` fill, 1px `faint` border (3.5:1 on raised, the non-text minimum), 4px radius. Hover border `dim`, focus border `accent` plus the global ring. `.field-mono` sets `code` type for key, modifier, delay and text controls; Function and template selects use the grotesk. Selects use a custom chevron in `dim`. Inline validation error: `danger` text with a leading 12px icon, no side stripe.

**Compile dock** (panel `aria-label="Compile and flash"`): top row has Compile, Flash, and the caution notice right-aligned (`caution-tint` fill, 1px `caution` at 30%, 12px triangle icon, text "Flashing is unverified on real hardware."). Below: the helper line (20 MB, `dim`), then the state area, then a divider and the driver/bootloader paragraph in `label` type.
- Idle: nothing in the state area; Flash disabled.
- Compiling: `role="progressbar"` rendered as a 10px ruled meter, `track` fill with ten 1px `line-strong` division ticks, `accent` fill with a 2px brighter leading edge. At fraction 0 an indeterminate 30%-wide `accent` segment sweeps. Beneath it the log line in `data`/`dim` with a 6px `accent` square marker (no `>` prompt).
- Flashing: same meter, fill `caution`, marker `caution`. The status text (the flasher's own phase labels) sits where the log did.
- Success (compiled): a `notice-success` row, check icon + the existing text `Compiled: N / 6012 bytes` in `ok`, then, as a sibling of the text span inside a `div` (not a `p`), a 10px **byte budget** meter: `ok` fill at `N / 6012` of the width, ruled with the same ten ticks, `aria-hidden`. Flash becomes enabled.
- Error: `notice-error` panel on the existing `role="alert"` `<pre>`: full 1px `danger` at 45% border, `danger-tint` fill, `danger` mono text, an "Error" label drawn with `::before` in `label` type. No one-sided stripe.

**Browser gate** (`role="alert"`): centered panel, `max-w-xl`, `panel` fill, 1px `line` border, 32px padding. Authored SVG at 280x64: a ruler with ticks, a lane with three muted `line-strong` blocks and one `danger` dashed hatched block, labeled by its shape only. Title 24/800 `ink`. Body in `dim` with browser names in `ink`. The existing text is unchanged.

**Header**: logo lockup (h1, `next/image`, 240x32 file shown at 28px tall from `sm`), right side `Digispark / ATtiny85` in `data`/`dim`, hidden below `sm`. **Footer**: 1px top border, caution triangle icon, the existing disclosure text in `label` `dim`, centered, with the icon and text on one line.

## Motion

Tokens: `--dur-fast: 120ms` (color, border), `--dur-base: 160ms` (block and row entrance, fades), `--dur-slow: 280ms` (progress width), `--dur-sweep: 700ms` (playhead). Easing token `--ease-expo: cubic-bezier(0.16, 1, 0.3, 1)` (exponential ease-out) for all; named `--ease-expo` rather than `--ease-out` because Tailwind v4 already defines a built-in `--ease-out` theme variable used by the `ease-out` utility class, and redeclaring that name in `:root` would silently change it.
- **The one authored sweep:** loading a template sweeps a playhead across the lane once, left to right over 700ms, then fades out over the last 15% of the sweep (keyframes in Components). Nothing else sweeps (new elements still get the 160ms entrance below, which is a mount animation, not a sweep). It is triggered by a counter incremented in `loadTemplate` and used as the playhead element's React `key`.
- Entrance: a new timeline block or list row fades in over 160ms with `scaleX(0.85)` from the left (blocks, keyframe `tl-in`) or `translateY(-4px)` (rows). No stagger.
- Hover and active: color and border only. No scaling, no bounce.
- Progress: width transitions 280ms. Indeterminate segment loops linearly at 1.2s, `accent` while compiling and `caution` while flashing.
- Reorder and delete update instantly.
- `prefers-reduced-motion: reduce`: all animations and transitions collapse to 0.01ms, the playhead is `display: none`, the indeterminate segment becomes a static 30% segment.

## Brand assets

All assets are authored SVG geometry on a dark tile, because the app is dark-only. Files replace the old ones at the same paths.
- **Mark** (`public/brand/logo-mark.svg`, 64x64): the product in miniature. A `panel` tile with a 2px `line-strong` stroke (rx 12) holds a 20px-tall lane with a `key` block, a wider `print` block and a smaller `key` block, crossed by an `accent` playhead with a triangular head. It is a timeline with the cursor on it.
- **Wordmark** (`public/brand/wordmark.svg`): the fixed name in Title Case, "Digi Injector", in Schibsted Grotesk ExtraBold converted to outlined paths (no `<text>`), `ink` fill. Exactly three letters have dots (the two i's in "Digi" and the j in "Injector"; the capital I has none), replaced left to right by small squares in `key`, `print` and `accent`: three events in the name.
- **Lockup** (`public/brand/logo-lockup.svg`, viewBox `0 0 240 32`): mark at 32px, 10px gap, wordmark.
- **Favicon** (`public/favicon.svg`, `public/favicon.ico` 16/32/48, `public/apple-touch-icon.png` 180x180): the mark simplified to the tile, three blocks and the playhead, scaled 0.6 about the composition centre (about 3px margin in the 32 tile); the tile stroke is dropped so it holds at 16px, with a hand-built 16px variant if the scaled one is illegible. The touch icon is full-bleed with no transparent corners.

## Do's and Don'ts

Do:
- Keep hue meaning fixed: pink keystroke, lilac print, hatch wait, blue software action, amber hardware, green compiled, red error.
- Keep the Flash disclosure and the footer disclosure visible and unsoftened.
- Show every state that already exists; add none that imply hardware success.
- Use mono only for code, times and byte counts.

Don't:
- Reintroduce green phosphor, duck yellow as a brand color, a blinking cursor, or window-chrome dots.
- Put a colored bar down one side of any box.
- Use glow, neon halos, gradient text, glass, or decorative grids. The only texture is the ruler edge and the wait hatch, both measuring conventions.
- Change `aria-label`s, roles, visible button text, the `key={sketch}` on CompilePanel, the `useSyncExternalStore` gate, `src/lib` (apart from the new `timeline.ts`), `src/vendor`, or existing tests.
- Let the timeline become interactive or editable. It is read-only; the list owns editing.
