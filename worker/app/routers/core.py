"""/health, /me and /jobs (the "In progress" strip)."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException

from .. import jobs, schemas as s
from ..connectors import agent_reach
from ..store import get_store

VERSION = "0.1.0"
router = APIRouter(tags=["core"])


@router.get("/health", response_model=s.Health)
def health() -> s.Health:
    return s.Health(ok=True, version=VERSION, storage=get_store().kind, queue=jobs.mode(), agent_reach=agent_reach.available())


@router.get("/me", response_model=s.Creator)
def me() -> s.Creator:
    return get_store().creator()


@router.get("/jobs", response_model=list[s.Job])
def list_jobs(active: bool = True) -> list[s.Job]:
    return get_store().list_jobs(active_only=active)


@router.get("/jobs/{job_id}", response_model=s.Job)
def get_job(job_id: str) -> s.Job:
    j = get_store().get_job(job_id)
    if not j:
        raise HTTPException(404, "Job not found")
    return j
