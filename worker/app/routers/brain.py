"""/brain: the creator's knowledge graph (Graphify output, mirrored to Postgres)."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException

from .. import jobs, schemas as s
from ..jobs import tasks
from ..store import get_store

router = APIRouter(prefix="/brain", tags=["brain"])


@router.get("", response_model=s.BrainGraph)
def get_brain() -> s.BrainGraph:
    g = get_store().brain()
    if not g:
        raise HTTPException(404, "No brain yet. Add context and build it.")
    return g


@router.post("/rebuild", response_model=s.Job, status_code=202)
def rebuild() -> s.Job:
    job = get_store().create_job("build_brain", "Building your brain", "Graphify", "graphify")
    jobs.enqueue(tasks.build_brain, job.id, queue="heavy")
    return job
