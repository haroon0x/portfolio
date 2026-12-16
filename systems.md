# systems.md — codebase map

A map of what exists in this repository, where it lives, and how the pieces talk to each
other. Written for an agent (or a new maintainer) who needs to change something without
reading all 60 files first.

- **Product:** Muhammed Haroon's personal portfolio — `https://haroon0x.dev`
- **Shape:** static React SPA, prerendered at build time, deployed to Render as a static site
- **There is no application server.** The only backend we operate is an optional Cloudflare
  Worker for the visitor counter (see [Visitor counter](#10-visitor-counter))
- **Data:** `public/pr-data.json`, refreshed daily by GitHub Actions; everything else is
  hardcoded in the components or the HTML shell

Keep this file accurate when you move, add, or delete a system. It is the entry point for
future agents, alongside `Agents.md` and `.github/copilot-instructions.md`.

---

## 1. Mental model

```
                     ┌──────────────────────────── GitHub Actions (daily 06:00 UTC) ─┐
                     │ scripts/fetch-prs.cjs → public/pr-data.json                  │
                     └──────────────────────────────────────────────────────────────┘
                                             │
                                             ▼
  npm run build ──▶ vite build (client) ──▶ vite build --ssr ──▶ scripts/generate-static-routes.cjs
                                             │                        │
                                             │                        ├─ renders every route in src/data/route-manifest.json
                                             │                        ├─ writes route-specific <title>/OG/JSON-LD
                                             │                        └─ embeds pr-data JSON in every page
                                             ▼
                                          dist/  ──▶ Render static site (rewrites + 1-year asset cache)

  Browser ──▶ HTML (already rendered) ──▶ main.tsx reads #pr-data ──▶ hydrateRoot ──▶ React router
  Dev mode ──▶ plain Vite SPA, no SSR, components fetch /pr-data.json at runtime
```

Three content systems feed the UI:

| Content | Source | Rendered by |
|---|---|---|
| Selected projects + other projects | `src/data/projects.ts` | `Work`, `Project` |
| Writing | `src/data/posts.ts` | `Blog`, `BlogPost` |
| Selected merged PRs | `src/data/selectedMerges.ts` | `SelectedMerges` above the archive |
| Route metadata | `src/data/route-manifest.json` | `App`, `generate-static-routes.cjs` |
| Open-source PRs | `public/pr-data.json` (generated) | `PullRequests` page, `OpenSourceProof` strip |
| Everything else (hero, about copy, footer) | hardcoded JSX | `Hero`, `Footer`, `Work` |

---

## 2. Commands

| Command | What it does | Notes |
|---|---|---|
| `npm install` | install deps | Node 20 in CI, developed on newer Node locally |
| `npm run dev` | Vite dev server | no SSR; PR data fetched from `/pr-data.json` |
| `npm run build` | client build → SSR build → static route generation | renders every entry in `src/data/route-manifest.json`; fails loudly if `public/pr-data.json` is missing or a route template marker is not found |
| `npm run check:links` | validate built HTML links | scans `dist/` for missing internal paths and broken external anchors; run after `npm run build` |
| `npm run preview` | serve `dist/` on :4173 | Playwright's `webServer` uses this |
| `npm run lint` | ESLint (`eslint .`) | can take minutes; background it |
| `npm run type-check` | `tsc --noEmit` over the project references | fast |
| `npm run fetch-prs` | refresh `public/pr-data.json` | needs network; optional `GITHUB_TOKEN` |
| `npm run test:e2e` | Playwright + axe | browsers already installed locally |

There is no test runner besides Playwright, no formatter config, and no pre-commit hooks.

---

## 3. Directory map

```
.
├── index.html                  HTML shell: meta, OG/Twitter, JSON-LD, font preloads, GA tag,
│                               inline theme boot script, #pr-data placeholder
├── vite.config.ts              React plugin, manual vendor chunks, terser (drops console in prod)
├── tailwind.config.js          semantic token → Tailwind mapping, type scale, tracking, motion
├── postcss.config.js           tailwind + autoprefixer
├── tsconfig*.json              strict TS, noUnusedLocals/Parameters, bundler resolution
├── playwright.config.ts        chromium + Pixel 7, baseURL :4173, preview server
├── render.yaml                 Render static-site blueprint (build, cache, rewrites)
├── Agents.md                   repo rules for agents (resume, mobile, point to this file)
├── README.md                   product/hosting/visitor-counter overview
├── PR_DATA_README.md           PR pipeline docs (partly stale, see §6.5)
├── systems.md                  this file
├── public/
│   ├── pr-data.json            generated dataset (tracked)
│   ├── fonts/                  4 self-hosted woff2 (Geist, Geist Mono × latin/latin-ext)
│   ├── swarm-cursors.js        vendored 158 KB "swarm rebuild" overlay, manual start from hero button
│   ├── video/                  saul-intro.{webm,mp4} hero film, saul-poster.webp
│   ├── audio/                  let-it-happen-loop.mp4 looping site audio
│   ├── media/seen/             Seen product-tour poster and demo video for the Seen project page
│   ├── og-card.png, og-image.svg, favicon.svg
│   ├── hands-960.webp          source bitmap that AsciiHands samples into glyphs at runtime
│   ├── resume.pdf              the résumé linked from Work (copy of the latest root PDF)
│   ├── llms.txt, llms-full.txt, robots.txt, sitemap.xml
│   ├── _redirects              host-level rewrite mirror for non-Render hosts
│   └── _headers                host-level cache header mirror for Netlify-style hosts
├── scripts/
│   ├── fetch-prs.cjs           GitHub author search → public/pr-data.json
│   ├── check-links.mjs         validates internal paths and external anchors in built HTML
│   ├── generate-static-routes.cjs  SSR render + metadata injection + JSON embedding
│   └── og-template.html        standalone 1200×630 HTML for rendering og-card.png by hand
├── src/
│   ├── main.tsx                client entry: parse #pr-data, hydrate or render
│   ├── entry-server.tsx        SSR entry: renderToString(AppContent) — used only at build
│   ├── App.tsx                 router, route metadata, scroll manager, global shell
│   ├── index.css               theme colour variables, @font-face, global resets/utilities
│   ├── data/
│   │   ├── prData.ts           PR types, schema validation, fetch cache, curation rule
│   │   ├── projects.ts         featured project pages + compact project index content
│   │   ├── selectedMerges.ts   three curated merged PRs featured above the archive
│   │   ├── posts.ts            essay content and metadata
│   │   └── route-manifest.json single source for prerendered routes and metadata
│   ├── ds/                     design-system primitives (barrel: src/ds/index.ts)
│   ├── components/             page sections and effects
│   ├── lib/                    dither scene math + web worker, programmatic scroll helper
│   └── pages/                  Home, Blog, BlogPost, Project, PullRequests, NotFound
├── tests/ui.spec.ts            route/a11y/mobile-menu/PR-filter smoke tests
├── plans/                      historical redesign plans (003–007 DONE), audits
├── design/DESIGN_SYSTEM.md     visual spec: palette, type, motion, imagery, rules
├── .github/
│   ├── workflows/fetch-prs.yml         daily data refresh + commit
│   ├── workflows/frontend-quality.yml  lint, type-check, build, e2e on PR/push main
│   └── copilot-instructions.md         agent conventions for this repo
├── .commandcode/               pre-existing harness config (taste.md, settings.json)
├── visitor-counter/            separate Cloudflare Worker + Durable Object (not part of the site build)
└── resume.html                 legacy résumé HTML at repo root (see gotchas)
```

---

## 4. Render path

### Build

`npm run build` is three steps that must all succeed:

1. `vite build` → `dist/` (hashed assets, vendor chunks: react / framer-motion / lucide)
2. `vite build --ssr src/entry-server.tsx --outDir dist-ssr` → Node module exporting `render(url, prData)`
3. `node scripts/generate-static-routes.cjs` → for every entry in `src/data/route-manifest.json`
   (home, `/pull-requests`, `/blog`, the essay URL, and five `/work/*` project pages):
   - calls `render(pathname, prData)` (`renderToString` + `StaticRouter`)
   - injects the rendered HTML into `<div id="root">`
   - rewrites title, description, canonical, robots, OG/Twitter title+description+URL, JSON-LD
   - injects the full PR dataset into `<script id="pr-data">`
   - writes to the route's `output` path under `dist/`, e.g. `dist/work/wake-ai/index.html`

`generate-static-routes.cjs` uses `replaceRequired()`, so a change to those exact HTML markers
in `index.html` breaks the build by design instead of silently shipping wrong metadata.

### Runtime

- `src/main.tsx` parses `#pr-data` if present and passes it as `initialData` to `App`.
- If `<div id="root">` has children (prerendered), it hydrates; otherwise it renders fresh.
- In dev, `#pr-data` is empty, so `OpenSourceProof` and `PullRequests` call `loadPRData()`,
  which fetches `/pr-data.json`, validates the schema, and caches the promise module-wide.
- Route transitions use `AnimatePresence` keyed on pathname; reduced motion is respected via
  `MotionConfig reducedMotion="user"` plus per-component `useReducedMotion`.

### Route shell (`src/App.tsx`)

`skip link → RouteScrollManager → RouteMetadataManager → AppErrorBoundary → SoundProvider →
MotionConfig → ScrollProgress + Header + AnimatedRoutes + Footer`.

`RouteMetadataManager` keeps `document.title`, canonical, description, OG/Twitter tags, robots,
and JSON-LD in sync for client-side navigation (the prerendered HTML handles first paint).

---

## 5. Routes

| Path | Component | Indexable | Notes |
|---|---|---|---|
| `/` | `pages/Home.tsx` | yes | sections with ids `hero`, `work`, `about`; nav scrolls to these |
| `/pull-requests` | `pages/PullRequests.tsx` | yes | the main data page |
| `/blog` | `pages/Blog.tsx` | yes | writing index; reads `POSTS` |
| `/blog/can-an-llm-learn-someones-taste` | `pages/BlogPost.tsx` | yes | essay page; `BlogPosting` structured data |
| `/work/seen`, `/work/wake-ai`, `/work/deaddrop`, `/work/zyquor`, `/work/herald` | `pages/Project.tsx` | yes | project pages; `TechArticle` structured data. Seen also renders a poster-backed demo video above the sections |
| `/blog/:slug` or `/work/:slug` unknown | `pages/NotFound.tsx` | `noindex, nofollow` | client-rendered 404 metadata; wildcard rewrites fall back to the SPA |
| anything else | `pages/NotFound.tsx` | `noindex, nofollow` | rendered client-side, Render rewrites only known prefixes |

Adding a route means touching **all** of:

1. `src/data/route-manifest.json`: add the pathname, output file, title, description, schema type, and optional structured-data fields
2. `src/App.tsx`: add the `<Route>` element (metadata is read from the manifest)
3. `render.yaml` — `rewrite` rule for the exact path (and a prefix rule if it has children)
4. `public/_redirects` — mirror for other hosts
5. `public/sitemap.xml` and `public/llms.txt` — public discovery
6. CI: `frontend-quality.yml` runs lint, type-check, build, `check:links`, and e2e

---

## 6. Pull-request data system

### 6.1 Producer — `scripts/fetch-prs.cjs`

- Discovers PRs via GitHub search API: `type:pr author:haroon0x` (10 pages × 100 max).
- Excludes repos owned by the author himself or a small deny-list
  (`isap31`, `tempest2023`, `ivanrj7j`).
- Fetches each PR detail + repo languages (3 max), maps status:
  `merged_at ? 'Merged' : state === 'open' ? 'Open' : 'Closed'`.
- Writes `{ prs, lastUpdated, total, open, merged }` to `public/pr-data.json`.
- On failure (network error, empty result, or a partial fetch) it **retains the previous file**
  instead of publishing a partial dataset; it only fails the run when there is no cached file.
- Skips writing when content is unchanged (ignoring `lastUpdated`).

### 6.2 Dataset shape — `src/data/prData.ts`

```ts
interface PullRequest { title; repo /* "owner/name" */; url; description; status: 'Merged'|'Open'|'Closed';
                        date /* "Nov 4, 2026" */; additions; deletions; languages: string[] }
interface PRData { prs; lastUpdated; total; open; merged }
```

`parsePRData` rejects data unless `total === prs.length` and every PR matches the schema.
Malformed JSON surfaces as `"Failed to load pull requests data."` in the UI.

### 6.3 Curator — `curatePRData` (same file)

An organization is shown only if it has **≥1 merged or ≥1 open** PR. Organizations whose entire
record is closed PRs are removed from the organization grid, repository index, stats, activity
chart, and the home-page proof strip. Closed PRs inside a qualifying organization still render.

- Applied in both consumers (`PullRequests.tsx`, `OpenSourceProof.tsx`) after load, so dev,
  client navigation, and SSR/prerender all agree.
- Derived from status only — no allow-list. If an org's last open PR closes, it disappears on
  the next data refresh; nothing to maintain.
- Current effect (78 PRs → 58; 27 orgs → 14; merge rate 22% → 29%). Numbers drift as
  the daily fetch refreshes data — recompute rather than trusting this line.
- Rationale and rule are also documented in `PR_DATA_README.md`.

If the rule changes, change it in `curatePRData` only — both pages inherit it.

### 6.4 Page features — `src/pages/PullRequests.tsx`

Single-page archive with: headline stats (Total/Merged/Open/Organizations/Merge rate), 12-month
activity bars, organization card grid, search (`/` focuses, `Esc` clears), status filter
(`all|merged|open` — there is no closed filter), sort (`volume|recent|repo`), repository sidebar
(desktop) / details sheet (mobile), repository-grouped PR rows.

State lives in URL search params for drill-down only: `?org=<owner>&repo=<owner/name>`.
Unknown/removed values fall back to "all" rather than erroring.

### 6.5 Stale docs

`PR_DATA_README.md` sections "Adding new PRs" and "Configuration" still describe an older
`prUrls`/`topRepos` configuration that no longer exists. Trust the script and this file.

---

## 7. Design system

Three layers, in order of truth:

1. **Primitives** — `src/index.css`: colour channels per theme, `@font-face`, resets, global
   utilities, reduced-motion kill switch.
2. **Tokens** — `tailwind.config.js`: semantic colour names, fluid `clamp()` type scale,
   tracking, radius, shadow, durations.
3. **Components** — `src/ds/` exported from `src/ds/index.ts`.

Rules enforced across the codebase (details in `design/DESIGN_SYSTEM.md` and `src/ds/README.md`):

- No raw colour, font-size, or tracking values in components — extend the scale instead.
  The only sanctioned raw values are a few bespoke `clamp()` sizes on PR org cards.
- `heading` and `body` = Geist, `mono` (labels/metadata) = Geist Mono.
- Status colours (`status-open|merged|closed`) mean PR state only.
- Radius is 0px in both themes; structure is hairlines (`border`, `border-strong`).
- Everything clickable is ≥44px tall (`min-h-11` enforced by primitives and a mobile CSS rule).
- Focus is global `:focus-visible` 2px accent outline — never removed.
- Light theme is authored separately, not a filter over dark.

Key primitives: `Section` (shell width/gutters, `bleed` option), `Heading` (tag vs size
independent), `Text`, `MonoLabel`, `ActionLink`/`IconButton`/`ControlChip` (polymorphic:
`to` → router Link, `href` → external anchor, neither → button), `Stat` family, `DetailItem`,
`SearchField`, `Reveal`.

`KineticText` and `StatusText` are exported but currently unused — check before assuming the
docs describe live UI.

---

## 8. Motion and generated imagery

| System | File | What it does |
|---|---|---|
| `Reveal` | `src/ds/Reveal.tsx` | framer-motion entry/scroll reveal wrapper using house easing |
| `DitherField` | `src/components/DitherField.tsx` | 2-bit ordered-dither canvas; worker-first with main-thread fallback |
| `DitherBand` | `src/components/DitherBand.tsx` | full-bleed animated band with optional mono label/caption |
| `DitherPlate` | `src/components/DitherPlate.tsx` | framed still with figure number and caption (currently unused on Home; the terrain band and footer stars carry the dither motif) |
| Dither maths | `src/lib/ditherScenes.ts` | scenes `plasma`, `stars`, `bloom`, `terrain`; palettes `accent`, `spectrum`, `mono` |
| Dither worker | `src/lib/ditherWorker.ts` | OffscreenCanvas via `transferControlToOffscreen`; stops when off-screen |
| `AsciiHands` | `src/components/AsciiHands.tsx` | 52×59 ASCII glyph field behind the hero; pointer handoff + idle drift + decode sequence |
| `Doodles` | `src/components/Doodles.tsx` | hand-drawn SVG accents with springy pop-in |
| `ScrollProgress` | `src/components/ScrollProgress.tsx` | top hairline progress bar |
| `swarm-cursors.js` | `public/swarm-cursors.js` | vendored overlay: wipes the page and rebuilds it with fake cursors; manual start only, via the hero "don't click." button (`src/components/DontClickButton.tsx`, `window.SwarmCursors.start()`) |
| Hero intro film | `src/components/Hero.tsx`, `public/video/saul-intro.{webm,mp4}`, `public/video/saul-poster.webp` | Saul clip with its own audio track, uncropped `object-contain` in a theatre-darkness mask; MP4/AAC first, muted autoplay, an unmuted attempt that falls back to muted playback (Chrome pauses instead of rejecting when it unmutes without activation), and a poster-first tap overlay when autoplay is blocked; from the 15.38s "Check it out" moment it dissolves (no pause) back to the normal hero while its audio hands off to the provider loop on unmount |
| SoundProvider | `src/components/SoundProvider.tsx`, `public/audio/let-it-happen-loop.mp4` | owns the registered hero video plus a hidden looping song video (linked guitar-loop track segment) that is primed at 12s and only unmuted when the browser allows audible playback; one fixed minimal Stop/Play pill is the only music control, and the stopped preference persists in `localStorage` (`haroon0x-sound`) |

The swarm file is a vendored embed build. It carries local patches: the intro logo
`<img>` gets `alt = ""` so axe does not flag the decorative overlay (`image-alt`, critical),
and the `?swarm` URL auto-start branch is removed. Re-apply those patches if the file is
ever replaced from upstream.

Adding a dither scene means extending the `Scene` map in `ditherScenes.ts`; the worker and
fallback path share one implementation. Keep per-column work out of per-row loops and respect
the existing perf budget (see the terrain notes in `design/DESIGN_SYSTEM.md`).

**Swarm overlay gotcha:** it is no longer downloaded on page load. The hero "don't click."
button injects `/swarm-cursors.js` on first click with `data-trigger="none" data-hotkey=""`, so
nothing auto-starts and the vendored floating button/hotkey stay off, then calls
`window.SwarmCursors.start()`. Manual starts ignore `prefers-reduced-motion` in
the vendored code, so the explicit click is the consent. Local patches to the vendored file:
the original `alt=""` patch on the intro logo image (see the snapshot section), `?swarm` URL
auto-start removed, so the button really is the only trigger. For screenshots, e2e runs, or
visual checks the script is inert unless clicked,
but block `**/swarm-cursors.js` anyway if a capture must be swarm-free.

---

## 9. Theming

- One theme only: `.theme-dark` on `<html>` in `index.html`, with all colour tokens defined in
  `index.css`. There is no light palette, toggle, context, or pre-paint boot script; the old
  theming system was removed in the "black-only theme" commit. Older notes mentioning
  `ThemeProvider` or `localStorage['portfolio-theme']` are stale.
- `theme-color` (`#070706`) and `color-scheme: dark` are static in `index.html`.
- Dither fields read colour tokens at mount; the palette is fixed dark.

---

## 10. Visitor counter

Separate deployable in `visitor-counter/` — **not** part of `npm run build`.

- Cloudflare Worker (ES module) routing `POST /visit` to a Durable Object `VisitorCounter`.
- Rejects requests whose `Origin` !== `ALLOWED_ORIGIN` (set to `https://haroon0x.dev` in
  `wrangler.jsonc`), handles CORS preflight, requires a UUIDv4 visitor id.
- Durable Object keeps `visitors(visitor_id, first_seen)` and a `totals` counter in SQLite
  storage; repeat visits do not increment.
- Frontend (`src/components/VisitorCounter.tsx`) stores `haroon0x-visitor-id` in localStorage
  and POSTs it once per load. Hidden entirely when `VITE_VISITOR_COUNTER_URL` is unset.
- `VITE_VISITOR_COUNTER_URL` is build-time (`import.meta.env`), set in Render env vars.
- Deploy: `npx wrangler@4.112.0 deploy --config visitor-counter/wrangler.jsonc` (see README).

Privacy model: no IP, route, or referrer stored; only a random id and first-seen timestamp.

---

## 11. Deployment and hosting

- Render **static site** (`render.yaml`): `npm ci && npm run build`, publish `./dist`.
- Exact rewrites for every manifest route: `/blog`, `/blog/can-an-llm-learn-someones-taste`,
  `/pull-requests`, `/work/seen`, `/work/wake-ai`, `/work/deaddrop`, `/work/zyquor`, `/work/herald`.
  Prefix rewrites (`/blog/*`, `/pull-requests/*`, `/work/*`) fall back to `/index.html`.
- `public/_redirects` mirrors this for hosts that read that file (Netlify-style).
- Cache headers live in `render.yaml` (and `public/_headers` for Netlify-style hosts):
  `/assets/*` is `public, max-age=31536000, immutable`; `/fonts/*` is 30 days with
  stale-while-revalidate; `/video/*`, `/audio/*`, and `/media/*` are 7 days with stale-while-revalidate.
  Render's live service headers only update after the service is synced to `render.yaml` or the
  same rules are added in the Render dashboard.
- Analytics: Google tag `G-EHVPNSB7K1` in `index.html` (no consent UI).
- SEO surface: `robots.txt`, `sitemap.xml` (home, five project pages, PR archive, writing index
  and essay), `llms.txt` and `llms-full.txt` (curated summaries for LLM crawlers), OG image at
  `public/og-card.png`, canonical to `https://haroon0x.dev`.

---

## 12. Quality gates and CI

- `.github/workflows/frontend-quality.yml` — on PR and push to `main`: `npm ci` → lint →
  type-check → build → `npm run check:links` → install Chromium → Playwright. 20-minute timeout.
- `.github/workflows/fetch-prs.yml` — daily 06:00 UTC and manual: runs the fetcher, then
  auto-commits `public/pr-data.json` to `main` as `chore: update PR data`.
- `tests/ui.spec.ts` covers: home renders + axe serious/critical, direct `/pull-requests`
  refresh, 404 page, project page and blog direct routes, resume PDF link, mobile menu
  navigation, merged-only filter, favicon/OG availability, and PR/project/blog a11y.
  It asserts against content, not dataset size.
- Playwright config runs against `npm run preview` on `127.0.0.1:4173`, chromium + Pixel 7.
- Repo guidance says do **not** add or modify tests unless explicitly requested.

---

## 13. Invariants, conventions, gotchas

Behavioural things that will bite if ignored:

1. **`total === prs.length`** is enforced at runtime; any new dataset must keep counts consistent.
   `curatePRData` recomputes them after filtering — do not hand-edit counts.
2. **Route metadata lives in `src/data/route-manifest.json`** and is read by both `App.tsx` and
   `generate-static-routes.cjs`. `render.yaml`, `public/_redirects`, `sitemap.xml`, and the
   `llms` files still need to be kept in step for any route change.
3. **`index.html` markers matter.** `generate-static-routes.cjs` replaces exact title/meta/OG/
   JSON-LD/root/pr-data markers and throws if one is missing.
4. **No SSR in dev.** `npm run dev` cannot catch prerender regressions; run `npm run build` for
   anything touching metadata, routing, or initial PR data.
5. **Reduced motion is done globally** in `index.css`; components only need explicit guards when
   running their own animation loops (canvas, ASCII field, swarm).
6. **Semantic classes only** — e.g. `bg-surface`, `text-text-muted`, `border-border-strong`.
   Never `bg-neutral-800` or hex literals in components.
7. **No code comments** by repo convention (`.github/copilot-instructions.md`). Rationale goes
   in docs like this one.
8. **Do not commit or add `resume.html`** (`Agents.md`). It is nonetheless tracked at the repo
   root today. Work links directly to `/resume.pdf`, so copy the updated root PDF to
   `public/resume.pdf` whenever the résumé changes.
9. **Mobile-first and responsive** is a stated requirement; the CSS enforces 44px targets under
   640px and hides horizontal overflow.
10. **`console.*` is stripped from production** builds via terser; do not rely on it for
    user-facing diagnostics.
11. **No backend, no app auth, no first-party cookies.** Persistent state lives in
    `localStorage` or the Worker; Google Analytics may set its own third-party cookies.
12. **Do not run the fetcher casually** — it rewrites a tracked file that CI also commits. Prefer
    `git diff public/pr-data.json` after any refresh.
13. `.commandcode/taste/taste.md` asks to propose before implementing and to commit+push after
    changes; these are harness-level preferences, not enforced by CI.
14. Plan docs in `plans/` are historical. Plans 003–007 are DONE; 001 is SUPERSEDED, 002
    REJECTED. Do not re-execute them.

### Known debt / rough edges

| Area | Issue |
|---|---|
| `PR_DATA_README.md` | "Adding new PRs" / "Configuration" describe a removed `prUrls`/`topRepos` flow |
| PR descriptions | Fetcher stores raw PR body; UI strips only some markdown, so rows can show `[link](url)` and leftover `Summary` / `Description` headings |
| Org grid | At `xl` the first card spans two columns, so 14 cards make 15 cells in a 4-column grid and the last row keeps one empty cell (no filler element) |
| `resume.html` | Tracked at repo root despite the Agents.md rule; `public/resume.pdf` is a manual copy of the latest root PDF |
| `AppErrorBoundary` | Uses raw Tailwind sizes/copy rather than design-system primitives |
| `Blog` | Content is a typed `POSTS` array in `src/data/posts.ts`; there is no markdown/CMS pipeline yet |
| Render headers | The live Render service has served `max-age=0, s-maxage=300` for assets; verify the dashboard or sync the Blueprint after cache rule changes |
| Tests | Cover smoke/a11y only; no unit tests for `curatePRData` or `parsePRData` |

---

## 14. Recipes

| I want to… | Do this |
|---|---|
| Change the accent colour | edit `--color-accent*` in `.theme-dark` in `src/index.css` |
| Add a project page | add a `Project` to `FEATURED_PROJECTS` in `src/data/projects.ts` (optional `preview`/`visual` assets under `public/media/`), add its route to `route-manifest.json`, `render.yaml`, `public/_redirects`, `sitemap.xml`, and the `llms` files |
| Add a compact project | add a `ProjectSummary` to `OTHER_PROJECTS` in `src/data/projects.ts`; mirror in the `llms` files if notable |
| Add a writing post | add a `Post` to `POSTS` in `src/data/posts.ts`, add its URL to `route-manifest.json`, `render.yaml`, `public/_redirects`, `sitemap.xml`, and the `llms` files |
| Check links after a build | `npm run build && npm run check:links` (external anchors are checked; LinkedIn bot-protection 999 is a warning) |
| Change the contact email | search `haroonbmc0@gmail.com` (Header desktop + mobile, Footer) |
| Add a top-level page | see the six-step checklist in [Routes](#5-routes) |
| Change what counts as a showcased org | `curatePRData` in `src/data/prData.ts` |
| Refresh the PR dataset | `npm run fetch-prs` (or trigger the Actions workflow) |
| Add a dither scene | extend `ditherScenes.ts`, expose the name in `DitherScene`, pass `scene` to `DitherField` |
| Change typography scale | `fontSize` / `letterSpacing` in `tailwind.config.js`; document in `design/DESIGN_SYSTEM.md` |
| Change the homepage order | `src/pages/Home.tsx` (Hero → OpenSourceProof → terrain DitherBand → Work → plasma DitherBand) |
| Deploy the visitor worker | `npx wrangler@4.112.0 deploy --config visitor-counter/wrangler.jsonc`, then set `VITE_VISITOR_COUNTER_URL` and redeploy Render |
| Regenerate the OG image | edit/use `scripts/og-template.html`, export to `public/og-card.png` (manual) |

---

## 15. Where the documentation lives

| Document | Authority on |
|---|---|
| `systems.md` (this file) | architecture, data flow, file map, gotchas |
| `README.md` | product overview, deployment routing, visitor counter operations |
| `PR_DATA_README.md` | PR pipeline (see §6.5 for stale parts) |
| `design/DESIGN_SYSTEM.md` | visual spec and design rationale |
| `src/ds/README.md` | design-system component API and usage rules |
| `Agents.md` | repo rules for agents (resume, mobile) |
| `.github/copilot-instructions.md` | broader agent conventions and gates |
| `plans/README.md` | history of the redesign work and what was rejected |
