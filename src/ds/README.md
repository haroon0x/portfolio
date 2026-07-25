# Design system

Everything here is built from the tokens in `tailwind.config.js` and the CSS variables in `src/index.css`.
No component hard-codes a colour, a font size, or a tracking value.

Import from the barrel:

```tsx
import { Section, Heading, Text, MonoLabel, ActionLink } from '../ds';
```

## Tokens

### Colour

Defined as `R G B` triplets on `.theme-dark` / `.theme-light` in `src/index.css`, exposed through Tailwind
with alpha support (`bg-surface/90`, `text-accent/60`).

| Token | Use |
|---|---|
| `background` | page ground |
| `surface`, `surface-strong` | raised panels, hover fills, menu sheets |
| `border`, `border-strong` | hairlines; `border-strong` for emphasis and meters |
| `text-primary`, `text-secondary`, `text-muted` | body hierarchy |
| `accent`, `accent-hover`, `accent-muted`, `accent-foreground` | the single brand colour and its pressed fill |
| `status-open`, `status-merged`, `status-closed` | pull-request outcomes only |

Both themes are authored independently — light is not a filter over dark. Accent shifts from `240 74 48`
to `169 45 25` so it holds contrast on paper-white.

### Type

Three self-hosted families: `font-heading` (Archivo), `font-body` (Manrope), `font-mono` (JetBrains Mono).

Display sizes are fluid `clamp()` tokens carrying their own line-height and tracking, so a heading is one class:

| Token | Clamp | Used for |
|---|---|---|
| `text-mega` | 4→10rem | the Blog title |
| `text-hero` | 3.1→7rem | the home h1 |
| `text-display` | 2.6→7rem | page h1, Footer h2 |
| `text-title` | 2.4→5.6rem | "Where the work landed" |
| `text-subtitle` | 2.25→5rem | section h2, lead case study |
| `text-heading` | 2→4rem | case-study h3 |
| `text-section` | 1.5→1.875rem | sub-heads |
| `text-subsection` | 1.125→1.25rem | repository heads |
| `text-quote`, `text-quote-lead` | — | the pull quote and its emphasis |
| `text-lead` | 1.125→1.25rem | intro paragraphs |

Mono label sizes: `text-label-xs` (0.66rem, chrome), `text-label` (0.7rem, default), `text-label-lg` (0.75rem).

### Tracking

The eight ad-hoc values that existed before are now four:

| Token | Value | Replaces |
|---|---|---|
| `tracking-label-tight` | 0.1em | 0.08–0.12em |
| `tracking-label` | 0.14em | 0.13–0.15em |
| `tracking-label-wide` | 0.17em | 0.16–0.18em |
| `tracking-label-widest` | 0.2em | 0.2–0.22em |

### Motion

`ease.out` = `[0.16, 1, 0.3, 1]` — the house curve, for reveals and transforms.
`ease.snap` = `[0.23, 1, 0.32, 1]` — for pressed states.
Durations: `fast` 0.15s, `base` 0.25s, `slow` 0.5s, `reveal` 0.7s.

Anything interactive carries `duration-150` and `active:scale-[0.97]`. That press affordance lives inside
the primitives, so it cannot drift.

## Components

| Component | What it is |
|---|---|
| `Section` | page shell — `safe-x`, `max-w-[96rem]`, responsive gutters. `as` picks the element. |
| `Heading` | `level` sets the tag, `size` sets the scale. They are independent on purpose: an h2 can be `size="display"`. |
| `Text` | body copy — `lead`, `base`, `sm`. |
| `MonoLabel` | the mono uppercase label. `size`, `tracking`, `tone`, `numeric` for tabular figures. Polymorphic via `as`. |
| `ActionLink` | the arrow link. Renders `Link`, `a`, or `button` from which props you pass — `to`, `href`, or neither. `arrow` picks up-right, down, or none; `underline` adds the accent rule. |
| `IconButton` | square bordered control, `sm` (h-10) or `md` (h-11). `lift` adds the hover rise. |
| `ControlChip` | filter, sort and CTA pill. `pressed` drives the accent-muted state; `variant="solid"` fills. |
| `Stat` / `StatValue` / `StatDefinition` | the number-plus-label pair. `StatDefinition` emits `dt`/`dd` with the value visually first. |
| `StatusText` / `statusClass` | maps `Merged` / `Open` / `Closed` to its status colour. |
| `DetailItem` / `DetailList` | the `dt`/`dd` pairs and mono proof lists in case studies. |
| `SearchField` | labelled search input with its icon; forwards a ref. |
| `Reveal` | wraps framer-motion. `trigger="view"` for scroll reveals, `"mount"` for page entry. |

### Polymorphic links

`ActionLink`, `IconButton` and `ControlChip` each decide their element from props:

```tsx
<ActionLink to="/pull-requests">Open-source work</ActionLink>   {/* router Link */}
<ActionLink href="https://github.com/haroon0x">GitHub</ActionLink> {/* new tab, rel set */}
<ActionLink onClick={scrollToWork} arrow="down">Explore</ActionLink> {/* button */}
```

`href` opens in a new tab with `rel="noopener noreferrer"` by default. Pass `external={false}` for
`mailto:` and same-tab links.

## Rules

1. No colour, size, or tracking literal in a component. If you need a value that does not exist, add the
   token first.
2. `Heading` `level` is for the document outline, `size` is for the eye. Never pick a tag to get a size.
3. Anything clickable is at least 44px on its shortest side — the primitives enforce `min-h-11`.
4. Status colours are only for pull-request state, never for generic emphasis.
5. `Reveal` is for entry motion only. Reduced-motion is handled globally in `index.css`, so it needs no guard.
