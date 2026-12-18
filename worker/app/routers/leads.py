"""/leads: radius + category search (PostGIS), list, detail, status changes.

Leads never carry a street address; only lat/lng (for the map pin) and distance.
"""
from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from .. import jobs, schemas as s
from ..jobs import tasks
from ..store import get_store

router = APIRouter(prefix="/leads", tags=["leads"])


@router.post("/search", response_model=s.LeadSearchOut)
def search(q: s.LeadSearchIn, refresh: bool = Query(True, description="also fetch fresh places from Google Places")) -> s.LeadSearchOut:
    """Returns what's already known in the radius now, and (when refresh) queues a Places
    search whose job id the UI polls; re-query when it finishes."""
    store = get_store()
    cats = ", ".join(c.lower() for c in q.categories) or "all places"
    job = store.create_job("lead_search", f"Lead search · {cats}, {q.radius_km:g} km", "Google Places", "places")
    if refresh:
        jobs.enqueue(tasks.lead_search, job.id, q.model_dump())
    else:
        job = store.update_job(job.id, state="done", pct=100, meta="Cached results") or job
    return s.LeadSearchOut(job=job, leads=store.search_leads(q))


@router.get("", response_model=list[s.Lead])
def list_leads(status: s.LeadStatus | None = None) -> list[s.Lead]:
    return get_store().list_leads(status)


@router.get("/{lead_id}", response_model=s.Lead)
def lead_detail(lead_id: int) -> s.Lead:
    lead = get_store().get_lead(lead_id)
    if not lead:
        raise HTTPException(404, "Lead not found")
    return lead


@router.patch("/{lead_id}", response_model=s.Lead)
def set_status(lead_id: int, body: s.LeadStatusIn) -> s.Lead:
    lead = get_store().set_lead_status(lead_id, body.status)
    if not lead:
        raise HTTPException(404, "Lead not found")
    return lead
