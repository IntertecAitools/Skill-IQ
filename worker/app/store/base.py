"""The storage contract both stores implement."""
from __future__ import annotations

import math
from abc import ABC, abstractmethod
from typing import Any

from .. import schemas as s


def haversine_km(a_lat: float, a_lng: float, b_lat: float, b_lng: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(a_lat), math.radians(b_lat)
    dp, dl = p2 - p1, math.radians(b_lng - a_lng)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))


def fmt_km(km: float) -> str:
    return f"{km:.1f} km"


class Store(ABC):
    kind: str

    # creator
    @abstractmethod
    def creator(self) -> s.Creator: ...
    @abstractmethod
    def creator_country(self) -> str: ...

    # jobs
    @abstractmethod
    def create_job(self, kind: str, label: str, meta: str = "", brand: str | None = None, payload: dict | None = None) -> s.Job: ...
    @abstractmethod
    def update_job(self, job_id: str, **fields: Any) -> s.Job | None: ...
    @abstractmethod
    def get_job(self, job_id: str) -> s.Job | None: ...
    @abstractmethod
    def list_jobs(self, active_only: bool = True) -> list[s.Job]: ...

    # sources
    @abstractmethod
    def list_sources(self) -> list[s.Source]: ...
    @abstractmethod
    def add_source(self, brand: str, kind: str, label: str, method: str, meta: str, status: str, storage_path: str | None = None) -> s.Source: ...
    @abstractmethod
    def update_source(self, source_id: str, **fields: Any) -> s.Source | None: ...

    # brain
    @abstractmethod
    def brain(self) -> s.BrainGraph | None: ...
    @abstractmethod
    def save_brain(self, graph: s.BrainGraph, graph_path: str) -> None: ...

    # leads
    @abstractmethod
    def search_leads(self, q: s.LeadSearchIn) -> list[s.Lead]: ...
    @abstractmethod
    def list_leads(self, status: str | None = None) -> list[s.Lead]: ...
    @abstractmethod
    def get_lead(self, lead_id: int) -> s.Lead | None: ...
    @abstractmethod
    def set_lead_status(self, lead_id: int, status: str) -> s.Lead | None: ...
    @abstractmethod
    def upsert_place_lead(self, place: dict, lead: dict) -> int: ...

    # pitches + outreach
    @abstractmethod
    def save_pitch(self, lead_id: int, subject: str, body: str, model: str) -> str: ...
    @abstractmethod
    def outreach(self) -> s.OutreachBoard: ...
    @abstractmethod
    def is_suppressed(self, value: str) -> bool: ...

    # settings
    @abstractmethod
    def list_connections(self) -> list[s.Connection]: ...
    @abstractmethod
    def upsert_connection(self, brand: str, **fields: Any) -> s.Connection: ...
    @abstractmethod
    def set_api_key(self, provider: str, key_enc: bytes, last4: str) -> s.ApiKeyOut: ...
    @abstractmethod
    def list_api_keys(self) -> list[s.ApiKeyOut]: ...
    @abstractmethod
    def get_api_key_enc(self, provider: str) -> bytes | None: ...
    @abstractmethod
    def delete_api_key(self, provider: str) -> bool: ...

    # chat
    @abstractmethod
    def list_sessions(self) -> list[s.Session]: ...
    @abstractmethod
    def ensure_session(self, session_id: str | None, title: str, model: str) -> str: ...
    @abstractmethod
    def add_chat_message(self, session_id: str, role: str, content: str, model: str | None, attachments: list[str]) -> None: ...

    # audit
    @abstractmethod
    def audit(self, action: str, target: str | None = None, detail: dict | None = None, actor: str = "user") -> None: ...
