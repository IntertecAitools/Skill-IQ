"""/pitches: draft with Claude (template stub offline), then send via the gated job."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException
from pydantic import Field

from .. import jobs, schemas as s
from ..config import get_settings
from ..connectors import anthropic_client as llm
from ..jobs import tasks
from ..store import get_store
from ..store.seed import CREATOR, REELS

router = APIRouter(prefix="/pitches", tags=["pitches"])


def template_pitch(lead: s.Lead) -> tuple[str, str]:
    """Same wording as pitchFor() in src/lib/mock.ts."""
    views, saves = REELS.get(lead.reel, ("30K", "2K"))
    subject = f"{lead.hook[:1].upper() + lead.hook[1:]}, in 15 seconds"
    body = (f"Hi {lead.name} team,\n\nI'm {CREATOR['first']}, a food creator in Oakland ({CREATOR['handle']}). "
            f"I keep coming back for {lead.hook}, and it would make a great short video.\n\n"
            f"My reel \"{lead.reel}\" reached {views} views with {saves} saves, mostly from people within 10 km.\n\n"
            "Would you be open to a trial video? Happy to start with a swap and talk about a monthly package after.\n\n"
            f"{CREATOR['first']}")
    return subject, body


def _split(text: str, fallback_subject: str) -> tuple[str, str]:
    first, _, rest = text.strip().partition("\n")
    if first.lower().startswith("subject:"):
        return first[8:].strip(), rest.strip()
    return fallback_subject, text.strip()


@router.post("/draft", response_model=s.Pitch, status_code=201)
def draft(body: s.PitchIn) -> s.Pitch:
    store = get_store()
    lead = store.get_lead(body.lead_id)
    if not lead:
        raise HTTPException(404, "Lead not found")
    t_subject, t_body = template_pitch(lead)
    model = body.model or get_settings().default_model
    views, saves = REELS.get(lead.reel, ("30K", "2K"))
    prompt = (f"Business: {lead.name} ({lead.cat}, {lead.dist} away, {lead.rating}★ from {lead.reviews} reviews).\n"
              f"Why it fits: {'; '.join(lead.reasons)}.\nHook: {lead.hook}.\n"
              f"Creator: {CREATOR['name']} {CREATOR['handle']}, {CREATOR['city']}. Best matching reel: \"{lead.reel}\" "
              f"({views} views, {saves} saves). Offer: {lead.offer}. Tone: {body.tone}.")
    out = llm.complete(llm.PITCH_SYSTEM, [{"role": "user", "content": prompt}], model=model, max_tokens=1200,
                       effort="low", fallback=f"Subject: {t_subject}\n\n{t_body}")
    subject, text = _split(out.text, t_subject)
    pid = store.save_pitch(lead.id, subject, text, out.model)
    return s.Pitch(id=pid, lead_id=lead.id, subject=subject, body=text, model=out.model, stub=out.stub)


class SendIn(s.Model):
    lead_id: int
    subject: str = Field(min_length=1, max_length=200)
    body: str = Field(min_length=1, max_length=10000)
    approved: bool = Field(description="the creator clicked Send on this exact text")


@router.post("/send", response_model=s.Job, status_code=202)
def send(body: SendIn) -> s.Job:
    if not body.approved:
        raise HTTPException(400, "Every first-touch email needs the creator's approval")
    store = get_store()
    lead = store.get_lead(body.lead_id)
    if not lead:
        raise HTTPException(404, "Lead not found")
    job = store.create_job("send_pitch", f"Sending to {lead.name}", "Gmail", "gmail")
    jobs.enqueue(tasks.send_pitch, job.id, body.lead_id, body.subject, body.body, True)
    return job
