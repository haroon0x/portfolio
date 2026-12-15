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
counts, timestamps — is uppercase Geist Mono with wide tracking. Prose is Geist. Headings are Geist.

**Motion confirms, never decorates.** One easing curve, three durations, and a press affordance on
everything clickable. Entry animation is reveal-on-scroll only.

**One theme, black.** The site is authored in a single near-black palette. No light mode, no inverted
sections, no theme control. The page is the dark room.

**Scale and sequence, not costume.** The page borrows the long route and the reveal from epic, not its props.
The Odyssey is a reference for monumental type, numbered stages, and a record that accumulates; no laurels,
Greek type, or hero-journey copy. The work index reads as a passage, not a pitch deck.

---

## Colour

Stored as space-separated RGB channels so Tailwind can apply alpha (`bg-surface/90`, `text-accent/60`).

| Token | Value | Use |
|---|---|---|
| `background` | `7 7 6` | page ground |
| `surface` | `16 15 14` | hover fills, footer |
| `surface-strong` | `24 23 21` | menu sheets, skeletons |
| `border` | `61 60 56` | every hairline |
| `border-strong` | `96 93 86` | emphasis rules, meters |
| `text-primary` | `242 240 234` | headings, body |
| `text-secondary` | `181 177 169` | supporting copy |
| `text-muted` | `147 143 136` | labels, metadata |
| `accent` | `240 74 48` | the one brand colour |
| `accent-hover` | `255 96 70` | hover state |
| `accent-muted` | `48 22 18` | pressed chip fill |
| `accent-foreground` | `7 7 6` | text on accent |
| `status-open` | `94 203 130` | open pull requests |
| `status-merged` | `182 145 255` | merged pull requests |
| `status-closed` | `248 113 113` | closed pull requests |

Status colours are reserved for pull-request state, never generic success or error. The accent is the only
other colour on the page.

`<html>` carries `theme-dark`. The CSS variables resolve once; nothing switches them at runtime.

---

## Type

| Family | Token | Weights | Role |
|---|---|---|---|
| Geist | `font-heading` | 100–900 | headings |
| Geist | `font-body` | 100–900 | body |
| Geist Mono | `font-mono` | 100–900 | labels, metadata, numerals |

Both families are self-hosted woff2, split latin / latin-ext, `font-display: swap`.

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

The home uses the display face uppercase for the Projects and About headings. The hero carries no display
name: the hands are the headline, and the name lives in the header wordmark and the accessible H1. The second
clause sits in `text-muted`, so the sentence has two tones without another size. The project grid uses
compact mono indices and 2rem titles; the Projects heading is the only display marker. This is the only place
the type gets loud.

### Label scale

| Token | Size | Used for |
|---|---|---|
| `text-label-xs` | 0.7rem | header chrome, flow numbers, compact meta |
| `text-label` | 0.72rem | the default label |
| `text-label-lg` | 0.8rem | action links, mobile nav |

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

The site is one centered column. Each route wraps its content in `mx-auto w-full max-w-[72rem]`; the header,
footer, home, archive, notes, and not-found pages all share that edge. `Section` owns the padding inside it:

```
mx-auto w-full max-w-[72rem]   page column
safe-x sm:px-8 lg:px-12        gutters, respecting env(safe-area-inset-*)
```

The header is a fixed 72/80px bar whose inner nav sits inside the same 72rem column. The hero is the one
full-bleed composition: two transparent hand cutouts are the ground, and the role, availability, and links sit
in the 72rem column, bottom-left on desktop and top-left on mobile. The name is the header wordmark and the
accessible H1; it is not repeated in the hero. The work section opens with a two-column grid of five case
studies, each with a top hairline, mono case number, display title, one-line summary, stack line, and a
"Read case study" affordance. The first case study (Seen) spans the full grid width with a real product
preview at the right; the remaining four keep the text-only card. The remaining twelve projects sit below
as a two-column compact index with numbered rows, short descriptions, stack lines, and optional status
labels (Archived, In progress). The
Projects and About headings are uppercase display, with the second clause in text-muted. The orange bands
break the column full-bleed.

Case study pages use a 72rem column with a hairline "On this page" nav, numbered sections (Problem,
Architecture, Decision, Artifact, Limits), a five-step architecture grid built from hairlines, a
monospace artifact panel, and previous/next case navigation. Seen leads with a poster-backed, captioned
product tour video (`preload="none"`) before the numbered sections. Writing pages share the same column,
with a route-level index and an essay page that keeps the long-form 42rem measure.

A visual-proof prototype for extending real captures to the other case studies lives in
`design/visual-proof-draft.html` (screenshot in `design/visual-proof-draft.png`).

Rhythm scale for the few places that need fixed steps: `1u` 4px, `4u` 16px, `9u` 36px.

Radius: `rounded-panel` and `rounded-control`, both `0px` today.
Shadow: `shadow-panel` and `shadow-header`, both black-on-black and deliberately soft.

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

The hero uses two transparent cutouts, `hand-left.png` and `hand-right.png`, made from `hands-landscape.webp`
with a connected-component mask around the two hands. Each hand is a dark charcoal duotone with a one-pixel
rim light. The cutouts are solid dark, at full opacity. No overlay and no faded white layer. The cutouts keep
their positions from the landscape frame, so the reaching composition holds without a background plate.

The two layers drift on separate 18s and 22s curves, 7px at most, in opposite directions. The motion is
decorative but tied to the subject, so it runs at the site's lowest intensity. `prefers-reduced-motion` stops
it. The page dither shows through the transparent cutout background. Symmetric left and right shades fade both
hands into the ground, so neither edge is brighter than the other.

The source landscape and `hand-ascii.png` remain as source assets for the OG card. The `DitherField` system is
still the room: two home bands, the terrain plate, the footer fields, and the archive link field on hover.
They share one worker and one pixel grid. The accent palette is for the bands and the hover field; the plate
and footer use the mono palette so they recede.

The standalone ASCII hero was retired in December 2026. The photograph replaced it because it read more clearly
and gave the hero a human subject. The ASCII layer is not used in the hero; the cutouts are a dark duotone with
a rim light, and the ASCII source remains only for the OG card.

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
