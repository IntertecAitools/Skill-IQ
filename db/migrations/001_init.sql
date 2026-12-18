-- SkillIQ · 001_init
-- Postgres 17 + PostGIS 3.5 + pgvector.
-- Shapes mirror src/lib/mock.ts so the front end can swap mock data for the API
-- without changing its components.
--
-- Privacy rules baked into the schema:
--   * places keep a point (for radius search) but the API never returns a street
--     address to the UI. `address` exists only for de-duplication and is optional.
--   * contacts store business contact data only (role inboxes, published emails).
--   * suppression_list is checked before any send.

BEGIN;

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;   -- gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS citext;

-- ───────────── enums ─────────────
CREATE TYPE lead_status   AS ENUM ('new','planned','drafted','sent','opened','replied','won','lost','bounced');
CREATE TYPE source_status AS ENUM ('done','running','queued','action');
CREATE TYPE source_kind   AS ENUM ('profile','file');
CREATE TYPE contact_conf  AS ENUM ('Verified','Likely','DM only');
CREATE TYPE job_state     AS ENUM ('queued','running','done','failed','needs_signin');
CREATE TYPE message_dir   AS ENUM ('out','in');
CREATE TYPE chat_role     AS ENUM ('user','assistant','system');
CREATE TYPE connection_state AS ENUM ('connected','needs_signin','disconnected','error');

-- ───────────── people ─────────────
CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         citext UNIQUE NOT NULL,
  name          text NOT NULL,
  plan          text NOT NULL DEFAULT 'Free',
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE creators (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name            text NOT NULL,
  handle          text,
  city            text,
  country         char(2) NOT NULL DEFAULT 'US',     -- gates cold email (see worker/app/legal.py)
  studio          text,
  home_location   geography(Point, 4326),            -- centre for lead radius search
  searches_used   int NOT NULL DEFAULT 0,
  searches_cap    int NOT NULL DEFAULT 5,
  content_dir     text,                              -- where Graphify reads from
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX creators_user_idx ON creators(user_id);

-- ───────────── context ─────────────
CREATE TABLE sources (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id  uuid NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  brand       text NOT NULL,                  -- BrandKey: instagram, youtube, tiktok, zip, folder, …
  kind        source_kind NOT NULL,
  label       text NOT NULL,                  -- URL or file/folder name
  method      text NOT NULL,                  -- "Agent Reach · Instagram", "Upload", …
  meta        text NOT NULL DEFAULT '',
  status      source_status NOT NULL DEFAULT 'queued',
  pct         smallint CHECK (pct BETWEEN 0 AND 100),
  storage_path text,                          -- for uploads
  error_code  text,                           -- last Agent Reach error code
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sources_creator_idx ON sources(creator_id, created_at DESC);

CREATE TABLE content_items (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id    uuid NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  source_id     uuid REFERENCES sources(id) ON DELETE SET NULL,
  platform      text NOT NULL,
  external_id   text,
  url           text,
  title         text,
  text          text,                          -- caption / transcript / extracted doc text
  published_at  timestamptz,
  views         bigint,
  saves         bigint,
  likes         bigint,
  niche         text,
  embedding     vector(1024),
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (creator_id, platform, external_id)
);
CREATE INDEX content_items_creator_idx ON content_items(creator_id, published_at DESC);
CREATE INDEX content_items_embedding_idx ON content_items USING hnsw (embedding vector_cosine_ops);

-- ───────────── brain (mirrors graphify graph.json) ─────────────
CREATE TABLE brain_nodes (
  creator_id   uuid NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  id           text NOT NULL,                 -- graphify node id
  label        text NOT NULL,
  community    int,                           -- graphify community -> UI group "g"
  community_name text,
  is_god       boolean NOT NULL DEFAULT false,-- most-connected node per community
  degree       int NOT NULL DEFAULT 0,
  source_file  text,
  attrs        jsonb NOT NULL DEFAULT '{}',
  PRIMARY KEY (creator_id, id)
);
CREATE INDEX brain_nodes_comm_idx ON brain_nodes(creator_id, community);

CREATE TABLE brain_edges (
  creator_id  uuid NOT NULL,
  source      text NOT NULL,
  target      text NOT NULL,
  relation    text,
  confidence  real,
  PRIMARY KEY (creator_id, source, target),
  FOREIGN KEY (creator_id, source) REFERENCES brain_nodes(creator_id, id) ON DELETE CASCADE,
  FOREIGN KEY (creator_id, target) REFERENCES brain_nodes(creator_id, id) ON DELETE CASCADE
);

CREATE TABLE brain_builds (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id  uuid NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  nodes       int NOT NULL,
  edges       int NOT NULL,
  communities int NOT NULL,
  files       int NOT NULL DEFAULT 0,
  graph_path  text NOT NULL,
  built_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX brain_builds_creator_idx ON brain_builds(creator_id, built_at DESC);

-- ───────────── leads ─────────────
CREATE TABLE places (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  google_place_id text UNIQUE,                -- Places API (New) id; never scraped
  name            text NOT NULL,
  category        text NOT NULL,              -- Café, Brunch, Bakery, Fitness, …
  location        geography(Point, 4326) NOT NULL,
  address         text,                       -- internal only; never returned to the UI
  rating          numeric(2,1),
  reviews         int,
  website         text,
  instagram       text,
  hours           text,
  country         char(2),
  fetched_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX places_location_gix ON places USING gist (location);
CREATE INDEX places_category_idx ON places(category);

CREATE TABLE contacts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id    uuid NOT NULL REFERENCES places(id) ON DELETE CASCADE,
  kind        text NOT NULL CHECK (kind IN ('email','instagram_dm','form','phone')),
  value       text NOT NULL,                  -- business contact only (role inbox, published address)
  confidence  contact_conf NOT NULL DEFAULT 'Likely',
  found_via   text NOT NULL,                  -- website | hunter | manual
  verified_via text,                          -- zerobounce | neverbounce
  verified_at timestamptz,
  UNIQUE (place_id, kind, value)
);

CREATE TABLE leads (
  id             bigserial PRIMARY KEY,       -- numeric ids, like mock.ts
  creator_id     uuid NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  place_id       uuid NOT NULL REFERENCES places(id) ON DELETE CASCADE,
  contact_id     uuid REFERENCES contacts(id) ON DELETE SET NULL,
  fit_score      smallint NOT NULL CHECK (fit_score BETWEEN 0 AND 100),
  score_reasons  jsonb NOT NULL DEFAULT '[]', -- string[]
  matches        jsonb NOT NULL DEFAULT '[]', -- brain themes that matched
  best_reel_id   uuid REFERENCES content_items(id) ON DELETE SET NULL,
  hook           text,
  offer          text,
  status         lead_status NOT NULL DEFAULT 'new',
  search_id      uuid,                        -- the lead_search job that found it
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (creator_id, place_id)
);
CREATE INDEX leads_creator_status_idx ON leads(creator_id, status);
CREATE INDEX leads_creator_score_idx ON leads(creator_id, fit_score DESC);

CREATE TABLE pitches (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id     bigint NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  channel     text NOT NULL DEFAULT 'email' CHECK (channel IN ('email','instagram_dm')),
  subject     text,
  body        text NOT NULL,
  model       text NOT NULL,
  approved    boolean NOT NULL DEFAULT false, -- a human approves every first touch
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pitches_lead_idx ON pitches(lead_id, created_at DESC);

-- ───────────── outreach ─────────────
CREATE TABLE threads (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id          bigint NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  via              text NOT NULL DEFAULT 'Gmail',   -- Gmail | Outlook (first touch); Resend only after reply
  provider_thread_id text,
  subject          text NOT NULL,
  status           lead_status NOT NULL DEFAULT 'sent',
  sent_at          timestamptz,
  last_event       text,
  last_event_at    timestamptz,
  next_step        text,
  next_step_due    date
);
CREATE INDEX threads_lead_idx ON threads(lead_id);
CREATE INDEX threads_status_idx ON threads(status);

CREATE TABLE messages (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id    uuid NOT NULL REFERENCES threads(id) ON DELETE CASCADE,
  direction    message_dir NOT NULL,
  provider     text NOT NULL,                       -- gmail | outlook | resend
  provider_message_id text,
  body         text,
  sent_at      timestamptz NOT NULL DEFAULT now(),
  opened_at    timestamptz                          -- unreliable (Apple MPP); replies matter more
);
CREATE INDEX messages_thread_idx ON messages(thread_id, sent_at);

CREATE TABLE suppression_list (
  creator_id  uuid NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  value       citext NOT NULL,                      -- email or domain
  reason      text NOT NULL,                        -- unsubscribe | bounce | complaint | manual
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (creator_id, value)
);

-- ───────────── jobs (polled by the "In progress" strip) ─────────────
CREATE TABLE jobs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id  uuid REFERENCES creators(id) ON DELETE CASCADE,
  kind        text NOT NULL,         -- ingest_source | transcribe_video | build_brain | lead_search | verify_emails | send_pitch
  label       text NOT NULL,         -- "Transcribing YouTube videos"
  meta        text NOT NULL DEFAULT '',  -- "yt-dlp · 42 of 58"
  brand       text,                  -- BrandKey for the progress bar colour
  state       job_state NOT NULL DEFAULT 'queued',
  pct         smallint NOT NULL DEFAULT 0 CHECK (pct BETWEEN 0 AND 100),
  rq_id       text,
  error       text,
  payload     jsonb NOT NULL DEFAULT '{}',
  result      jsonb,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX jobs_active_idx ON jobs(creator_id, updated_at DESC) WHERE state IN ('queued','running','needs_signin');

-- ───────────── settings ─────────────
CREATE TABLE connections (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id  uuid NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  brand       text NOT NULL,                -- instagram, gmail, places, …
  account     text,                         -- handle or email shown in Settings
  via         text NOT NULL,                -- "Agent Reach", "OAuth", "API key"
  state       connection_state NOT NULL DEFAULT 'disconnected',
  stat        text,                         -- sidebar bubble text ("24.8K")
  oauth_token_enc bytea,                    -- Fernet-encrypted OAuth token blob
  updated_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (creator_id, brand)
);

CREATE TABLE api_keys (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id  uuid NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  provider    text NOT NULL,                -- anthropic | google_places | hunter | zerobounce | resend | mapbox | …
  key_enc     bytea NOT NULL,               -- Fernet ciphertext; plaintext never stored or returned
  last4       char(4) NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (creator_id, provider)
);

-- ───────────── chat ─────────────
CREATE TABLE sessions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id  uuid NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  title       text NOT NULL,
  brand       text,
  model       text NOT NULL DEFAULT 'claude-sonnet-5-5',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_creator_idx ON sessions(creator_id, updated_at DESC);

CREATE TABLE chat_messages (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id  uuid NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  role        chat_role NOT NULL,
  content     text NOT NULL,
  attachments jsonb NOT NULL DEFAULT '[]',  -- [{source_id}] picked from context or uploaded
  model       text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX chat_messages_session_idx ON chat_messages(session_id, created_at);

-- ───────────── audit ─────────────
CREATE TABLE audit_log (
  id          bigserial PRIMARY KEY,
  creator_id  uuid REFERENCES creators(id) ON DELETE SET NULL,
  actor       text NOT NULL,                -- user | worker | system
  action      text NOT NULL,                -- api_key.set, pitch.send, connection.update, …
  target      text,
  detail      jsonb NOT NULL DEFAULT '{}',  -- never contains secrets
  at          timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_creator_idx ON audit_log(creator_id, at DESC);

COMMIT;
