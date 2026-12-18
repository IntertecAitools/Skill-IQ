"""Resend: follow-ups AFTER a business has replied, plus app notifications. STUB.

Resend's acceptable-use policy bans cold outreach. This module refuses to send
unless the thread status is `replied` or `won`. First touch always goes through
connectors/gmail.py from the creator's own inbox.

Legal notes:
- After-reply only (enforced below). Never for first touch or "no reply" nudges.
- Check suppression_list; include opt-out and sender identity.
"""
from __future__ import annotations

import uuid

import httpx

from ..config import get_settings
from ..keys import resolve

ALLOWED_THREAD_STATUSES = {"replied", "won"}


class NotAfterReply(RuntimeError):
    pass


def send_followup(thread_status: str, to: str, subject: str, html: str, from_addr: str) -> dict:
    if thread_status not in ALLOWED_THREAD_STATUSES:
        raise NotAfterReply("Resend is only for follow-ups after a reply. Use the creator's Gmail for first touch.")
    key = resolve("resend", get_settings().resend_api_key)
    if not key:
        return {"id": f"stub-{uuid.uuid4().hex[:12]}", "stub": True}
    r = httpx.post("https://api.resend.com/emails", timeout=20, headers={"Authorization": f"Bearer {key}"},
                   json={"from": from_addr, "to": [to], "subject": subject, "html": html})
    r.raise_for_status()
    return {**r.json(), "stub": False}
