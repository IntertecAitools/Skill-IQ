"""RQ job definitions. Each takes `job_id` first (via @tracked) and reports progress.

    ingest_source     read a pasted profile/link (Agent Reach or yt-dlp) or unpack an upload
    transcribe_video  captions via yt-dlp, faster-whisper when there are none
    build_brain       Graphify over the creator's content folder -> brain_nodes/edges
    lead_search       Google Places in a radius -> score -> leads
    verify_emails     Hunter + ZeroBounce for leads with a domain
    send_pitch        first touch from the creator's Gmail (gated, capped, approved)
"""
from __future__ import annotations

import tempfile
import zipfile
from pathlib import Path

from .. import legal
from .. import schemas as s
from ..config import get_settings
from ..connectors import agent_reach, email_finder, gmail, graphify_brain, places, transcribe, ytdlp
from ..scoring import score_place
from ..store import get_store
from ..store.base import haversine_km
from .progress import Reporter, tracked


def _content_dir() -> Path:
    d = get_settings().data_dir / "content"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _save_text(name: str, text: str) -> Path:
    safe = "".join(c if c.isalnum() or c in "-_." else "_" for c in name)[:120] or "item"
    p = _content_dir() / f"{safe}.md"
    p.write_text(text, encoding="utf-8")
    return p


# ───────────── ingest ─────────────
@tracked
def ingest_source(rep: Reporter, source_id: str, brand: str, label: str, storage_path: str | None = None) -> None:
    store = get_store()
    if storage_path:  # upload
        p = Path(storage_path)
        rep.update(10, "Unpacking", force=True)
        if p.suffix.lower() == ".zip":
            dest = _content_dir() / p.stem
            with zipfile.ZipFile(p) as z:
                members = [m for m in z.infolist() if not m.is_dir() and ".." not in Path(m.filename).parts]
                for i, m in enumerate(members):
                    z.extract(m, dest)
                    rep.update(10 + 80 * (i + 1) / max(1, len(members)), f"{i + 1} of {len(members)} files")
            meta = f"{len(members)} files"
        else:
            (_content_dir() / p.name).write_bytes(p.read_bytes())
            meta = "1 file"
        store.update_source(source_id, status="done", meta=meta, pct=None)
        rep.done(meta)
        return

    url = label if label.startswith("http") else f"https://{label}"
    if brand == "tiktok":
        rep.update(15, "yt-dlp · listing videos", force=True)
        vids = ytdlp.list_profile(url)
        _save_text(f"tiktok-{url.rsplit('/', 1)[-1]}", "\n".join(f"- {v.title} ({v.url})" for v in vids))
        store.update_source(source_id, status="done", meta=f"{len(vids)} videos · captions", pct=None)
        rep.done(f"{len(vids)} videos")
        return

    rep.update(15, f"Agent Reach · {brand}", force=True)
    res = agent_reach.read(url)
    if not res.ok:
        store.update_source(source_id, status=res.source_status, meta=res.user_hint or "", error_code=res.code)
        if res.needs_signin:
            store.upsert_connection(brand, state="needs_signin", via="Agent Reach · sign-in", hint=res.user_hint)
        rep.fail(res.user_hint or res.code or "read failed", state=res.job_state)
        return
    body = "\n\n".join(f"## {it.title or ''}\n{it.text or ''}" for it in res.items)
    _save_text(f"{brand}-{url.rsplit('/', 1)[-1]}", body)
    store.update_source(source_id, status="done", meta=f"{len(res.items)} items", pct=None)
    rep.done(f"{len(res.items)} items")


@tracked
def transcribe_video(rep: Reporter, url: str) -> None:
    rep.update(5, "yt-dlp · captions", force=True)
    text = None
    if "youtu" in url:
        r = agent_reach.youtube_subtitle(url)
        text = "\n".join(it.text or "" for it in r.items) if r.ok else None
    if not text:
        text = ytdlp.subtitles(url)
    if not text:
        rep.update(25, "No captions · transcribing audio", force=True)
        with tempfile.TemporaryDirectory() as d:
            audio = ytdlp.download_audio(url, Path(d))
            text = transcribe.transcribe_file(audio, on_progress=lambda f: rep.update(25 + 70 * f, "faster-whisper"))
    _save_text(f"video-{url.rsplit('/', 1)[-1].rsplit('=', 1)[-1]}", text)
    rep.done(f"{len(text.split())} words")


@tracked
def build_brain(rep: Reporter) -> None:
    st = get_settings()
    rep.update(5, "Graphify · reading files", force=True)
    graph, path = graphify_brain.build(_content_dir(), st.data_dir / "brain")
    rep.update(90, "Saving graph", force=True)
    get_store().save_brain(graph, str(path))
    rep.done(f"{graph.stats.nodes} nodes · {graph.stats.communities} themes")


# ───────────── leads ─────────────
def run_lead_search(job_id: str, q: s.LeadSearchIn) -> list[int]:
    """Shared by the job and by the inline path in POST /leads/search."""
    store = get_store()
    brain = store.brain()
    found = places.nearby(q.lat, q.lng, q.radius_km, q.categories)
    ids = []
    for i, p in enumerate(found):
        d = p.as_dict()
        km = haversine_km(q.lat, q.lng, p.lat, p.lng)
        sc = score_place(d, km, q.radius_km, brain)
        if sc["score"] < q.min_score:
            continue
        ids.append(store.upsert_place_lead(d, {**sc, "search_id": job_id}))
        store.update_job(job_id, pct=int(100 * (i + 1) / max(1, len(found))), meta=f"Google Places · {len(ids)} found")
    return ids


@tracked
def lead_search(rep: Reporter, query: dict) -> None:
    q = s.LeadSearchIn.model_validate(query)
    ids = run_lead_search(rep.job_id, q)
    rep.done(f"{'Sample data' if places.is_stub() else 'Google Places'} · {len(ids)} found")


@tracked
def verify_emails(rep: Reporter, lead_ids: list[int]) -> None:
    store = get_store()
    for i, lid in enumerate(lead_ids):
        lead = store.get_lead(lid)
        if lead and "@" in lead.contact:
            email_finder.zerobounce_verify(lead.contact)
        rep.update(100 * (i + 1) / max(1, len(lead_ids)), f"{i + 1} of {len(lead_ids)} verified")
    rep.done(f"{len(lead_ids)} checked")


@tracked
def send_pitch(rep: Reporter, lead_id: int, subject: str, body: str, approved: bool, recipient_country: str | None = None) -> None:
    store = get_store()
    lead = store.get_lead(lead_id)
    if not lead:
        raise ValueError("Lead not found")
    if not approved:
        raise PermissionError("A person must approve every first-touch email")
    country = recipient_country or store.creator_country()
    if not legal.cold_email_allowed(country):
        rep.fail(f"Cold email isn't allowed for {country}; use a DM instead")
        return
    if "@" not in lead.contact or store.is_suppressed(lead.contact):
        rep.fail("No sendable address (DM only or suppressed)")
        return
    res = gmail.send_first_touch(lead.contact, subject, body, oauth_token=None, sent_today=0)
    store.set_lead_status(lead_id, "sent")
    store.audit("pitch.send", str(lead_id), {"stub": res.stub}, actor="worker")
    rep.done("Sent from Gmail" + (" (stub)" if res.stub else ""))
