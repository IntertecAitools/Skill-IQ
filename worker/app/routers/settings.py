"""/settings: connected accounts and API keys.

API keys are Fernet-encrypted with FERNET_KEY before they touch storage. Responses
return the provider and last four characters only; the raw key is never returned
or logged, and the audit log records only that a key changed.

Connections never automate a login: for Agent Reach channels that need one, the
response carries a hint telling the user which command to run themselves.
"""
from __future__ import annotations

from fastapi import APIRouter, HTTPException, Response

from .. import schemas as s
from ..connectors import agent_reach
from ..security import encrypt, last4
from ..store import get_store

router = APIRouter(prefix="/settings", tags=["settings"])

# What Settings → "Add connection" offers, and how each one connects.
CATALOG: dict[str, str] = {
    "instagram": "Agent Reach", "youtube": "Agent Reach · yt-dlp", "tiktok": "yt-dlp", "x": "Agent Reach · sign-in",
    "facebook": "Agent Reach", "linkedin": "Agent Reach", "reddit": "Agent Reach", "github": "Agent Reach",
    "gmail": "OAuth", "outlook": "OAuth", "drive": "OAuth", "places": "API key", "hunter": "API key",
    "zerobounce": "API key", "resend": "API key", "anthropic": "API key", "mapbox": "API key",
}
KEY_PROVIDERS = {"anthropic", "google_places", "hunter", "zerobounce", "resend", "mapbox", "openai_whisper", "groq"}


@router.get("/connections", response_model=list[s.Connection])
def connections() -> list[s.Connection]:
    return get_store().list_connections()


@router.get("/connections/catalog")
def catalog() -> dict[str, str]:
    return CATALOG


@router.post("/connections", response_model=s.Connection)
def connect(body: s.ConnectionIn) -> s.Connection:
    via = CATALOG.get(body.brand)
    if not via:
        raise HTTPException(422, f"Unknown connection: {body.brand}")
    store = get_store()
    if via.startswith("Agent Reach"):
        channel = agent_reach.CHANNEL_FOR_BRAND.get(body.brand)
        hint = f"If this account is private, run `agent-reach login {channel}` yourself. SkillIQ never signs in for you."
        conn = store.upsert_connection(body.brand, account=body.account, via=via,
                                       state="connected" if body.account else "needs_signin", hint=hint)
    elif via == "OAuth":
        conn = store.upsert_connection(body.brand, account=body.account, via=via, state="disconnected",
                                       hint="OAuth sign-in isn't wired yet (stub).")
    else:
        conn = store.upsert_connection(body.brand, account=None, via=via, state="disconnected",
                                       hint="Add the key under API keys.")
    store.audit("connection.update", body.brand, {"state": conn.state})
    return conn


@router.delete("/connections/{brand}", status_code=204)
def disconnect(brand: str) -> Response:
    store = get_store()
    store.upsert_connection(brand, state="disconnected", account=None, via=CATALOG.get(brand, "Agent Reach"))
    store.audit("connection.remove", brand)
    return Response(status_code=204)


@router.get("/api-keys", response_model=list[s.ApiKeyOut])
def list_keys() -> list[s.ApiKeyOut]:
    return get_store().list_api_keys()


@router.put("/api-keys", response_model=s.ApiKeyOut)
def set_key(body: s.ApiKeyIn) -> s.ApiKeyOut:
    if body.provider not in KEY_PROVIDERS:
        raise HTTPException(422, f"Unknown provider: {body.provider}")
    store = get_store()
    out = store.set_api_key(body.provider, encrypt(body.key.strip()), last4(body.key.strip()))
    store.audit("api_key.set", body.provider)  # never the key
    return out


@router.delete("/api-keys/{provider}", status_code=204)
def delete_key(provider: str) -> Response:
    if not get_store().delete_api_key(provider):
        raise HTTPException(404, "No key stored for that provider")
    get_store().audit("api_key.delete", provider)
    return Response(status_code=204)
