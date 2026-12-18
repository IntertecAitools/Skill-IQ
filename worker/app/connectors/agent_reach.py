"""Agent Reach: read-only social media access through the local `agent-reach` CLI.

Usage shapes:
    agent-reach channels
    agent-reach <channel> <action> [args] [--timeout SECONDS]
    agent-reach read <url>

Output is one line of JSON:
    {"ok": true,  "items": [{title, url, author, published_at, text}], "raw": ...}
    {"ok": false, "error": {"code": "...", "hint": "..."}}

Channels used by SkillIQ: youtube (read, search, subtitle, transcribe), twitter
(search, profile, tweets, thread), instagram (search, profile, posts), facebook
(search, profile), linkedin (jobs, read), reddit, github. TikTok is not covered;
use connectors/ytdlp.py.

Legal notes:
- Read-only. SkillIQ never posts, comments, likes or DMs through Agent Reach.
- Never automate a login. On NEED_LOGIN the source/connection moves to
  "needs sign-in" and the *user* runs `agent-reach login <channel>` themselves.
- Read the creator's own accounts. Do not use Agent Reach to scrape Instagram or
  Google Maps for lead discovery; leads come from the Places API.
- Official APIs first (Instagram Graph API for the creator's own insights);
  Agent Reach fills gaps where no API exists.
- No retries on PLATFORM_BLOCKED, NEED_LOGIN or RATE_LIMITED: retrying those
  looks like abuse to the platform and can get the user's account flagged.
"""
from __future__ import annotations

import json
import shutil
import subprocess
import time
from dataclasses import dataclass, field
from typing import Any

from ..config import get_settings

# Error code -> (source status for the UI, job state, retryable, user-facing hint)
STATUS_MAP: dict[str, tuple[str, str, bool, str]] = {
    "NEED_SETUP":       ("action", "failed",       False, "This channel isn't set up yet. Run `agent-reach add <channel>`."),
    "NEED_LOGIN":       ("action", "needs_signin", False, "Needs sign-in. Run `agent-reach login <channel>` yourself."),
    "UPSTREAM_BROKEN":  ("action", "failed",       True,  "The platform changed. Try again later or run `agent-reach update`."),
    "TIMEOUT":          ("queued", "queued",       True,  "Timed out. We'll try again."),
    "RATE_LIMITED":     ("queued", "failed",       False, "Rate limited by the platform. Try again later."),
    "PLATFORM_BLOCKED": ("action", "failed",       False, "The platform blocked this read. Use the official API or upload an export."),
    "BUSY":             ("queued", "queued",       True,  "Agent Reach is busy. Queued."),
    "NOT_FOUND":        ("action", "failed",       False, "Not found. Check the link or handle."),
    "BAD_INPUT":        ("action", "failed",       False, "That link or handle isn't valid for this channel."),
}
NO_RETRY = {"PLATFORM_BLOCKED", "NEED_LOGIN", "RATE_LIMITED"}

CHANNEL_FOR_BRAND = {"x": "twitter", "youtube": "youtube", "instagram": "instagram", "facebook": "facebook",
                     "linkedin": "linkedin", "reddit": "reddit", "github": "github"}


@dataclass
class ReachItem:
    title: str | None = None
    url: str | None = None
    author: str | None = None
    published_at: str | None = None
    text: str | None = None


@dataclass
class ReachResult:
    ok: bool
    items: list[ReachItem] = field(default_factory=list)
    raw: Any = None
    code: str | None = None
    hint: str | None = None

    @property
    def source_status(self) -> str:
        return "done" if self.ok else STATUS_MAP.get(self.code or "", ("action",))[0]

    @property
    def job_state(self) -> str:
        return "done" if self.ok else STATUS_MAP.get(self.code or "", ("", "failed"))[1]

    @property
    def needs_signin(self) -> bool:
        return self.code == "NEED_LOGIN"

    @property
    def user_hint(self) -> str | None:
        if self.ok:
            return None
        return self.hint or STATUS_MAP.get(self.code or "", ("", "", False, "Read failed."))[3]


class AgentReachError(RuntimeError):
    def __init__(self, result: ReachResult):
        super().__init__(f"{result.code}: {result.hint}")
        self.result = result


def available() -> bool:
    return shutil.which(get_settings().agent_reach_bin) is not None


def _parse(stdout: str) -> ReachResult:
    # One JSON line; tolerate log noise before it by taking the last JSON-looking line.
    line = next((l for l in reversed(stdout.strip().splitlines()) if l.lstrip().startswith("{")), "")
    if not line:
        return ReachResult(ok=False, code="UPSTREAM_BROKEN", hint="Agent Reach returned no JSON")
    try:
        data = json.loads(line)
    except json.JSONDecodeError:
        return ReachResult(ok=False, code="UPSTREAM_BROKEN", hint="Agent Reach returned invalid JSON")
    if data.get("ok"):
        items = [ReachItem(**{k: it.get(k) for k in ("title", "url", "author", "published_at", "text")}) for it in data.get("items") or []]
        return ReachResult(ok=True, items=items, raw=data.get("raw", data))
    err = data.get("error") or {}
    return ReachResult(ok=False, raw=data, code=err.get("code") or "UPSTREAM_BROKEN",
                       hint=err.get("hint") or err.get("message"))


def run(*args: str, timeout: int | None = None, retries: int = 1) -> ReachResult:
    """Run `agent-reach <args>` and return a parsed result. Never raises for CLI errors."""
    st = get_settings()
    t = timeout or st.agent_reach_timeout
    if not available():
        return ReachResult(ok=False, code="NEED_SETUP", hint="agent-reach CLI is not installed on this worker")
    cmd = [st.agent_reach_bin, *args]
    # `--timeout` is accepted by `<channel> <action>` calls, not by `read` or `channels`.
    if len(args) >= 2 and args[0] not in ("channels", "read", "doctor"):
        cmd += ["--timeout", str(t)]
    attempt = 0
    while True:
        attempt += 1
        try:
            p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace",
                               timeout=t + 15, stdin=subprocess.DEVNULL)
            res = _parse(p.stdout)
        except subprocess.TimeoutExpired:
            res = ReachResult(ok=False, code="TIMEOUT", hint=f"No answer within {t}s")
        if res.ok or res.code in NO_RETRY or attempt > retries:
            return res
        if not STATUS_MAP.get(res.code or "", ("", "", False))[2]:
            return res
        time.sleep(min(2 ** attempt, 10))


# ───────────── typed helpers ─────────────
def channels() -> ReachResult:
    return run("channels", retries=0)


def read(url: str) -> ReachResult:
    return run("read", url)


def youtube_subtitle(url: str) -> ReachResult:
    return run("youtube", "subtitle", url)


def youtube_transcribe(url: str) -> ReachResult:
    return run("youtube", "transcribe", url, timeout=600, retries=0)


def instagram_profile(handle: str) -> ReachResult:
    return run("instagram", "profile", handle.lstrip("@"))


def instagram_posts(handle: str) -> ReachResult:
    return run("instagram", "posts", handle.lstrip("@"))


def twitter_tweets(handle: str, limit: int = 50) -> ReachResult:
    return run("twitter", "tweets", handle.lstrip("@"), "--limit", str(limit))


def facebook_profile(handle: str) -> ReachResult:
    return run("facebook", "profile", handle)


def linkedin_read(url: str) -> ReachResult:
    return run("linkedin", "read", url)
