# SkillIQ front-end build brief (for every section agent)

## What we're building
SkillIQ: a creator lead engine. A creator uploads context (profiles, folders), the app builds a "brain" (knowledge graph) of their niche, finds local businesses to pitch on a map, writes pitches, and tracks cold-email replies.
Front end only for now. Use mock data. No real API calls.

**The approved design is `design-concepts/final.html`.** Open it and read it before you write code. It's a static prototype that uses `design-concepts/assets/mock.js` + `kit.js`. Rebuild your section in React with the same layout, polished further. Stay faithful to the layout. Upgrade the craft: spacing, alignment, real icons, motion and states.

## Stack (already installed; don't run `npm install`)
- Next.js **16.5** App Router + React 19 + TypeScript, Tailwind CSS **v4** (tokens in `src/app/globals.css` via `@theme`).
- **Next 16 differs from older versions.** Read `AGENTS.md` and the relevant pages in `node_modules/next/dist/docs/` before using an API you aren't sure about. Notes:
  - Components that read `window` or `document` on import (Leaflet) need `next/dynamic(..., { ssr: false })` inside a Client Component.
  - `useSearchParams` must sit inside a `<Suspense>` boundary.
- Icons: **lucide-react** (UI) and **react-icons/si** (brand logos). No hand-drawn SVG icons. Check that an icon name exists before using it: `grep "declare const Name:" node_modules/lucide-react/dist/lucide-react.d.ts`. For example, `Home` is now `House`.
- Libraries available: `react-leaflet` + `leaflet`, `d3-force`, `motion` (import from `motion/react`), `clsx`.

## Shared code (read it, use it, don't edit it)
- `src/components/ui.tsx`: `Page`, `PageHeader`, `SectionTitle`, `Card`, `Well`, `Button`, `ButtonLink`, `Tag`, `Segmented`, `StatusPill`, `Progress`, `Kbd`, `Avatar`, `cx`.
- `src/lib/brands.tsx`: `BrandIcon` (filled brand tile) and `BrandGlyph`. All colour in the product comes from brands. `BrandKey` lists them: instagram, youtube, tiktok, x, facebook, linkedin, gmail, outlook, places, drive, anthropic, resend, agentreach, ytdlp, graphify, folder, zip, pdf, web, brain, ai, voice…
- `src/lib/mock.ts`: creator, running jobs, period stats, todo, platformStats, sessions, ideas, trend, reels, sources, profileConnectors, folders, `detectBrand`, leads (with lat/lng), `pitchFor`, outreachKpis, threads, plans, models, `mockReply`.
- `src/components/shell/*`: the sidebar and app shell (already done). Your page renders inside `<main>`, a white rounded panel that scrolls.

Don't edit those files. If you need extra data, put it in `src/lib/<your-section>.ts`. Put components in `src/components/<your-section>/`. If you need a change to a shared file, say so in your final report.

## Visual rules
- **Black text on white.** The only colour comes from platform brands: icon tiles, the progress-bar fill of a platform job, chart accents. Use the status-pill tones for status.
- **Spacing scale:** 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40. Page padding `px-8 pt-8`. Gap between cards 12. Gap between sections 32–40.
- **Radii:** card 18 (`card` utility / `<Card>`), well 18, control 12, pills and nav are fully rounded. No sharp corners. No hard 1px borders as dividers between blocks; use soft shadow rings (`card`, `well`) and whitespace.
- **Type:**
  - Headings use `font-display` (Bricolage Grotesque, semibold, tight tracking).
  - Body uses Onest.
  - `font-serif` (Instrument Serif italic) is for rare accents only.
  - Page title is `<PageHeader>`, about 38px. Section titles are `<SectionTitle>`, 17px.
- **Feel:** premium, calm and clear. Hover states on everything clickable. Focus-visible states come from globals. Subtle motion (`animate-fade-up`, `motion` for popovers and drawers), nothing bouncy.
- Numbers use the `num` utility (tabular). Keep copy short and plain.
- **Privacy:** never show a business's street address.

## How to check your work
- Don't run `next build`. Other agents work in parallel, and concurrent builds clash.
- A dev server is already running on **http://localhost:3000**. Don't start another one.
- **Typecheck:** `npx tsc --noEmit`. Errors in other sections' files may appear while they work; only yours must be clean.
- **Lint:** `npx eslint src/app/<route> src/components/<section> src/lib/<section>.ts`.
- **Screenshot:** check your pages visually at 1440×900 with Playwright. Python Playwright and Chrome are at `C:/Program Files/Google/Chrome/Application/chrome.exe`, so pass `executable_path`. Look at the result, fix what looks off, repeat. Click through your interactions too.
- Save screenshots under `C:/Users/Aakash/AppData/Local/Temp/claude/s/944149926415/scratchpad/agents/<section>/`.

## Round 3 rules (these override anything above)
- **Font:** Apple's system font everywhere. `font-sans` and `font-display` both map to the SF Pro / Segoe UI Variable system stack in globals.css. Headings are **bold** (`font-display font-bold`). Never add Google fonts or `font-serif`.
- **Platform logos:** `BrandIcon` now defaults to `variant="glyph"`, a plain colour vector logo with no background tile. Use that everywhere except the sidebar (which uses `variant="tile"`).
- **Email logo:** follows the creator's chosen inbox. Use `sendingProvider` from `@/lib/mock` (Gmail or Outlook), never a hard-coded "gmail".
- **Page motion:** pages fade in (`animate-fade-up` is opacity only). Avoid transform animations on text or logos at rest; keep them crisp.
- **Instagram DMs:** Instagram's API does not allow cold DMs. A DM "send" therefore means: copy the message, open the business's Instagram profile, and mark the draft as sent by hand. Label it honestly in the UI ("Copy & open Instagram").
