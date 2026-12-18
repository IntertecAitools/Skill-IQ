"""Gmail first-touch sending, from the creator's own inbox via OAuth. STUB.

FIRST TOUCH ONLY. The first pitch to a business always goes from the creator's
own Gmail (or Outlook via Microsoft Graph), never from Resend or a shared domain.
Follow-ups after a reply may use connectors/resend_followups.py.

Real implementation (later):
- OAuth 2.0 web flow, scope `https://www.googleapis.com/auth/gmail.send` (+
  `gmail.readonly` for reply sync). Tokens encrypted with Fernet in
  connections.oauth_token_enc.
- POST https://gmail.googleapis.com/gmail/v1/users/me/messages/send with a
  base64url RFC 2822 message; store threadId in threads.provider_thread_id.
- Reply tracking: users.history.list polling or Pub/Sub watch.

Legal notes:
- Gate by recipient country (app/legal.py) and check suppression_list first.
- Max DAILY_SEND_CAP (20–40) per inbox per day; a human approves every first touch.
- Every message: real sender identity, physical address, one-line opt-out.
  Opt-outs go to suppression_list immediately.
- Open tracking is unreliable (Apple Mail Privacy Protection); trust replies.
"""
from __future__ import annotations

import uuid
from dataclasses import dataclass

from ..config import get_settings


@dataclass
class SendResult:
    ok: bool
    provider_message_id: str | None
    provider_thread_id: str | None
    stub: bool
    error: str | None = None


class SendBlocked(RuntimeError):
    pass


def is_configured() -> bool:
    st = get_settings()
    return bool(st.gmail_client_id and st.gmail_client_secret)


def send_first_touch(to: str, subject: str, body: str, oauth_token: str | None, sent_today: int) -> SendResult:
    if sent_today >= get_settings().daily_send_cap:
        raise SendBlocked(f"Daily cap of {get_settings().daily_send_cap} first-touch emails reached")
    if not (is_configured() and oauth_token):
        # Stub: pretend it went out so the Outreach board can be exercised end to end.
        return SendResult(ok=True, provider_message_id=f"stub-{uuid.uuid4().hex[:12]}",
                          provider_thread_id=f"stub-{uuid.uuid4().hex[:12]}", stub=True)
    raise NotImplementedError("Gmail OAuth send is not wired yet")
