"""Background jobs on Redis + RQ.

The API creates a `jobs` row, then enqueues `app.jobs.tasks.<name>(job_id, ...)`.
Tasks write progress back to that row through `progress.Reporter`, and the UI's
"In progress" strip polls GET /jobs.

RQ needs Postgres too (the worker is another process, so memory progress would
be invisible). With no REDIS_URL or no DATABASE_URL, jobs run inline on a thread
in the API process, which keeps local dev and tests working.
"""
from __future__ import annotations

import threading
from collections.abc import Callable
from functools import lru_cache
from typing import Any

from ..config import get_settings

QUEUES = ("default", "heavy")  # heavy = transcribe_video, build_brain


def mode() -> str:
    st = get_settings()
    return "redis" if (st.redis_url and st.use_db) else "inline"


@lru_cache
def _queue(name: str):
    from redis import Redis
    from rq import Queue
    return Queue(name, connection=Redis.from_url(get_settings().redis_url), default_timeout=3600)


def enqueue(fn: Callable[..., Any], job_id: str, *args: Any, queue: str = "default", **kwargs: Any) -> str | None:
    if mode() == "redis":
        rq_job = _queue(queue).enqueue(fn, job_id, *args, job_id=job_id, **kwargs)
        return rq_job.id
    t = threading.Thread(target=fn, args=(job_id, *args), kwargs=kwargs, daemon=True, name=f"job-{job_id[:8]}")
    t.start()
    return None
