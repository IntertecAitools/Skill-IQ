"""RQ worker entrypoint: `python -m app.worker [queues…]` (default: heavy default)."""
from __future__ import annotations

import sys

from redis import Redis
from rq import Queue, Worker

from .config import get_settings


def main() -> None:
    st = get_settings()
    if not (st.redis_url and st.database_url):
        sys.exit("rq-worker needs REDIS_URL and DATABASE_URL (progress is written to Postgres)")
    conn = Redis.from_url(st.redis_url)
    names = sys.argv[1:] or ["heavy", "default"]
    Worker([Queue(n, connection=conn) for n in names], connection=conn).work(with_scheduler=False)


if __name__ == "__main__":
    main()
