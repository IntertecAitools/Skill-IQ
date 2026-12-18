"""Progress writer for the jobs table (what the "In progress" strip polls)."""
from __future__ import annotations

import time
import traceback
from collections.abc import Callable
from functools import wraps
from typing import Any

from ..store import get_store


class Reporter:
    def __init__(self, job_id: str, min_interval: float = 1.0):
        self.job_id = job_id
        self.min_interval = min_interval
        self._last = 0.0

    def start(self, meta: str = "") -> None:
        get_store().update_job(self.job_id, state="running", pct=0, meta=meta)

    def update(self, pct: float, meta: str | None = None, force: bool = False) -> None:
        now = time.monotonic()
        if not force and now - self._last < self.min_interval:
            return
        self._last = now
        fields: dict[str, Any] = {"pct": max(0, min(100, int(pct)))}
        if meta is not None:
            fields["meta"] = meta
        get_store().update_job(self.job_id, **fields)

    def done(self, meta: str | None = None) -> None:
        get_store().update_job(self.job_id, state="done", pct=100, **({"meta": meta} if meta else {}))

    def fail(self, error: str, state: str = "failed") -> None:
        get_store().update_job(self.job_id, state=state, error=error[:500])


def tracked(fn: Callable[..., Any]) -> Callable[..., Any]:
    """Wrap a task so it gets a Reporter and any crash lands in jobs.error."""
    @wraps(fn)
    def wrapper(job_id: str, *args: Any, **kwargs: Any) -> Any:
        rep = Reporter(job_id)
        rep.start()
        try:
            return fn(rep, *args, **kwargs)
        except Exception as e:  # noqa: BLE001 - surface every failure to the UI
            rep.fail(f"{type(e).__name__}: {e}")
            traceback.print_exc()
            return None
    return wrapper
