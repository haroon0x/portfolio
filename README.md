# haroon0x Portfolio

Muhammed Haroon's portfolio as an AI engineer working on on-device memory, retrieval, and agent infrastructure.

## What is included

- A responsive React, TypeScript, Vite, and Tailwind CSS frontend
- Framer Motion transitions with reduced-motion support
- A single near-black theme controlled by global semantic design tokens
- Five selected project pages, a compact index of the remaining projects, and a writing section
- Static pull-request data discovered by GitHub author search and presented on a dedicated route

## Selected projects

- **Seen**: Local-first desktop screen memory that stores redacted window text in SQLite, with cited answers and read-only MCP access
- **Wake AI**: Private, searchable on-device AI memory for Android
- **DeadDrop**: A self-hosted task inbox for local coding agents with outbound polling and verified patches
- **Zyquor**: A local-first X posting assistant with grounded drafts and a review queue
- **Herald**: A local-first communication agent that sends only after explicit approval

## Writing

- [Can an LLM learn someone’s taste?](https://haroon0x.dev/blog/can-an-llm-learn-someones-taste)

## Development

```bash
npm install
npm run dev
npm run lint
npm run type-check
npm run build
npm run check:links
npm run fetch-prs
npm run test:e2e
```

`npm run check:links` scans the built `dist/` HTML for missing internal targets and broken external anchors. CI runs it after the production build.

The scheduled `fetch-prs` workflow discovers public pull requests authored by `haroon0x`, refreshes `public/pr-data.json`, and retains the last valid dataset if GitHub is unavailable. The frontend reads that static file at runtime.

## Deployment routing

The production origin is hosted as a free Render static site. The production build reads `src/data/route-manifest.json` and emits prerendered HTML with route-specific metadata for the home page, `/pull-requests`, `/blog`, `/blog/can-an-llm-learn-someones-taste`, and the five `/work/*` project pages, so direct navigation and refresh work without a catch-all rewrite. `render.yaml` defines exact Rewrite rules for those routes plus prefix fallbacks, and sets cache headers: one-year immutable caching for hashed `/assets/*`, 30-day stale-while-revalidate for `/fonts/*`, and 7-day stale-while-revalidate for `/video/*`, `/audio/*`, and `/media/*`.

If the existing Render service is not managed as a Blueprint, add the same Rewrite, redirect, and header rules in its dashboard; Render does not automatically apply a new Blueprint file to an independently created service. Render also keeps files from older deploys on its static host, so `/resume.pdf` has a redirect rule for Blueprint-managed services and the build writes a small "resume has moved" tombstone to `dist/resume.pdf` to overwrite the stale copy on Render. Add the same `/resume.pdf` redirect in the Render dashboard if the service is not Blueprint-managed. The client also renders its own not-found page for unknown routes reached through in-app navigation and applies `noindex, nofollow` metadata there. `public/_redirects` and `public/_headers` mirror the same rules for hosts that support those files.

## Visitor counter

The footer counter records approximate unique browsers rather than page views. A random identifier stays in first-party local storage; the counter stores that identifier and its first-seen timestamp in a Cloudflare SQLite-backed Durable Object. It does not store IP addresses, routes, or referrers.

The portfolio remains on Render with DNS managed at Name.com. The counter uses a separate `workers.dev` address, so no domain or nameserver changes are required.

```bash
npx wrangler@4.112.0 login
npx wrangler@4.112.0 deploy --config visitor-counter/wrangler.jsonc
```

Wrangler prints the deployed `workers.dev` URL. Append `/visit`, save the complete URL as `VITE_VISITOR_COUNTER_URL` in the Render static site's environment variables, and trigger a new Render deployment. The footer counter remains hidden until that environment variable points to a working endpoint.

The Worker URL, name, and allowed site origin are public configuration. Keep Cloudflare API tokens and Wrangler development secrets out of the repository; `.dev.vars` and `.wrangler` are ignored.

## Contact

- GitHub: [haroon0x](https://github.com/haroon0x)
- LinkedIn: [Muhammed Haroon](https://linkedin.com/in/muhammed-haroon-0399962b8)
