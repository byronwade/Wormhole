# Wormhole web

The public Wormhole site: product pages, downloads, documentation, audience pages and join links. TanStack Start renders it on a single Cloudflare Worker named `wormhole`. Vite builds the server and browser code; Cloudflare serves static assets alongside the Worker.

## Quick start

Use Node.js 22.12+ and the repository's pnpm 10.23.0. From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm --filter @wormhole/web dev
```

Open the localhost URL printed by Vite. Development runs SSR in Cloudflare's local Workers runtime. No Cloudflare login, application secrets, Rust build or desktop build is required.

## Architecture

```mermaid
flowchart LR
  Browser --> Assets[Cloudflare static assets]
  Browser --> Worker[wormhole Worker]
  Worker --> Router[TanStack Start SSR and file routes]
  Router --> Release[Server function: GitHub release lookup]
  Browser -->|Open 3D preview| Scene[Lazy Three.js and React Three Fiber chunk]
```

| Path | Responsibility |
| --- | --- |
| `src/router.tsx` | Router instance, intent preloading and scroll restoration |
| `src/routes/__root.tsx` | HTML shell, head tags, stylesheet, theme and recovery UI |
| `src/routes/` | 70 page routes, shared docs layout, robots and sitemap handlers |
| `src/routeTree.gen.ts` | Generated, checked-in route types; Vite refreshes this file |
| `src/lib/seo.ts` | Titles, descriptions, canonical URLs, Open Graph and Twitter tags |
| `src/lib/release-functions.ts` | Server function called by download route loaders |
| `src/lib/releases.server.ts` | GitHub fetch, timeout, response validation and fallback |
| `src/components/scene-preview.tsx` | Opt-in, client-only 3D boundary |
| `src/styles.css` | Tailwind CSS v4, local font faces and site styles |
| `public/_headers` | Security and cache headers for static assets |
| `src/start.ts` | Response headers and server-function CSRF protection |
| `vite.config.ts` | Cloudflare, Tailwind, Start and React plugins, in that order |
| `wrangler.jsonc` | Worker name, compatibility, placement and request logs |

Page components are split by route. Index files preserve parent URLs without rendering a second page around child routes. The `/docs` layout owns the sidebar and mobile navigation. `/for/$slug` validates its audience and returns 404 for unknown slugs. `/j/$code` preserves app links, code copying and platform detection; it is excluded from search and shared caches.

Download loaders run on the server for initial rendering and through a server function during browser navigation. GitHub responses have a three-second timeout and a five-minute Cloudflare subrequest cache. Rate limits, invalid responses and network failures use the existing release fallback, so download links remain available. A fallback release may lag the latest release.

Each page defines its own head metadata. JSON-LD remains server-rendered and escapes embedded markup. The sitemap includes every public static page and audience; join codes are excluded. Update `SITE_URL` in `src/lib/site.ts` when configuring a production domain.

## 3D without the startup cost

The homepage keeps its CSS hero and offers an explicit 3D preview. Opening it mounts a `React.lazy` scene inside `Suspense` after the browser has mounted. Closing it unmounts the canvas. No WebGL code runs during SSR or hydration, and the server build removes the scene import entirely.

`three` and `@react-three/fiber` live in a separate dynamic chunk. Documentation, downloads and marketing navigation never import that chunk. The scene does not use Drei, so that package is omitted. Reduced-motion users receive a still frame; unsupported WebGL or a failed chunk load produces an inline recovery message.

When adding a scene, keep all renderer imports under `src/components/three/`, preserve the client-only boundary and run `check:bundles`. Never import a renderer into the root shell or a shared navigation component.

The bundle check caps the shared entry at 140 KiB gzip and the optional scene at 256 KiB gzip. It also checks every route's static import graph and verifies that no scene module is emitted into the Worker. Vite's raw chunk warning budget is 900 kB to accommodate the deferred renderer.

## Scripts

Run these from the repository root with `pnpm --filter @wormhole/web <script>`:

| Script | Purpose |
| --- | --- |
| `dev` | Vite development server on loopback |
| `typecheck` | Strict TypeScript checking with no output |
| `lint` | ESLint, TypeScript and hook rules; zero warnings allowed |
| `test` | Vitest: original smoke test, route contract, SEO, JSON-LD, release recovery and lazy scene lifecycle |
| `test:watch` | Interactive Vitest runner |
| `build` | Production browser assets and Worker modules |
| `check:bundles` | Verify route import graphs exclude 3D and the Worker contains no scene; print raw/gzip sizes |
| `preview` | Serve the production build in the local Workers runtime |
| `clean` | Remove only generated web build/runtime files; works on Windows and Unix |

Before a PR:

```sh
pnpm --filter @wormhole/web typecheck
pnpm --filter @wormhole/web lint
pnpm --filter @wormhole/web test
pnpm --filter @wormhole/web build
pnpm --filter @wormhole/web check:bundles
pnpm --filter @wormhole/web preview --port 4173 --strictPort
```

In a second terminal, smoke-test the SSR pages and metadata endpoints:

```sh
curl -f -I http://127.0.0.1:4173/
curl -f http://127.0.0.1:4173/docs/architecture
curl -f http://127.0.0.1:4173/for/video-editors
curl -f http://127.0.0.1:4173/download/macos
curl -f http://127.0.0.1:4173/robots.txt
curl -f http://127.0.0.1:4173/sitemap.xml
```

Check browser navigation, the mobile docs menu and the opt-in 3D preview. Verify the Network panel contains no scene request until the preview opens. Stop preview with Ctrl+C when finished.

## Assets, caching and runtime

- Tailwind runs through `@tailwindcss/vite`. Fonts are self-hosted WOFF2 Latin subsets with `font-display: swap`; licenses and source URLs live in `public/fonts/`.
- Hashed `/assets/*` use `public, max-age=31536000, immutable`. Fonts revalidate daily. Public HTML revalidates on every visit; join pages and server functions use `private, no-store`.
- Worker responses and static assets set `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` and `X-Frame-Options: DENY`.
- The Worker uses smart placement, `nodejs_compat`, `global_fetch_strictly_public` and request logs. No database, KV, queue or separate asset deployment is required.
- `dist/client/` contains browser assets. `dist/server/` contains Worker modules and the generated Wrangler configuration. `.wrangler/deploy/config.json` points Wrangler at that build. These outputs are ignored by Git.

## Cloudflare Workers deployment

Deployment is a separate release action after review. This migration does not deploy the site.

1. Confirm the intended Cloudflare account with `pnpm --filter @wormhole/web exec wrangler whoami`. Authenticate with `wrangler login` if needed.
2. Run the checks above and build from the reviewed commit.
3. Inspect `dist/server/wrangler.json`: the name must be `wormhole`, with the generated `index.js` entry and `../client` assets directory. Keep the source entry in `wrangler.jsonc` unchanged; the Vite plugin writes the production entry.
4. Deploy from the repository root when release approval is complete:

   ```sh
   pnpm --filter @wormhole/web exec wrangler deploy
   ```

5. Use the URL Wrangler reports to verify pages, CSS/JS, metadata endpoints and browser hydration. Add the intended custom domain in Cloudflare after confirming `SITE_URL` matches. There is no production route or account ID hardcoded in this checkout.

Use the Cloudflare deployment history to roll back to a known-good version if a release fails smoke tests. Keep `.dev.vars`, credentials and generated Wrangler state out of Git.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Route types are missing after adding a page | Start Vite or run `build`, then commit the regenerated route tree |
| Invalid hook call | Keep React/React DOM aligned in web and retain Vite's React deduplication; the desktop workspace has its own runtime |
| Download page shows the fallback version | Check GitHub availability and rate limits; the fallback is deliberate |
| 3D preview shows a recovery message | Check WebGL support and the scene chunk request; normal site navigation remains available |
| Preview does not reflect edits | Rebuild before running `preview`; use `dev` for hot updates |

Stack references: [TanStack Start routing](https://tanstack.com/start/latest/docs/framework/react/guide/routing), [Cloudflare's Start integration](https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/), [Tailwind's Vite integration](https://tailwindcss.com/docs/installation/using-vite).
