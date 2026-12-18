"""/chat: the New session chatbot. Models, voice options, sessions, and a reply endpoint.

Stub today: with no Anthropic key the reply comes from the same canned answers as
mockReply() in src/lib/mock.ts. With a key it calls Claude with the chat system
prompt. Tool use (find leads, draft pitch, query brain) comes later.
"""
from __future__ import annotations

import re

from fastapi import APIRouter

from .. import schemas as s
from ..config import get_settings
from ..connectors import anthropic_client as llm
from ..store import get_store
from ..store.seed import MODELS, VOICES

router = APIRouter(prefix="/chat", tags=["chat"])


def mock_reply(q: str) -> str:
    t = q.lower()
    if re.search(r"lead|place|find|pitch|spot|gym|café|cafe|brunch|near", t):
        return ("I found **64 places** within 3 km of Temescal. The best three fits are **Bluebird Coffee Co.** (94), "
                "**Juniper Brunch House** (91) and **Fern & Fig Bakery** (88). Bluebird already replied, so I'd start with Juniper. "
                "Its pitch draft is ready.")
    if re.search(r"brain|learn|niche|audience|about me", t):
        return ("Your brain has **214 ideas** in 7 themes. You're mainly a **coffee and brunch creator rooted in Oakland**. "
                "Your audience saves more than it likes, and they keep asking “where is this?”, so local guides work best for you.")
    if re.search(r"reply|email|outreach|follow", t):
        return ("**Bluebird Coffee Co.** asked for your rates two hours ago. Two follow-ups are due today: Lakeshore Bagel Works "
                "and Juniper Brunch House. Want me to draft all three?")
    if re.search(r"upload|context|folder|file", t):
        return "You have **6 sources** connected and **487 files** read. YouTube transcripts are 72% done. X still needs you to sign in."
    return ("Got it. I can find places to pitch, write and send pitches from your Gmail, track replies, or tell you what your "
            "brain has learned. What should we start with?")


@router.get("/options", response_model=s.ChatOptions)
def options() -> s.ChatOptions:
    return s.ChatOptions(models=[s.ModelOption(**m) for m in MODELS], voices=[s.VoiceOption(**v) for v in VOICES])


@router.get("/sessions", response_model=list[s.Session])
def sessions() -> list[s.Session]:
    return get_store().list_sessions()


@router.post("", response_model=s.ChatOut)
def chat(body: s.ChatIn) -> s.ChatOut:
    store = get_store()
    model = body.model or get_settings().default_model
    sid = store.ensure_session(body.session_id, body.message, model)
    store.add_chat_message(sid, "user", body.message, None, body.attachments)
    names = {src.id: src.label for src in store.list_sources()}
    ctx = [names[a] for a in body.attachments if a in names]
    content = body.message + (f"\n\n[Attached context: {', '.join(ctx)}]" if ctx else "")
    out = llm.complete(llm.CHAT_SYSTEM, [{"role": "user", "content": content}], model=model, max_tokens=4000,
                       effort="low", fallback=mock_reply(body.message))
    store.add_chat_message(sid, "assistant", out.text, out.model, [])
    return s.ChatOut(session_id=sid, reply=out.text, model=out.model, stub=out.stub)
