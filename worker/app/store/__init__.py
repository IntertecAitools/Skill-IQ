"""Data access. `get_store()` returns the Postgres store when DATABASE_URL is set,
otherwise an in-memory store seeded from mock.ts (handy for front-end work and tests)."""
from __future__ import annotations

from functools import lru_cache

from ..config import get_settings
from .base import Store


@lru_cache
def get_store() -> Store:
    if get_settings().use_db:
        from .sql import SqlStore
        return SqlStore()
    from .memory import MemoryStore
    return MemoryStore()


__all__ = ["Store", "get_store"]
