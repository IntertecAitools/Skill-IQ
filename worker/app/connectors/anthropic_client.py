"""Claude for pitches, chat and brain summaries.

Default model is `claude-sonnet-5-5` (DEFAULT_MODEL); bulk tagging/scoring uses
`claude-haiku-5-5` (BULK_MODEL). With no ANTHROPIC_API_KEY, or the `anthropic`
package missing, every call returns a deterministic template (stub=True) so the
UI works offline.

Server-side refusal fallback is on (`fallbacks="default"`), so a policy decline
on Sonnet 5.5 is retried on a fallback model inside the same call.

Legal notes:
- Only send the creator's own content and public business facts to the model.
- Never include API keys, OAuth tokens or a business's street address in prompts.
"""
from __future__ import annotations

from dataclasses import dataclass

from ..config import get_settings
from ..keys import resolve

PITCH_SYSTEM = (
    "You write short cold pitches from a local content creator to a small business. "
    "Plain, warm, specific; under 120 words; one concrete video idea tied to something the business sells; "
    "cite one real stat from the creator's reel; end with a low-commitment ask. No emojis, no hype words. "
    "Return the subject on the first line prefixed with 'Subject: ', then a blank line, then the body."
)
CHAT_SYSTEM = (
    "You are SkillIQ, an assistant for a local food & lifestyle creator. You help find businesses to pitch, "
    "draft pitches, track replies and explain what their content brain has learned. Be brief and concrete."
)


@dataclass
class LlmText:
    text: str
    model: str
    stub: bool


def _client():
    key = resolve("anthropic", get_settings().anthropic_api_key)
    if not key:
        return None
    try:
        import anthropic
    except ImportError:
        return None
    return anthropic.Anthropic(api_key=key)


def complete(system: str, messages: list[dict], model: str | None = None, max_tokens: int = 2000,
             effort: str = "low", fallback: str = "") -> LlmText:
    model = model or get_settings().default_model
    client = _client()
    if client is None:
        return LlmText(text=fallback, model=model, stub=True)
    import anthropic

    try:
        resp = client.beta.messages.create(
            model=model, max_tokens=max_tokens, system=system, messages=messages,
            output_config={"effort": effort},
            betas=["server-side-fallback-2026-07-01"], fallbacks="default",
        )
    except anthropic.RateLimitError:
        return LlmText(text=fallback or "I'm being rate limited. Try again in a minute.", model=model, stub=True)
    except anthropic.APIStatusError as e:
        return LlmText(text=fallback or f"Model error ({e.status_code}).", model=model, stub=True)
    except anthropic.APIConnectionError:
        return LlmText(text=fallback or "Couldn't reach the model.", model=model, stub=True)
    if resp.stop_reason == "refusal":
        return LlmText(text="I can't help with that one.", model=resp.model, stub=False)
    text = "".join(b.text for b in resp.content if b.type == "text")
    return LlmText(text=text, model=resp.model, stub=False)
