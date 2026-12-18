"""SQLAlchemy 2 engine on psycopg 3. Schema lives in db/migrations/*.sql (plain SQL,
applied by the Postgres container on first start, or by `python -m app.migrate`)."""
from __future__ import annotations

from collections.abc import Iterator
from contextlib import contextmanager
from functools import lru_cache

from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import Session, sessionmaker

from .config import get_settings


def _normalise(url: str) -> str:
    # Accept postgres:// and postgresql:// and force the psycopg 3 driver.
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://"):]
    if url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://"):]
    return url


@lru_cache
def engine() -> Engine:
    url = get_settings().database_url
    if not url:
        raise RuntimeError("DATABASE_URL is not set")
    return create_engine(_normalise(url), pool_pre_ping=True, pool_size=5, max_overflow=5)


@lru_cache
def _factory() -> sessionmaker[Session]:
    return sessionmaker(engine(), expire_on_commit=False)


@contextmanager
def session() -> Iterator[Session]:
    with _factory()() as s:
        try:
            yield s
            s.commit()
        except Exception:
            s.rollback()
            raise
