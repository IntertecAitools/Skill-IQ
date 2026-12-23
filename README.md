# SkillIQ

**The creator lead engine.** SkillIQ learns a creator's niche from their own content, finds local businesses that fit, writes a personalised pitch with the creator's best-matching reel attached, and tracks every reply, all from one calm, black-and-white workspace.

> Status: working front end on mock data and a backend scaffold with stubbed connectors. "SkillIQ" is a working name.

---

## What it does

| Step | Where | What happens |
|---|---|---|
| 1. Upload context | **Upload context** | Connect profiles (Agent Reach for Instagram, YouTube, X, Facebook, LinkedIn; yt-dlp for TikTok), drop folders and files, or **scrape other accounts** (any reel, short, video or profile, saved as reference). |
| 2. Build the brain | **Brain** | Graphify turns everything into a knowledge graph of themes, formats and what performs. |
| 3. Find leads | **Leads** | A map-radius search of local businesses, each with a fit score, the reasons, contact confidence and brain matches. Street addresses are never shown. |
| 4. Draft & send | **Outreach → Drafts** | Scan & draft writes email and Instagram-DM drafts. Each has Match and Reach scores, one-click send, select-all, and an AI review before sending. |
| 5. Track | **Outreach → Tracker** | List and Kanban views of every thread, plus follow-ups, inbox health and the daily cap. |
| Ask anything | **New session** | A chat with voice dictation and voice mode, a model picker (Claude Sonnet 5.5 / Opus 5.5 / Haiku 5.5), attachments and `@` context. |

Plus **Plans**, and **Settings**: connections, API keys, sending rules, AI & pitches, and Advanced → Rates & packages.

## Principles

- **Black on white.** The only colour comes from the platforms themselves.
- **Official APIs first.** No scraping of Google Maps or Instagram directly. Only business contact data is stored, with its source and date.
- **First emails go from the creator's own inbox** (Gmail or Outlook), at most 40 a day and one per business. Resend is used only after a reply. Cold DMs are copied and sent by hand.
- **Cold email is gated by country** (CAN-SPAM, with PECR, GDPR and CASL needing review).

## Run it

**Everything in one terminal** (needs Node 22+ and Python 3.12; the first run installs the packages):

```bash
npm run app         # front end + API, in-memory demo data, no Docker
npm run app:full    # front end + API + Postgres + Redis + job worker (Docker must be running)
```

Ctrl+C stops everything. To run the parts separately:

**Front end** (Next.js 16, React 19, TypeScript, Tailwind CSS 4), at http://localhost:3000:

```bash
npm install
npm run dev
```

**Backend** (Python FastAPI + PostgreSQL with PostGIS & pgvector + Redis/RQ), API docs at http://localhost:8000/docs:

```bash
cp .env.example .env          # every key is optional; features fall back to stubs
docker compose up             # postgres, redis, worker API, rq-worker
# or, without Docker (in-memory demo data):
cd worker && python -m venv .venv && .venv/Scripts/pip install -e . && .venv/Scripts/python -m uvicorn app.main:app --port 8000
```

## Repository

| Path | What it holds |
|---|---|
| `src/app/` | Routes: `/` home, `/session`, `/upload`, `/brain`, `/leads`, `/outreach`, `/plans`, `/settings` |
| `src/components/` | `shell/` (sidebar, app shell), `ui.tsx` (shared primitives), one folder per section |
| `src/lib/` | `brands.tsx` (platform logos & colours), `mock.ts` and section data |
| `worker/` | FastAPI app, connectors (Agent Reach, yt-dlp, Whisper, Graphify, Google Places, Hunter/ZeroBounce, Gmail, Resend, Claude), RQ jobs. See `worker/README.md` |
| `db/migrations/` | Postgres schema |
| `brand/logos/current/` | The SkillIQ mark ("Play Circle"), its small-size cut and the lockup |
| `docs/` | `TECH-STACK.md`, `BUILD-BRIEF.md` |
| `design-concepts/final.html` | The approved static design |
| `Context/`, `reference/` | Business & product requirements, research, and UI references |

## Roadmap

- [x] Front end for every Phase 1 screen (mock data)
- [x] Backend scaffold: API, schema, connectors, jobs
- [ ] Wire the front end to the API (`NEXT_PUBLIC_API_URL`)
- [ ] Gmail / Outlook OAuth, live Agent Reach + yt-dlp ingestion, real Graphify brain
- [ ] Auth, onboarding, learning loop, admin console
