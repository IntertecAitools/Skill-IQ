"""Apply db/migrations/*.sql in order, once each. `python -m app.migrate`.

The Postgres container also runs them on first boot via docker-entrypoint-initdb.d;
this runner is for hosted Postgres (Supabase, RDS) where that hook doesn't exist.
"""
from __future__ import annotations

import sys
from pathlib import Path

from sqlalchemy import text

from .db import engine

MIGRATIONS = Path(__file__).resolve().parents[2] / "db" / "migrations"


def main() -> int:
    files = sorted(MIGRATIONS.glob("*.sql"))
    with engine().begin() as c:
        c.execute(text("CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz DEFAULT now())"))
        done = {r[0] for r in c.execute(text("SELECT name FROM schema_migrations"))}
        # The container's initdb hook applies 001 without recording it.
        if not done and c.execute(text("SELECT to_regclass('public.leads')")).scalar():
            c.execute(text("INSERT INTO schema_migrations(name) VALUES ('001_init.sql')"))
            done.add("001_init.sql")
    for f in files:
        if f.name in done:
            continue
        print(f"applying {f.name}")
        raw = engine().raw_connection()
        try:
            with raw.cursor() as cur:
                cur.execute(f.read_text(encoding="utf-8"))
                cur.execute("INSERT INTO schema_migrations(name) VALUES (%s)", (f.name,))
            raw.commit()
        finally:
            raw.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
