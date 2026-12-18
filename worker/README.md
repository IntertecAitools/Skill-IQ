# SkillIQ worker

Python 3.12 · FastAPI · SQLAlchemy 2 + psycopg 3 · Postgres 17 (PostGIS + pgvector) · Redis + RQ.

The Next.js app (repo root) calls this API at `NEXT_PUBLIC_API_URL` (default `http://localhost:8000`).
Response shapes mirror `src/lib/mock.ts`, camelCase on the wire, so swapping mock data for
`fetch()` changes only the data layer.

## Run it

**Quickest: no Docker, in-memory demo data** (same content as mock.ts, jobs run on a thread):

```bash
cd worker
py -3.12 -m venv .venv
.venv/Scripts/python -m pip install -e ".[dev]"      # macOS/Linux: .venv/bin/python
.venv/Scripts/python -m uvicorn app.main:app --reload --port 8000
# open http://localhost:8000/docs
.venv/Scripts/python -m pytest -q
```

**Full stack** (Postgres + PostGIS + pgvector, Redis, API, RQ worker):

```bash
cp .env.example .env           # at the repo root; blanks mean "stub"
docker compose up -d --build   # API on :8000, Postgres on :5432, Redis on :6379
```

Postgres applies `db/migrations/*.sql` on its first start (empty volume). For hosted Postgres
(Supabase, RDS) run `python -m app.migrate` with `DATABASE_URL` set.

Heavy extras (`faster-whisper`, `graphifyy`) only go into the `rq-worker` image:
`pip install -e ".[ml]"` if you run jobs outside Docker.

### Database image

`docker/postgres/Dockerfile` = `postgis/postgis:17-3.5` + `apt-get install postgresql-17-pgvector`.
PostGIS is the bigger, fussier build, so we start from the official PostGIS image and add
pgvector, a single small package from the PGDG apt repo that image already trusts. An init
script can't do this because `docker-entrypoint-initdb.d` runs as the `postgres` user without
apt rights, so the package is baked in at build time.

## Architecture

```
 Next.js (src/)  ──fetch NEXT_PUBLIC_API_URL──▶  FastAPI  app/main.py  (:8000)
                                                   │  routers/: core sources brain leads pitches
                                                   │            outreach chat settings
                                                   │
                         ┌─────────────────────────┼──────────────────────────┐
                         ▼                         ▼                          ▼
                  store/ (get_store)          jobs/enqueue()            connectors/
                  ├─ memory.py  (no DB)       ├─ Redis + RQ ─▶ rq-worker   ├─ agent_reach.py  (CLI, read-only)
                  └─ sql.py ──▶ Postgres      └─ inline thread (dev)       ├─ ytdlp.py        (TikTok, captions)
                       PostGIS  radius search        │                    ├─ transcribe.py   (faster-whisper)
                       pgvector content_items        ▼                    ├─ graphify_brain.py
                       jobs table ◀── progress.Reporter (pct/meta)        ├─ places.py       (Google Places New)
                                        ▲                                 ├─ email_finder.py (Hunter, ZeroBounce)
           UI "In progress" strip ── GET /jobs (poll)                     ├─ gmail.py        (first touch, OAuth)
                                                                          ├─ resend_followups.py (after reply)
                                                                          └─ anthropic_client.py (Claude)
```

Jobs (`app/jobs/tasks.py`): `ingest_source`, `transcribe_video`, `build_brain`, `lead_search`,
`verify_emails`, `send_pitch`. Each writes `pct`/`meta`/`state` to the `jobs` table.
RQ mode needs both `REDIS_URL` and `DATABASE_URL`; otherwise jobs run inline.

## API

| Method | Path | Notes |
|---|---|---|
| GET | `/health` | storage (`memory`/`postgres`), queue (`inline`/`redis`), whether Agent Reach is installed |
| GET | `/me` | creator (mock.ts `creator`) |
| GET | `/jobs?active=true`, `/jobs/{id}` | the "In progress" strip |
| GET | `/sources` | context sources |
| POST | `/sources/link` | `{url}` → detects brand like `detectBrand()`, queues `ingest_source` |
| POST | `/sources/upload` | multipart `files[]`: file, ZIP, or a folder (relative paths kept) |
| GET | `/brain` | `{stats, groups, nodes[{id,label,g,god,degree}], links[{source,target}]}` |
| POST | `/brain/rebuild` | queues Graphify |
| POST | `/leads/search?refresh=true` | `{lat,lng,radiusKm,categories[],minScore}` → known leads now + Places job |
| GET | `/leads?status=`, `/leads/{id}` | list, detail (never a street address) |
| PATCH | `/leads/{id}` | `{status}` (new/planned/drafted/sent/opened/replied/won/lost/bounced) |
| POST | `/pitches/draft` | `{leadId, model?, tone?}` → Claude (`claude-sonnet-5-5`) or template stub |
| POST | `/pitches/send` | `{leadId, subject, body, approved:true}` → gated `send_pitch` job |
| GET | `/outreach`, `/outreach/threads?status=` | KPIs + threads for list and Kanban views |
| GET | `/chat/options` | models + voice options for New session |
| GET | `/chat/sessions` | recent sessions |
| POST | `/chat` | `{sessionId?, message, model?, attachments[]}` (attachments = source ids) |
| GET/POST | `/settings/connections`, `GET /settings/connections/catalog`, `DELETE /settings/connections/{brand}` | |
| GET/PUT | `/settings/api-keys`, `DELETE /settings/api-keys/{provider}` | Fernet-encrypted; returns `last4` only |

## Connectors: real vs stub

| Connector | With key / tool present | Without |
|---|---|---|
| `agent_reach.py` | runs the `agent-reach` CLI (timeout, JSON parse, error → status, no retry on blocked/login/rate-limit) | `NEED_SETUP` status |
| `ytdlp.py` | real yt-dlp (TikTok listing, VTT captions, audio) | raises, job fails with message |
| `transcribe.py` | faster-whisper, lazy import | "not installed" error |
| `graphify_brain.py` | `python -m graphify extract <dir> --backend claude --out <dir>` → graph.json → nodes/links | needs Anthropic key |
| `places.py` | Places API (New) Nearby/Text Search | 12 deterministic sample places |
| `email_finder.py` | Hunter domain search + ZeroBounce | `hello@domain` "Likely", never "Verified" |
| `gmail.py` | **stub** (OAuth flow not wired) | stub message ids |
| `resend_followups.py` | Resend API, after-reply only | stub id |
| `anthropic_client.py` | Claude, server-side refusal fallback on | mock.ts canned replies / `pitchFor()` template |

Keys come from the environment first, then from keys saved in Settings (decrypted per call).

## Legal notes

Not legal advice; review per market before launch. Full text in `app/legal.py`.

1. **No scraping Google Maps or Instagram** (or X/LinkedIn/Facebook). Places come from the Google
   Places API. Social content is the creator's *own*, via official APIs first, Agent Reach
   (read-only) second.
2. **Never automate a login.** On `NEED_LOGIN`, the source shows "Needs sign-in" and the user
   runs `agent-reach login <channel>` themselves.
3. **Business contact data only.** Role inboxes and addresses a business publishes. No street
   address leaves the API.
4. **Cold email gated by country** (`COLD_EMAIL_COUNTRIES`, default `US`; `DE` always blocked).
   First touch from the creator's own Gmail/Outlook, human-approved, `DAILY_SEND_CAP` per day,
   with opt-out and sender identity; suppression list checked first.
5. **Resend only after a reply.** Its policy bans cold outreach; `resend_followups.py` refuses otherwise.
