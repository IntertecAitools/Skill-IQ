# SkillIQ: tech stack

The stack you chose stays as it is. Anything I've added is labelled:

- **[CHOSEN]**: your choice, unchanged.
- **[ADD]**: something extra the product needs to work.
- **[BETTER]**: a swap I recommend, with the reason.
- **[CAUTION]**: a legal or platform risk to plan around.

## Core

| Layer | Choice | Label | Why |
|---|---|---|---|
| Web app | Next.js (App Router) + React + TypeScript | [CHOSEN] + [ADD] TypeScript | One codebase for pages and the API routes the UI calls. TypeScript catches mistakes in the shared data shapes (leads, sources, pitches). |
| Styling | Tailwind CSS | [CHOSEN] | The concepts already use Tailwind, so the chosen one ports over directly. |
| Workers | Python + FastAPI | [CHOSEN] | yt-dlp, Graphify, the scrapers and the file parsers are all Python. |
| Database | PostgreSQL | [CHOSEN] | |
| Geo search | **PostGIS** extension | [ADD] | Fast "every place within 3 km" queries. It is a Postgres extension, not a new database. |
| Similarity | **pgvector** extension | [ADD] | Matches each business to the creator's most similar reel. Also inside Postgres. |
| Job queue | **Redis + RQ** (or Celery) | [ADD] | Scraping, transcription and brain builds run for minutes. The web app hands them to workers and shows progress (the "In progress" panel). |
| Hosting for Postgres | Supabase (managed Postgres with PostGIS, pgvector, auth and file storage) | [BETTER], optional | Saves building auth and file uploads yourself. Plain Postgres works too. |

## Ingest ("Get started" zone)

| Input | Tool | Label | Notes |
|---|---|---|---|
| Creator's own Instagram | Instagram Graph API | [CHOSEN path: API first] | Gives views, reach and saves per reel. Needs a Business/Creator account. |
| YouTube / TikTok videos | **yt-dlp** | [CHOSEN] | Downloads existing subtitles and transcripts. |
| Videos with no captions | **faster-whisper** | [ADD] | yt-dlp can only fetch captions that already exist. Whisper transcribes the audio of the rest. |
| Other public pages (website, X, LinkedIn) | Scrapling or Playwright | [CHOSEN path: scrape when no API] | **[CAUTION]** Scraping Instagram, X or LinkedIn breaks their terms of service. Read only the creator's own accounts, through sign-in, and use official APIs where they exist. |
| Folders, ZIPs, PDF, DOCX, XLSX | `zipfile`, `pypdf`, `python-docx`, `openpyxl`/`pandas` | [ADD] | Extract the text, then pass it to Graphify. |

## Brain

| Part | Choice | Label | Notes |
|---|---|---|---|
| Graph builder | **Graphify** (`pip install graphifyy`, v0.9.42 already on this machine) | [CHOSEN] | Turns docs, transcripts and media into `graph.json`: core themes ("god nodes") and sub-niches (communities). Re-run as content grows. |
| Graph view | **react-force-graph** or **Sigma.js** inside the app | [BETTER] than Obsidian | The brain stays a page of the dashboard, not a separate app. An Obsidian export (`--obsidian`) can remain an optional download. |
| Brain store | `graph.json` per creator in file storage, with nodes mirrored to Postgres | [ADD] | The AI can query the graph, and the UI can load it fast. |

## Leads and outreach

| Part | Choice | Label | Notes |
|---|---|---|---|
| Places in a radius | Google Places API (New): Nearby / Text Search | [ADD] | The safe default. **[CAUTION]** Scraping Google Maps directly breaks Google's terms. |
| Email finding | Website crawl first, then Hunter | [ADD] | |
| Email verification | ZeroBounce or NeverBounce | [ADD] | Protects the sending domain from bounces. |
| First email | The creator's own Gmail or Outlook (OAuth), max 20–40 a day | [ADD] | **[CAUTION]** Resend's policy bans cold outreach, so Resend handles only follow-ups after a reply and app notifications. |
| Reply tracking | Gmail / Graph API thread sync | [ADD] | Open tracking is unreliable (Apple Mail pre-loads images), so the tracker trusts replies more than opens. |
| AI | Claude Sonnet 5.5 for pitches and brain summaries; Claude Haiku 5.5 for bulk tagging and scoring | [ADD] | From the research doc. |
| Map UI | Mapbox GL JS or Google Maps JS | [ADD] | Draws the radius circle and the pins. |

## Proposed folder layout (after a concept is chosen)

```
/                     ← Next.js app at the root
  public/
  src/
    app/              ← routes: dashboard, ingest, brain, leads, outreach, settings
    components/
    lib/
  worker/             ← Python: FastAPI, jobs (ingest, yt-dlp, whisper, graphify, places, email)
  db/migrations/      ← SQL for Postgres + PostGIS + pgvector
  docs/               ← this file and later specs
  design-concepts/    ← the 5 static concepts (reference only)
  Context/  reference/
  package.json  tailwind.config.ts  .env.example
```
