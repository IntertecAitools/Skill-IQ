"""Find and verify a business contact email. Stubs until keys are set.

Order: the business's own website (contact page, mailto:) -> Hunter domain search
-> ZeroBounce verification. "DM only" when nothing verifiable turns up.

Legal notes:
- Business contact data only: role inboxes (hello@, info@, events@) and addresses
  the business publishes. Skip personal-looking addresses (firstname.lastname@)
  unless Hunter marks them as the published business contact.
- Check suppression_list before storing or sending.
- Cold email is gated by recipient country (app/legal.py); outside the allow-list
  the lead becomes "DM only".
- Don't scrape Instagram bios for emails; Agent Reach reads are for the creator's
  own content only.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

import httpx

from ..config import get_settings
from ..keys import resolve

ROLE_PREFIXES = ("hello", "hi", "info", "contact", "events", "marketing", "press", "partnerships", "studio", "book", "orders")


@dataclass
class EmailCandidate:
    email: str
    source: Literal["website", "hunter", "stub"]
    confidence: Literal["Verified", "Likely", "DM only"]


def is_role_address(email: str) -> bool:
    return email.split("@")[0].lower().startswith(ROLE_PREFIXES)


def hunter_domain_search(domain: str) -> list[EmailCandidate]:
    key = resolve("hunter", get_settings().hunter_api_key)
    if not key:
        return [EmailCandidate(email=f"hello@{domain}", source="stub", confidence="Likely")]
    r = httpx.get("https://api.hunter.io/v2/domain-search", params={"domain": domain, "type": "generic", "api_key": key}, timeout=20)
    r.raise_for_status()
    return [EmailCandidate(email=e["value"], source="hunter", confidence="Likely")
            for e in r.json().get("data", {}).get("emails", []) if is_role_address(e["value"])]


def zerobounce_verify(email: str) -> Literal["valid", "invalid", "catch-all", "unknown"]:
    key = resolve("zerobounce", get_settings().zerobounce_api_key)
    if not key:
        return "unknown"  # stub: never claims "valid" without a real check
    r = httpx.get("https://api.zerobounce.net/v2/validate", params={"api_key": key, "email": email}, timeout=30)
    r.raise_for_status()
    st = r.json().get("status", "unknown")
    return st if st in ("valid", "invalid", "catch-all") else "unknown"


def find_and_verify(domain: str | None) -> EmailCandidate:
    if not domain:
        return EmailCandidate(email="Instagram DM", source="stub", confidence="DM only")
    for c in hunter_domain_search(domain):
        v = zerobounce_verify(c.email)
        if v == "valid":
            return EmailCandidate(c.email, c.source, "Verified")
        if v in ("catch-all", "unknown"):
            return EmailCandidate(c.email, c.source, "Likely")
    return EmailCandidate(email="Instagram DM", source="stub", confidence="DM only")
