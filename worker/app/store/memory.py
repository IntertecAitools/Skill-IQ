"""In-memory store seeded from mock.ts. Thread-safe enough for one dev process."""
from __future__ import annotations

import threading
import uuid
from datetime import datetime, timezone
from typing import Any

from .. import schemas as s
from . import seed
from .base import Store, fmt_km, haversine_km


def _now() -> datetime:
    return datetime.now(timezone.utc)


class MemoryStore(Store):
    kind = "memory"

    def __init__(self) -> None:
        self._lock = threading.RLock()
        self._jobs: dict[str, dict] = {}
        for j in seed.RUNNING:
            jid = str(uuid.uuid4())
            self._jobs[jid] = dict(id=jid, error=None, updated_at=_now(), **j)
        self._sources = [dict(d) for d in seed.SOURCES]
        self._leads = {d["id"]: d for d in seed.leads()}
        c = seed.MAP_CENTER
        for d in self._leads.values():
            d["dist"] = fmt_km(haversine_km(c[0], c[1], d["lat"], d["lng"]))
        self._brain = seed.brain()
        self._pitches: dict[str, dict] = {}
        self._connections = {d["brand"]: dict(d) for d in seed.CONNECTIONS}
        self._keys: dict[str, dict] = {}
        self._sessions = [dict(d) for d in seed.SESSIONS]
        self._chat: list[dict] = []
        self._suppressed: set[str] = set()
        self._audit: list[dict] = []

    # creator
    def creator(self) -> s.Creator:
        return s.Creator(**seed.CREATOR)

    def creator_country(self) -> str:
        return seed.CREATOR_COUNTRY

    # jobs
    def create_job(self, kind, label, meta="", brand=None, payload=None) -> s.Job:
        with self._lock:
            jid = str(uuid.uuid4())
            self._jobs[jid] = dict(id=jid, kind=kind, label=label, meta=meta, brand=brand, pct=0, state="queued",
                                   error=None, updated_at=_now())
            return s.Job(**self._jobs[jid])

    def update_job(self, job_id, **fields) -> s.Job | None:
        with self._lock:
            j = self._jobs.get(job_id)
            if not j:
                return None
            j.update({k: v for k, v in fields.items() if k in s.Job.model_fields})
            j["updated_at"] = _now()
            return s.Job(**j)

    def get_job(self, job_id) -> s.Job | None:
        j = self._jobs.get(job_id)
        return s.Job(**j) if j else None

    def list_jobs(self, active_only=True) -> list[s.Job]:
        rows = sorted(self._jobs.values(), key=lambda j: j["updated_at"], reverse=True)
        if active_only:
            rows = [j for j in rows if j["state"] in ("queued", "running", "needs_signin")]
        return [s.Job(**j) for j in rows]

    # sources
    def list_sources(self) -> list[s.Source]:
        return [s.Source(**d) for d in self._sources]

    def add_source(self, brand, kind, label, method, meta, status, storage_path=None) -> s.Source:
        with self._lock:
            d = dict(id=f"src_{uuid.uuid4().hex[:8]}", brand=brand, kind=kind, label=label, method=method, meta=meta,
                     status=status, pct=None)
            self._sources.insert(0, d)
            return s.Source(**d)

    def update_source(self, source_id, **fields) -> s.Source | None:
        with self._lock:
            for d in self._sources:
                if d["id"] == source_id:
                    d.update({k: v for k, v in fields.items() if k in s.Source.model_fields})
                    return s.Source(**d)
        return None

    # brain
    def brain(self) -> s.BrainGraph | None:
        return s.BrainGraph(**self._brain) if self._brain else None

    def save_brain(self, graph, graph_path) -> None:
        self._brain = graph.model_dump()

    # leads
    def _lead(self, d: dict, dist_from: tuple[float, float] | None = None) -> s.Lead:
        d = dict(d)
        if dist_from:
            d["dist"] = fmt_km(haversine_km(dist_from[0], dist_from[1], d["lat"], d["lng"]))
        return s.Lead(**d)

    def search_leads(self, q) -> list[s.Lead]:
        cats = {c.lower() for c in q.categories}
        out = []
        for d in self._leads.values():
            km = haversine_km(q.lat, q.lng, d["lat"], d["lng"])
            if km > q.radius_km or d["score"] < q.min_score:
                continue
            if cats and d["cat"].lower() not in cats:
                continue
            out.append(self._lead(d, (q.lat, q.lng)))
        return sorted(out, key=lambda l: -l.score)

    def list_leads(self, status=None) -> list[s.Lead]:
        rows = [self._lead(d) for d in self._leads.values() if status is None or d["status"] == status]
        return sorted(rows, key=lambda l: -l.score)

    def get_lead(self, lead_id) -> s.Lead | None:
        d = self._leads.get(lead_id)
        return self._lead(d) if d else None

    def set_lead_status(self, lead_id, status) -> s.Lead | None:
        with self._lock:
            d = self._leads.get(lead_id)
            if not d:
                return None
            d["status"] = status
            return self._lead(d)

    def upsert_place_lead(self, place, lead) -> int:
        with self._lock:
            for d in self._leads.values():
                if d["name"] == place["name"]:
                    d.update(score=lead["score"], reasons=lead["reasons"])
                    return d["id"]
            new_id = max(self._leads, default=0) + 1
            self._leads[new_id] = dict(
                id=new_id, name=place["name"], cat=place["category"], dist="", rating=place.get("rating") or 0,
                reviews=place.get("reviews") or 0, score=lead["score"], conf="Likely", contact=place.get("website") or "—",
                ig=place.get("instagram") or "", offer="Unknown", status="new", reasons=lead["reasons"],
                reel=lead.get("reel", ""), hook=lead.get("hook", ""), lat=place["lat"], lng=place["lng"],
                hours=place.get("hours") or "", matches=lead.get("matches", []), recent=[],
            )
            return new_id

    # pitches + outreach
    def save_pitch(self, lead_id, subject, body, model) -> str:
        pid = str(uuid.uuid4())
        self._pitches[pid] = dict(lead_id=lead_id, subject=subject, body=body, model=model)
        d = self._leads.get(lead_id)
        if d and d["status"] in ("new", "planned"):
            d["status"] = "drafted"
        return pid

    def outreach(self) -> s.OutreachBoard:
        return s.OutreachBoard(kpis=[s.Kpi(**k) for k in seed.OUTREACH_KPIS], threads=[s.Thread(**t) for t in seed.THREADS])

    def is_suppressed(self, value) -> bool:
        v = value.lower()
        return v in self._suppressed or v.split("@")[-1] in self._suppressed

    # settings
    def list_connections(self) -> list[s.Connection]:
        return [s.Connection(**d) for d in self._connections.values()]

    def upsert_connection(self, brand, **fields) -> s.Connection:
        with self._lock:
            d = self._connections.setdefault(brand, dict(brand=brand, via=fields.get("via", "Agent Reach"), state="disconnected"))
            d.update({k: v for k, v in fields.items() if k in s.Connection.model_fields})
            return s.Connection(**d)

    def set_api_key(self, provider, key_enc, last4) -> s.ApiKeyOut:
        self._keys[provider] = dict(provider=provider, key_enc=key_enc, last4=last4, updated_at=_now())
        return s.ApiKeyOut(provider=provider, last4=last4, updated_at=self._keys[provider]["updated_at"])

    def list_api_keys(self) -> list[s.ApiKeyOut]:
        return [s.ApiKeyOut(provider=k["provider"], last4=k["last4"], updated_at=k["updated_at"]) for k in self._keys.values()]

    def get_api_key_enc(self, provider) -> bytes | None:
        k = self._keys.get(provider)
        return k["key_enc"] if k else None

    def delete_api_key(self, provider) -> bool:
        return self._keys.pop(provider, None) is not None

    # chat
    def list_sessions(self) -> list[s.Session]:
        return [s.Session(**d) for d in self._sessions]

    def ensure_session(self, session_id, title, model) -> str:
        if session_id and any(d["id"] == session_id for d in self._sessions):
            return session_id
        sid = session_id or f"s_{uuid.uuid4().hex[:8]}"
        self._sessions.insert(0, dict(id=sid, t=title[:60], when="Today", brand="ai"))
        return sid

    def add_chat_message(self, session_id, role, content, model, attachments) -> None:
        self._chat.append(dict(session_id=session_id, role=role, content=content, model=model, attachments=attachments, at=_now()))

    def audit(self, action, target=None, detail=None, actor="user") -> None:
        self._audit.append(dict(action=action, target=target, detail=detail or {}, actor=actor, at=_now()))
