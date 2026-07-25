# Design system

The visual language of haroon0x.dev. This file is the spec — what the system is and why.
For the component API, see [`src/ds/README.md`](../src/ds/README.md).

Three sources of truth, in order:

| Layer | Lives in | Holds |
|---|---|---|
| Primitives | `src/index.css` | colour variables per theme, fonts, global resets |
| Tokens | `tailwind.config.js` | the type scale, tracking, radius, shadow, duration |
| Components | `src/ds/` | the parts everything is built from |

Nothing below the component layer is allowed to invent a value. If a screen needs something the scale does
not have, the scale gets extended first.

---

## Principles

**Type carries the design.** There is one accent colour and almost no ornament. Hierarchy comes from size,
weight and tracking — which is why the type scale is the largest part of this document.

**Hairlines, not boxes.** Structure is drawn with 1px borders on `border`. Radius is `0px` in both themes;
`rounded-panel` and `rounded-control` exist so that decision stays in one place and can be reversed.

**Mono is the interface voice.** Anything that labels rather than speaks — eyebrows, metadata, filters,
counts, timestamps — is uppercase JetBrains Mono with wide tracking. Prose is Manrope. Headings are Archivo.

**Motion confirms, never decorates.** One easing curve, three durations, and a press affordance on
everything clickable. Entry animation is reveal-on-scroll only.

**Light is authored, not derived.** The light theme is a separate palette, not a filter over dark.

---

## Colour

Stored as space-separated RGB channels so Tailwind can apply alpha (`bg-surface/90`, `text-accent/60`).

| Token | Dark | Light | Use |
|---|---|---|---|
| `background` | `11 11 10` | `242 240 234` | page ground |
| `surface` | `20 20 18` | `249 248 244` | hover fills, footer |
| `surface-strong` | `29 29 26` | `255 255 252` | menu sheets, skeletons |
| `border` | `61 60 56` | `201 196 187` | every hairline |
| `border-strong` | `96 93 86` | `142 136 127` | emphasis rules, meters |
| `text-primary` | `242 240 234` | `21 20 18` | headings, body |
| `text-secondary` | `181 177 169` | `83 80 75` | supporting copy |
| `text-muted` | `147 143 136` | `104 100 93` | labels, metadata |
| `accent` | `240 74 48` | `169 45 25` | the one brand colour |
| `accent-hover` | `255 96 70` | `137 34 18` | — |
| `accent-muted` | `48 22 18` | `250 225 219` | pressed chip fill |
| `accent-foreground` | `11 11 10` | `255 255 255` | text on accent |
| `status-open` | `94 203 130` | `22 108 60` | open pull requests |
| `status-merged` | `182 145 255` | `105 67 166` | merged pull requests |
| `status-closed` | `248 113 113` | `174 48 48` | closed pull requests |

Accent darkens from `240 74 48` to `169 45 25` in light so it keeps contrast on paper-white. Status colours
are reserved for pull-request state — never generic success or error.

Theme switching adds `.theme-transition` to `<html>` for 350ms, which transitions `background-color` and
`border-color` across the whole tree. `body` separately transitions its own `background-color` and `color`
over 300ms, so text crossfades while surfaces and hairlines do.

---

## Type

| Family | Token | Weights | Role |
|---|---|---|---|
| Archivo | `font-heading` | 500–700 | headings |
| Manrope | `font-body` | 400–700 | body |
| JetBrains Mono | `font-mono` | 400–500 | labels, metadata, numerals |

All three are self-hosted woff2, split latin / latin-ext, `font-display: swap`.

### Display scale

Every size is a `clamp()` carrying its own line-height and tracking, so a heading is one class.

| Token | Clamp | Line-height | Tracking | Used by |
|---|---|---|---|---|
| `text-mega` | `4rem → 10rem` | 0.82 | -0.07em | Blog title |
| `text-hero` | `3.1rem → 7rem` | 0.93 | -0.055em | home h1 |
| `text-display` | `2.6rem → 7rem` | 0.96 | -0.055em | page h1, Footer h2 |
| `text-title` | `2.4rem → 5.6rem` | 0.92 | -0.055em | "Where the work landed" |
| `text-subtitle` | `2.25rem → 5rem` | 1 | -0.05em | section h2, lead case study |
| `text-heading` | `2rem → 4rem` | 1 | -0.045em | case-study h3 |
| `text-section` | `1.5rem → 1.875rem` | 1.15 | -0.035em | sub-heads |
| `text-subsection` | `1.125rem → 1.25rem` | 1.3 | -0.025em | repository heads |
| `text-quote` | `1.7rem → 3.75rem` | 1.08 | -0.04em | pull quote |
| `text-quote-lead` | `2.35rem → 6.5rem` | 0.94 | -0.055em | quote emphasis |
| `text-lead` | `1.125rem → 1.25rem` | 1.75 | — | intro paragraphs |

Tracking tightens as size grows — from -0.025em at sub-head to -0.07em at `mega`. That is the rule behind
the numbers: large type needs negative tracking to stop looking loose.

### Label scale

| Token | Size | Used for |
|---|---|---|
| `text-label-xs` | 0.66rem | header chrome, clock, nav |
| `text-label` | 0.7rem | the default label |
| `text-label-lg` | 0.75rem | action links, mobile nav |

### Tracking

Labels track wide, in the opposite direction to display type. Eight ad-hoc values were in use before; the
scale is four:

| Token | Value | Absorbed |
|---|---|---|
| `tracking-label-tight` | 0.1em | 0.08–0.12em |
| `tracking-label` | 0.14em | 0.13–0.15em |
| `tracking-label-wide` | 0.17em | 0.16–0.18em |
| `tracking-label-widest` | 0.2em | 0.2–0.22em |

---

## Layout

The page shell is one token pair, applied by `Section`:

```
mx-auto max-w-[96rem]          width
safe-x sm:px-8 lg:px-12        gutters, respecting env(safe-area-inset-*)
```

Rhythm scale for the few places that need fixed steps: `1u` 4px, `4u` 16px, `9u` 36px.

Radius: `rounded-panel` and `rounded-control`, both `0px` today.
Shadow: `shadow-panel` and `shadow-header`, both softer in light than in dark.

---

## Motion

| Token | Value | Use |
|---|---|---|
| `ease.out` | `cubic-bezier(0.16, 1, 0.3, 1)` | the house curve — reveals, transforms |
| `ease.snap` | `cubic-bezier(0.23, 1, 0.32, 1)` | defined, currently unused — was the second curve in the old markup |
| `duration.fast` | 150ms | hover, press |
| `duration.base` | 250ms | — |
| `duration.slow` | 500ms | row hover wipe |
| `duration.reveal` | 700ms | scroll reveal |

Everything clickable carries `duration-150` and `active:scale-[0.97]`. That lives inside the primitives, so
it cannot drift between components.

`prefers-reduced-motion: reduce` collapses all animation and transition to 0.01ms globally in `index.css`,
so components need no per-case guard.

---

## Imagery

The only pictures on the site are generated, never photographic: a 2-bit ordered dither over a field of maths.
`DitherField` renders one cell per 3–4px into a canvas kept at cell resolution and scaled up with
`image-rendering: pixelated`, so the grain is real pixels rather than a filter.

| Prop | Choices | Note |
|---|---|---|
| `scene` | `plasma`, `terrain`, `bloom`, `stars` | the field function |
| `palette` | `accent`, `spectrum`, `mono` | levels above 0 read from the colour tokens; level 0 is transparent |
| `levels` | 3 or 4 | how many tones the Bayer 8×8 matrix quantises to |
| `fps` | 24–45 | frame cap; drop it for heavy scenes |
| `scale` | 1–3 | packs more of the pattern into a small element |

`accent` is the default and the only palette used on the home page. `spectrum` reaches into `status-merged`
and is reserved for pages that carry no pull-request state. In light theme every field is scaled to 0.55 so
paper stays the dominant tone.

Every field runs at 60fps in a shared web worker. The canvases hand themselves over with
`transferControlToOffscreen`, so the pixel loops never touch the main thread and never fight scrolling —
the whole reason the fine-grained plate can move at all. The main thread only measures: size, visibility,
scroll offset for parallax, pointer position. The scene maths lives in `src/lib/ditherScenes.ts` so the
worker and the fallback path share one copy; browsers without OffscreenCanvas draw on the main thread
from the same code.

`terrain` is the costly one: four ridge layers, lit faces, rock grain, and a star field above the horizon.
Everything that varies only across a column — crest height and slope — is computed once per column and
reused down the rows, and the nearest range that covers a pixel wins, so no pixel shades twice. Rock grain
reads a 128×128 lattice instead of hashing per pixel. Together those took the plate from 520ms a frame to
17ms. Any new scene that thinks in ranges or columns should do the same.

Parallax reads the element's distance from the centre of the viewport, clamped to ±1. Anything unbounded
(a raw `getBoundingClientRect().top`) pushes the field far off its own composition long before the element
scrolls into view.

Each canvas stops when scrolled out of view and falls back to a single static frame under
`prefers-reduced-motion`. Two wrappers carry the scenes:

- `DitherBand` — full bleed, hairline top and bottom, optional mono label and caption on an opaque chip
  so they stay readable over the field.
- `DitherPlate` — a framed still with a figure number and caption below, for scenes meant to be looked
  at rather than passed over.

Headings that carry the page open with `KineticText`, which lifts each word out of a clipped line.

One control breaks the rule that navigation stays quiet: the pull-requests link. It carries a true 1-bit
field (`levels={2}`, so every lit cell is full accent) behind a pixel-drawn icon whose arrow fills left to
right on a loop. It is the loudest thing in the header on purpose, and it is the only one — a second would
cost the first its pull. The field runs at 60% in dark and 30% in light (`.pr-field` in `index.css`) so the
label keeps its contrast, and hover stops at 85% rather than full for the same reason.

---

## Components

| Component | Role |
|---|---|
| `Section` | page shell — width, gutters, element choice |
| `Heading` | `level` sets the tag, `size` sets the scale; independent on purpose |
| `Text` | body copy — `lead`, `base`, `sm` |
| `MonoLabel` | the mono uppercase label; polymorphic via `as` |
| `ActionLink` | the arrow link — renders `Link`, `a` or `button` from its props |
| `IconButton` | square bordered control, 40 or 44px |
| `ControlChip` | filter, sort and CTA pill; `pressed` drives the accent-muted state |
| `Stat`, `StatValue`, `StatDefinition` | number-plus-label; the `dl` variant puts the value first visually |
| `StatusText`, `statusClass` | pull-request state to colour |
| `DetailItem`, `DetailList` | case-study `dt`/`dd` pairs and proof lists |
| `SearchField` | labelled search input, forwards a ref |
| `Reveal` | framer-motion wrapper — `view` for scroll, `mount` for page entry |

---

## Rules

1. No colour, size or tracking literal in a component. Extend the scale instead.
2. `Heading` `level` is for the document outline, `size` is for the eye. Never pick a tag to get a size.
3. Every target is at least 44px on its short side. The primitives enforce `min-h-11`; `index.css` enforces
   it again for all buttons and links under 640px.
4. Status colours mean pull-request state and nothing else.
5. Focus is never removed — `:focus-visible` draws a 2px accent outline at 3px offset, globally.
6. Prose sets its own `max-w-*`; the shell does not constrain measure.

## Known exceptions

- Two bespoke `clamp()` values remain on the organization cards in `src/pages/PullRequests.tsx`, where the
  featured card and the rest need sizes the scale does not carry. Promote them to tokens if a third use appears.
- The archive row's arrow box stays a plain `<a>` rather than `IconButton`, because it is driven by the
  parent row's `group-hover:` state rather than its own hover.
