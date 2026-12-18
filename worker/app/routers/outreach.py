"""/outreach: threads + KPIs for the list and Kanban views (planned/sent/opened/replied…)."""
from __future__ import annotations

from fastapi import APIRouter

from .. import schemas as s
from ..store import get_store

router = APIRouter(prefix="/outreach", tags=["outreach"])


@router.get("", response_model=s.OutreachBoard)
def board() -> s.OutreachBoard:
    return get_store().outreach()


@router.get("/threads", response_model=list[s.Thread])
def threads(status: s.LeadStatus | None = None) -> list[s.Thread]:
    ts = get_store().outreach().threads
    return [t for t in ts if status is None or t.status == status]
