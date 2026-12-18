"""Postgres store: SQLAlchemy 2 Core (text SQL) on psycopg 3, PostGIS for radius search.

Single-tenant until auth lands: every query is scoped to settings.demo_creator_id,
which `_bootstrap()` creates on first use.
"""
from __future__ import annotations

import json
from datetime import datetime
from typing import Any

from sqlalchemy import text

from .. import schemas as s
from ..config import get_settings
from ..db import session
from . import seed
from .base import Store, fmt_km

_LEAD_SELECT = """
SELECT l.id, p.name, p.category AS cat, p.rating, COALESCE(p.reviews,0) AS reviews, l.fit_score AS score,
       COALESCE(c.confidence::text, 'DM only') AS conf,
       COALESCE(c.value, 'Instagram DM') AS contact, COALESCE(p.instagram,'') AS ig,
       COALESCE(l.offer,'Unknown') AS offer, l.status::text AS status, l.score_reasons AS reasons,
       COALESCE(ci.title,'') AS reel, COALESCE(l.hook,'') AS hook,
       ST_Y(p.location::geometry) AS lat, ST_X(p.location::geometry) AS lng,
       COALESCE(p.hours,'') AS hours, l.matches AS matches,
       ST_Distance(p.location, ST_SetSRID(ST_MakePoint(:clng, :clat), 4326)::geography) / 1000.0 AS km
FROM leads l
JOIN places p ON p.id = l.place_id
LEFT JOIN contacts c ON c.id = l.contact_id
LEFT JOIN content_items ci ON ci.id = l.best_reel_id
WHERE l.creator_id = :cid
"""


def _ago(ts: datetime | None) -> str:
    return f"{ts:%b} {ts.day}" if ts and hasattr(ts, "strftime") else "—"


class SqlStore(Store):
    kind = "postgres"

    def __init__(self) -> None:
        self.cid = get_settings().demo_creator_id
        self._ready = False

    def _bootstrap(self) -> None:
        if self._ready:
            return
        with session() as db:
            db.execute(text("""
              INSERT INTO users (id, email, name, plan) VALUES (:id, 'demo@skilliq.local', :name, :plan)
              ON CONFLICT (id) DO NOTHING"""), dict(id=self.cid, name=seed.CREATOR["name"], plan=seed.CREATOR["plan"]))
            db.execute(text("""
              INSERT INTO creators (id, user_id, name, handle, city, country, studio, home_location, searches_used, searches_cap)
              VALUES (:id, :id, :name, :handle, :city, :country, :studio,
                      ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, :used, :cap)
              ON CONFLICT (id) DO NOTHING"""),
                dict(id=self.cid, name=seed.CREATOR["name"], handle=seed.CREATOR["handle"], city=seed.CREATOR["city"],
                     country=seed.CREATOR_COUNTRY, studio=seed.CREATOR["studio"], lat=seed.MAP_CENTER[0], lng=seed.MAP_CENTER[1],
                     used=seed.CREATOR["searches_used"], cap=seed.CREATOR["searches_cap"]))
        self._ready = True

    def _q(self, sql: str, **params: Any):
        self._bootstrap()
        with session() as db:
            return db.execute(text(sql), dict(cid=self.cid, **params)).mappings().all()

    def _x(self, sql: str, **params: Any):
        self._bootstrap()
        with session() as db:
            r = db.execute(text(sql), dict(cid=self.cid, **params))
            return r.mappings().all() if r.returns_rows else []

    # creator
    def creator(self) -> s.Creator:
        r = self._q("SELECT c.name, c.handle, c.city, c.studio, c.searches_used, c.searches_cap, u.plan "
                    "FROM creators c JOIN users u ON u.id = c.user_id WHERE c.id = :cid")[0]
        parts = r["name"].split()
        return s.Creator(name=r["name"], first=parts[0], initials="".join(p[0] for p in parts[:2]).upper(),
                         handle=r["handle"] or "", city=r["city"] or "", studio=r["studio"] or "", plan=r["plan"],
                         searches_used=r["searches_used"], searches_cap=r["searches_cap"])

    def creator_country(self) -> str:
        return self._q("SELECT country FROM creators WHERE id = :cid")[0]["country"]

    # jobs
    def _job(self, r) -> s.Job:
        return s.Job(id=str(r["id"]), kind=r["kind"], label=r["label"], meta=r["meta"], pct=r["pct"], brand=r["brand"],
                     state=r["state"], error=r["error"], updated_at=r["updated_at"])

    _JOB_COLS = "id, kind, label, meta, pct, brand, state::text AS state, error, updated_at"

    def create_job(self, kind, label, meta="", brand=None, payload=None) -> s.Job:
        r = self._x(f"INSERT INTO jobs (creator_id, kind, label, meta, brand, payload) VALUES (:cid,:kind,:label,:meta,:brand,CAST(:payload AS jsonb)) RETURNING {self._JOB_COLS}",
                    kind=kind, label=label, meta=meta, brand=brand, payload=json.dumps(payload or {}))
        return self._job(r[0])

    def update_job(self, job_id, **fields) -> s.Job | None:
        allowed = {k: v for k, v in fields.items() if k in ("label", "meta", "pct", "state", "error", "rq_id")}
        if not allowed:
            return self.get_job(job_id)
        sets = ", ".join(f"{k} = :{k}" if k != "state" else "state = CAST(:state AS job_state)" for k in allowed)
        r = self._x(f"UPDATE jobs SET {sets}, updated_at = now() WHERE id = :jid RETURNING {self._JOB_COLS}", jid=job_id, **allowed)
        return self._job(r[0]) if r else None

    def get_job(self, job_id) -> s.Job | None:
        r = self._q(f"SELECT {self._JOB_COLS} FROM jobs WHERE id = :jid AND creator_id = :cid", jid=job_id)
        return self._job(r[0]) if r else None

    def list_jobs(self, active_only=True) -> list[s.Job]:
        where = "AND state IN ('queued','running','needs_signin')" if active_only else ""
        return [self._job(r) for r in self._q(f"SELECT {self._JOB_COLS} FROM jobs WHERE creator_id = :cid {where} ORDER BY updated_at DESC LIMIT 50")]

    # sources
    _SRC = "id::text AS id, brand, kind::text AS kind, label, method, meta, status::text AS status, pct"

    def list_sources(self) -> list[s.Source]:
        return [s.Source(**r) for r in self._q(f"SELECT {self._SRC} FROM sources WHERE creator_id = :cid ORDER BY created_at DESC")]

    def add_source(self, brand, kind, label, method, meta, status, storage_path=None) -> s.Source:
        r = self._x(f"""INSERT INTO sources (creator_id, brand, kind, label, method, meta, status, storage_path)
                        VALUES (:cid,:brand,CAST(:kind AS source_kind),:label,:method,:meta,CAST(:status AS source_status),:sp)
                        RETURNING {self._SRC}""", brand=brand, kind=kind, label=label, method=method, meta=meta, status=status, sp=storage_path)
        return s.Source(**r[0])

    def update_source(self, source_id, **fields) -> s.Source | None:
        allowed = {k: v for k, v in fields.items() if k in ("meta", "status", "pct", "error_code")}
        if not allowed:
            return None
        sets = ", ".join("status = CAST(:status AS source_status)" if k == "status" else f"{k} = :{k}" for k in allowed)
        r = self._x(f"UPDATE sources SET {sets}, updated_at = now() WHERE id = :sid AND creator_id = :cid RETURNING {self._SRC}",
                    sid=source_id, **allowed)
        return s.Source(**r[0]) if r else None

    # brain
    def brain(self) -> s.BrainGraph | None:
        b = self._q("SELECT nodes, edges, communities, files, built_at FROM brain_builds WHERE creator_id = :cid ORDER BY built_at DESC LIMIT 1")
        if not b:
            return None
        nodes = self._q("SELECT id, label, COALESCE(community,0) AS g, is_god AS god, degree, community_name FROM brain_nodes WHERE creator_id = :cid")
        links = self._q("SELECT source, target, relation FROM brain_edges WHERE creator_id = :cid")
        counts: dict[int, tuple[str, int]] = {}
        for n in nodes:
            name, c = counts.get(n["g"], (n["community_name"] or f"Theme {n['g'] + 1}", 0))
            counts[n["g"]] = (name, c + 1)
        total = max(1, len(nodes))
        groups = [s.BrainGroup(name=nm, share=round(100 * c / total)) for _, (nm, c) in sorted(counts.items())]
        return s.BrainGraph(
            stats=s.BrainStats(nodes=b[0]["nodes"], edges=b[0]["edges"], communities=b[0]["communities"],
                               built=b[0]["built_at"].isoformat(), files=b[0]["files"]),
            groups=groups,
            nodes=[s.BrainNode(id=n["id"], label=n["label"], g=n["g"], god=n["god"], degree=n["degree"]) for n in nodes],
            links=[s.BrainLink(**l) for l in links],
        )

    def save_brain(self, graph, graph_path) -> None:
        self._bootstrap()
        names = {i: g.name for i, g in enumerate(graph.groups)}
        with session() as db:
            db.execute(text("DELETE FROM brain_nodes WHERE creator_id = :cid"), dict(cid=self.cid))
            if graph.nodes:
                db.execute(text("""INSERT INTO brain_nodes (creator_id, id, label, community, community_name, is_god, degree)
                                   VALUES (:cid,:id,:label,:g,:cn,:god,:degree)"""),
                           [dict(cid=self.cid, id=n.id, label=n.label, g=n.g, cn=names.get(n.g), god=n.god, degree=n.degree) for n in graph.nodes])
            if graph.links:
                db.execute(text("""INSERT INTO brain_edges (creator_id, source, target, relation) VALUES (:cid,:s,:t,:r)
                                   ON CONFLICT DO NOTHING"""),
                           [dict(cid=self.cid, s=l.source, t=l.target, r=l.relation) for l in graph.links])
            db.execute(text("""INSERT INTO brain_builds (creator_id, nodes, edges, communities, files, graph_path)
                               VALUES (:cid,:n,:e,:c,:f,:p)"""),
                       dict(cid=self.cid, n=graph.stats.nodes, e=graph.stats.edges, c=graph.stats.communities, f=graph.stats.files, p=graph_path))

    # leads
    def _lead(self, r) -> s.Lead:
        d = dict(r)
        km = d.pop("km")
        d["dist"] = fmt_km(km) if km is not None else ""
        d["rating"] = float(d["rating"] or 0)
        d["recent"] = []
        return s.Lead(**d)

    def _centre(self) -> tuple[float, float]:
        r = self._q("SELECT ST_Y(home_location::geometry) AS lat, ST_X(home_location::geometry) AS lng FROM creators WHERE id = :cid")
        return (r[0]["lat"], r[0]["lng"]) if r and r[0]["lat"] is not None else seed.MAP_CENTER

    def search_leads(self, q) -> list[s.Lead]:
        sql = _LEAD_SELECT + """
          AND ST_DWithin(p.location, ST_SetSRID(ST_MakePoint(:clng, :clat), 4326)::geography, :radius_m)
          AND l.fit_score >= :min_score
          AND (cardinality(CAST(:cats AS text[])) = 0 OR lower(p.category) = ANY(CAST(:cats AS text[])))
          ORDER BY l.fit_score DESC LIMIT 200"""
        rows = self._q(sql, clat=q.lat, clng=q.lng, radius_m=q.radius_km * 1000, min_score=q.min_score,
                       cats=[c.lower() for c in q.categories])
        return [self._lead(r) for r in rows]

    def list_leads(self, status=None) -> list[s.Lead]:
        lat, lng = self._centre()
        sql = _LEAD_SELECT + (" AND l.status = CAST(:status AS lead_status)" if status else "") + " ORDER BY l.fit_score DESC LIMIT 500"
        return [self._lead(r) for r in self._q(sql, clat=lat, clng=lng, status=status)]

    def get_lead(self, lead_id) -> s.Lead | None:
        lat, lng = self._centre()
        r = self._q(_LEAD_SELECT + " AND l.id = :lid", clat=lat, clng=lng, lid=lead_id)
        return self._lead(r[0]) if r else None

    def set_lead_status(self, lead_id, status) -> s.Lead | None:
        self._x("UPDATE leads SET status = CAST(:st AS lead_status), updated_at = now() WHERE id = :lid AND creator_id = :cid", st=status, lid=lead_id)
        return self.get_lead(lead_id)

    def upsert_place_lead(self, place, lead) -> int:
        pr = self._x("""
          INSERT INTO places (google_place_id, name, category, location, rating, reviews, website, hours, country)
          VALUES (:gid, :name, :cat, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, :rating, :reviews, :website, :hours, :country)
          ON CONFLICT (google_place_id) DO UPDATE SET rating = EXCLUDED.rating, reviews = EXCLUDED.reviews, fetched_at = now()
          RETURNING id""", gid=place.get("google_place_id"), name=place["name"], cat=place["category"], lat=place["lat"], lng=place["lng"],
                    rating=place.get("rating"), reviews=place.get("reviews"), website=place.get("website"), hours=place.get("hours"),
                    country=place.get("country"))
        lr = self._x("""
          INSERT INTO leads (creator_id, place_id, fit_score, score_reasons, matches, hook, search_id)
          VALUES (:cid, :pid, :score, CAST(:reasons AS jsonb), CAST(:matches AS jsonb), :hook, CAST(:search AS uuid))
          ON CONFLICT (creator_id, place_id) DO UPDATE SET fit_score = EXCLUDED.fit_score, score_reasons = EXCLUDED.score_reasons, updated_at = now()
          RETURNING id""", pid=pr[0]["id"], score=lead["score"], reasons=json.dumps(lead["reasons"]),
                    matches=json.dumps(lead.get("matches", [])), hook=lead.get("hook"), search=lead.get("search_id"))
        return lr[0]["id"]

    # pitches + outreach
    def save_pitch(self, lead_id, subject, body, model) -> str:
        r = self._x("INSERT INTO pitches (lead_id, subject, body, model) VALUES (:lid,:sub,:body,:model) RETURNING id::text AS id",
                    lid=lead_id, sub=subject, body=body, model=model)
        self._x("UPDATE leads SET status = 'drafted' WHERE id = :lid AND creator_id = :cid AND status IN ('new','planned')", lid=lead_id)
        return r[0]["id"]

    def outreach(self) -> s.OutreachBoard:
        rows = self._q("""SELECT p.name AS lead, t.subject, t.via, t.status::text AS status, t.sent_at, t.last_event, t.next_step
                          FROM threads t JOIN leads l ON l.id = t.lead_id JOIN places p ON p.id = l.place_id
                          WHERE l.creator_id = :cid ORDER BY t.sent_at DESC NULLS LAST""")
        threads = [s.Thread(lead=r["lead"], subject=r["subject"], via=r["via"], status=r["status"], sent=_ago(r["sent_at"]),
                            last=r["last_event"] or "Sent", next=r["next_step"] or "—") for r in rows]
        n = len(threads)
        opened = sum(t.status in ("opened", "replied", "won") for t in threads)
        replied = sum(t.status in ("replied", "won") for t in threads)
        won = sum(t.status == "won" for t in threads)
        pct = lambda a: f"{round(100 * a / n)}%" if n else "0%"  # noqa: E731
        kpis = [s.Kpi(label="Sent", value=str(n), note="all time", brand="gmail"),
                s.Kpi(label="Opened", value=pct(opened), note=f"{opened} of {n}", brand="instagram"),
                s.Kpi(label="Replied", value=str(replied), note=f"{pct(replied)} reply rate", brand="facebook"),
                s.Kpi(label="Won", value=str(won), note="deals", brand="places")]
        return s.OutreachBoard(kpis=kpis, threads=threads)

    def is_suppressed(self, value) -> bool:
        v = value.lower()
        return bool(self._q("SELECT 1 FROM suppression_list WHERE creator_id = :cid AND value IN (:v, :d)", v=v, d=v.split("@")[-1]))

    # settings
    _CONN = "brand, account, via, state::text AS state, stat"

    def list_connections(self) -> list[s.Connection]:
        rows = self._q(f"SELECT {self._CONN} FROM connections WHERE creator_id = :cid ORDER BY brand")
        return [s.Connection(**r) for r in rows] or [s.Connection(**d) for d in seed.CONNECTIONS]

    def upsert_connection(self, brand, **fields) -> s.Connection:
        r = self._x(f"""INSERT INTO connections (creator_id, brand, account, via, state, stat)
                        VALUES (:cid,:brand,:account,:via,CAST(:state AS connection_state),:stat)
                        ON CONFLICT (creator_id, brand) DO UPDATE SET account = EXCLUDED.account, via = EXCLUDED.via,
                          state = EXCLUDED.state, stat = COALESCE(EXCLUDED.stat, connections.stat), updated_at = now()
                        RETURNING {self._CONN}""", brand=brand, account=fields.get("account"), via=fields.get("via", "Agent Reach"),
                    state=fields.get("state", "disconnected"), stat=fields.get("stat"))
        return s.Connection(**r[0], hint=fields.get("hint"))

    def set_api_key(self, provider, key_enc, last4) -> s.ApiKeyOut:
        r = self._x("""INSERT INTO api_keys (creator_id, provider, key_enc, last4) VALUES (:cid,:p,:k,:l4)
                       ON CONFLICT (creator_id, provider) DO UPDATE SET key_enc = EXCLUDED.key_enc, last4 = EXCLUDED.last4, updated_at = now()
                       RETURNING provider, last4, updated_at""", p=provider, k=key_enc, l4=last4)
        return s.ApiKeyOut(**r[0])

    def list_api_keys(self) -> list[s.ApiKeyOut]:
        return [s.ApiKeyOut(**r) for r in self._q("SELECT provider, last4, updated_at FROM api_keys WHERE creator_id = :cid ORDER BY provider")]

    def get_api_key_enc(self, provider) -> bytes | None:
        r = self._q("SELECT key_enc FROM api_keys WHERE creator_id = :cid AND provider = :p", p=provider)
        return bytes(r[0]["key_enc"]) if r else None

    def delete_api_key(self, provider) -> bool:
        return bool(self._x("DELETE FROM api_keys WHERE creator_id = :cid AND provider = :p RETURNING provider", p=provider))

    # chat
    def list_sessions(self) -> list[s.Session]:
        rows = self._q("SELECT id::text AS id, title AS t, updated_at, COALESCE(brand,'ai') AS brand FROM sessions WHERE creator_id = :cid ORDER BY updated_at DESC LIMIT 30")
        return [s.Session(id=r["id"], t=r["t"], when=_ago(r["updated_at"]), brand=r["brand"]) for r in rows]

    def ensure_session(self, session_id, title, model) -> str:
        if session_id:
            r = self._q("SELECT id::text AS id FROM sessions WHERE id::text = :sid AND creator_id = :cid", sid=session_id)
            if r:
                self._x("UPDATE sessions SET updated_at = now() WHERE id::text = :sid", sid=session_id)
                return session_id
        r = self._x("INSERT INTO sessions (creator_id, title, model) VALUES (:cid,:t,:m) RETURNING id::text AS id", t=title[:60], m=model)
        return r[0]["id"]

    def add_chat_message(self, session_id, role, content, model, attachments) -> None:
        self._x("""INSERT INTO chat_messages (session_id, role, content, model, attachments)
                   VALUES (CAST(:sid AS uuid), CAST(:role AS chat_role), :content, :model, CAST(:att AS jsonb))""",
                sid=session_id, role=role, content=content, model=model, att=json.dumps([{"source_id": a} for a in attachments]))

    def audit(self, action, target=None, detail=None, actor="user") -> None:
        self._x("INSERT INTO audit_log (creator_id, actor, action, target, detail) VALUES (:cid,:a,:ac,:t,CAST(:d AS jsonb))",
                a=actor, ac=action, t=target, d=json.dumps(detail or {}))
