# AGS Stones and Pavers — Project Notes

Site: https://www.agsstonesandpavers.com (Vercel). Remote: `https://github.com/diguinddtank-code/ags-stones-and-pavers-`.
Run `git remote -v` before any commit/push and confirm it matches. Commit/push only when the user asks.

## Stack

- Vite + React 19 + TypeScript + Tailwind, `react-router-dom` v7, `framer-motion`, `lucide-react`.
- Colors: `soot` #1b1c1d, `paper` #f1ece2, `joint` #cfc6b6, `clay` #9c4a2c, `brand-gold` #e2a33a, stone blocks #d9cfbe / #cbbfab. Fonts: Barlow Condensed (display), Barlow (text).
- Forms post to Web3Forms — do not change them. The Web3Forms plan is free (no attachments): for a 3D Yard Studio design, `/quote` stores a picture (`lib/designSheet.ts` → `api/design-image.ts`, Vercel Blob, public store) and adds its link to the message. Without a store the request goes out without that line.

## Design language: laid stone by stone

- The page reads like a wall being built: square corners (Tailwind `rounded-*` resolves to 0, only `rounded-full` is round), 4-5px joints,
  running-bond block layouts, no shadows, no icon cards, no pill labels. Lists are courses: `border-t-2 border-soot` + `border-b border-joint`.
- Shared classes live in `index.css` (`.h-section`, `.btn`, `.btn-gold`, `.btn-line`, `.link-line`, `.course`, `.hero-in`); inner pages open with `components/PageHero.tsx`.
- Motion sets things down from above with a fast landing (`lib/useReveal.ts`, `components/motion/RouteMotion.tsx`). Everything must read without motion (`prefers-reduced-motion`).
- `components/WallBuild.tsx` plays a rendered wall video once in view (home + retaining wall pages); it never pins the scroll. The video loads only near the section. It is an illustration and is captioned as one.
- 3D renders and studio images are concepts: always label them, never present them as AGS jobs.

## 3D Yard Studio (`/design-your-yard`)

- `lib/yardDesign.ts` = options, finishes, share code, quantities. `components/yard/layout.ts` = plans and cameras; `stone.ts` lays every stone; `Zones.tsx` draws the areas.
- three.js and the scene load only on this page. The design reaches `/quote` through `sessionStorage` and is written into the project details field.
- Assets: `node scripts/prepare-stone-assets.mjs` (surfaces), `scripts/blender/*.py` + `scripts/pack-house.mjs` (models), `scripts/blender/wall_section.py` + `scripts/make-wall-video.mjs` (wall video), `scripts/blender/course.py` (block strip). Blender runs through the `bpy` Python package.
- Sources and licences: `docs/assets.md`.

## SEO architecture (prerendered SPA)

- `npm run build` = client build → SSR build of `entry-server.tsx` → `scripts/prerender.mjs`.
  The prerender writes one static HTML per route (`dist/<route>.html`), `404.html` and `sitemap.xml`,
  and **fails the build** if a page lacks a title/canonical, has invalid JSON-LD or links to a URL that doesn't exist.
- `lib/routes.ts` is the single list of indexable URLs (sitemap + prerender). New page type → add it there.
- `lib/business.ts` holds NAP, hours, geo, social links and the shared schema builders. Never hardcode NAP elsewhere.
- `components/SEO.tsx` renders title/description/canonical/OG + one JSON-LD `@graph`
  (WebSite, LocalBusiness, WebPage, BreadcrumbList + page-specific nodes). Canonical defaults to the current path.
- Service pages (`pages/ServicePage.tsx`):
  - core hubs at `/service/:id` (`CORE_SERVICE_IDS` in `lib/serviceData.ts`);
  - hand-written local pages at `/:id` (`serviceDataDb` + `pageMeta` in `lib/serviceFaqs.ts`);
  - generated service × city pages at `/:prefix-:city-ga` (`lib/localPages.ts`, cities in `lib/cities.ts`).
  - Unknown slugs render a real 404 (no soft-404s).
- Blog: `lib/blogData.tsx` + `lib/blogPostsDecember.tsx` (posts), `lib/blogSeo.ts` (search title, description, short answer of older posts),
  `lib/blogBlocks.tsx` (article components). Every post needs `seoTitle` (~60 characters), `metaDescription`, `quickAnswer`, FAQs and `sources` when it states outside facts.
- `lib/llms.ts` writes `llms.txt`, `llms-full.txt`, `feed.xml`, `geo.json` and `location.json` at build time. Never add them to `public/` by hand.
- `lib/localFacts.ts` + `components/LocalFacts.tsx` = the direct answer, price table and city facts on every service page (also used by the schema, descriptions and `llms-full.txt`). City terrain comes from `node scripts/city-terrain.mjs`, age of homes from the Census (ACS); keep the source note when a number changes.
- `overviewParagraphs` in `lib/serviceData.ts` is old, unverified copy: never publish it. Pages and llms files use `lib/serviceCopy.ts`.
- Off-site work (reviews, profiles, monthly AI check): `docs/ai-visibility-plan.md` (local only: this repo is public, do not commit it).
- `lib/pricing.ts` holds the price ranges used in the service FAQs; `lib/cities.ts` holds the sourced retaining wall permit rule per city.
- No ratings or review counts in schema or text without a source the owner confirmed.
- After a deploy: `npm run indexnow` tells Bing (used by Copilot and ChatGPT search) which pages changed.
- Icons: `node scripts/make-icons.mjs` rebuilds the favicon set from the real logo (`public/brand/ags-logo.png`); bump `?v=` in `index.html` and `site.webmanifest` after a change.
- `vercel.json`: `cleanUrls`, no trailing slash, 301s from generated slugs to hand-written pages that cover the same service + city.
