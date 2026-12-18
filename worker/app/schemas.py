"""Pydantic models that mirror src/lib/mock.ts.

Fields are snake_case in Python and camelCase on the wire (`searches_used` ->
`searchesUsed`), so the JSON matches the TypeScript types one to one.
"""
from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

LeadStatus = Literal["new", "planned", "drafted", "sent", "opened", "replied", "won", "lost", "bounced"]
SourceStatus = Literal["done", "running", "queued", "action"]
Confidence = Literal["Verified", "Likely", "DM only"]
JobState = Literal["queued", "running", "done", "failed", "needs_signin"]
ConnectionState = Literal["connected", "needs_signin", "disconnected", "error"]
BrandKey = str  # mirrors BrandKey in src/lib/brands.tsx; kept open so new brands don't need a backend release


class Model(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, from_attributes=True)


# ───────────── creator / dashboard ─────────────
class Creator(Model):
    name: str
    first: str
    initials: str
    handle: str
    city: str
    studio: str
    plan: str
    searches_used: int
    searches_cap: int


class Job(Model):
    """One row of the "In progress" strip. `label`, `meta`, `pct`, `brand` match mock.ts `running`."""
    id: str
    kind: str
    label: str
    meta: str = ""
    pct: int = 0
    brand: BrandKey | None = None
    state: JobState = "queued"
    error: str | None = None
    updated_at: datetime | None = None


# ───────────── sources ─────────────
class Source(Model):
    id: str
    brand: BrandKey
    kind: Literal["profile", "file"]
    label: str
    method: str
    meta: str
    status: SourceStatus
    pct: int | None = None


class SourceLinkIn(Model):
    url: str = Field(min_length=4, max_length=2048)


class SourceCreated(Model):
    source: Source
    job: Job


# ───────────── brain ─────────────
class BrainNode(Model):
    id: str
    label: str
    g: int = Field(description="community index, drives node colour")
    god: bool = False
    degree: int = 0


class BrainLink(Model):
    source: str
    target: str
    relation: str | None = None


class BrainGroup(Model):
    name: str
    share: int


class BrainStats(Model):
    nodes: int
    edges: int
    communities: int
    built: str
    files: int


class BrainGraph(Model):
    stats: BrainStats
    groups: list[BrainGroup]
    nodes: list[BrainNode]
    links: list[BrainLink]


# ───────────── leads ─────────────
class Lead(Model):
    """Matches `Lead` in mock.ts. There is deliberately no address field."""
    id: int
    name: str
    cat: str
    dist: str
    rating: float
    reviews: int
    score: int
    conf: Confidence
    contact: str
    ig: str
    offer: str
    status: LeadStatus
    reasons: list[str]
    reel: str
    hook: str
    lat: float
    lng: float
    hours: str
    matches: list[str]
    recent: list[str]


class LeadSearchIn(Model):
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)
    radius_km: float = Field(3.0, gt=0, le=50)
    categories: list[str] = Field(default_factory=list, description="Café, Brunch, Bakery, Fitness, …; empty = all")
    min_score: int = Field(0, ge=0, le=100)


class LeadSearchOut(Model):
    job: Job
    leads: list[Lead]


class LeadStatusIn(Model):
    status: LeadStatus


# ───────────── pitches ─────────────
class PitchIn(Model):
    lead_id: int
    model: str | None = None
    tone: Literal["warm", "direct", "playful"] = "warm"


class Pitch(Model):
    id: str
    lead_id: int
    subject: str
    body: str
    model: str
    stub: bool = Field(description="true when produced by the offline template, not Claude")


# ───────────── outreach ─────────────
class Thread(Model):
    lead: str
    subject: str
    via: Literal["Gmail", "Outlook"] = "Gmail"
    status: LeadStatus
    sent: str
    last: str
    next: str


class Kpi(Model):
    label: str
    value: str
    note: str
    brand: BrandKey


class OutreachBoard(Model):
    kpis: list[Kpi]
    threads: list[Thread]


# ───────────── chat ─────────────
class ModelOption(Model):
    id: str
    name: str
    note: str
    default: bool = False


class VoiceOption(Model):
    id: str
    name: str
    note: str


class ChatOptions(Model):
    models: list[ModelOption]
    voices: list[VoiceOption]


class ChatIn(Model):
    session_id: str | None = None
    message: str = Field(min_length=1, max_length=20000)
    model: str | None = None
    attachments: list[str] = Field(default_factory=list, description="source ids from context, or upload ids")


class ChatOut(Model):
    session_id: str
    reply: str
    model: str
    stub: bool


class Session(Model):
    id: str
    t: str
    when: str
    brand: BrandKey


# ───────────── settings ─────────────
class Connection(Model):
    brand: BrandKey
    account: str | None = None
    via: str
    state: ConnectionState
    stat: str | None = None
    hint: str | None = None


class ConnectionIn(Model):
    brand: BrandKey
    account: str | None = None


class ApiKeyIn(Model):
    provider: str = Field(pattern=r"^[a-z0-9_]{2,40}$")
    key: str = Field(min_length=8, max_length=512)


class ApiKeyOut(Model):
    """Never includes the key. Only that one is stored and its last four characters."""
    provider: str
    last4: str
    updated_at: datetime


class Health(Model):
    ok: bool
    version: str
    storage: Literal["memory", "postgres"]
    queue: Literal["inline", "redis"]
    agent_reach: bool
