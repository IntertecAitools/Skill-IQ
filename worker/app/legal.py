"""Legal guard rails shared by every connector. Not legal advice; review with counsel
before launch in each market.

1. No scraping of Google Maps or Instagram (or X / LinkedIn / Facebook) directly.
   Places come from the Google Places API (New). Social content comes from the
   creator's own accounts through official APIs, or read-only via Agent Reach on
   public routes / the user's own sign-in. SkillIQ never automates a login.
2. Official APIs first; fall back to read-only tools only where no API exists.
3. Store business contact data only: role inboxes (hello@, events@), addresses a
   business publishes itself, Instagram handles. No personal home addresses, no
   personal phone numbers, and the UI never shows a street address.
4. Cold email is gated by the *recipient* country. First touch goes from the
   creator's own Gmail/Outlook (OAuth), max 20–40 a day, with a working
   opt-out and the sender's identity. Resend is only used after a reply
   (its AUP bans cold outreach).
   - US (CAN-SPAM): B2B cold email allowed with opt-out + physical sender address.
   - CA (CASL): needs implied consent (published address + relevant offer) -> review.
   - UK/EU (PECR/GDPR): corporate subscribers usually OK under legitimate interest,
     sole traders need consent; DE requires prior consent -> review / block.
   The default allow-list is COLD_EMAIL_COUNTRIES=US; others route to "DM only".
"""
from __future__ import annotations

from .config import get_settings

ALWAYS_BLOCK = {"DE"}  # UWG §7: prior consent needed even B2B


def cold_email_allowed(country: str | None) -> bool:
    if not country:
        return False
    c = country.upper()
    if c in ALWAYS_BLOCK:
        return False
    allowed = {x.strip().upper() for x in get_settings().cold_email_countries.split(",") if x.strip()}
    return c in allowed
