"""yt-dlp: existing subtitles/auto-captions for YouTube and TikTok, and a TikTok
profile listing (Agent Reach does not cover TikTok).

yt-dlp only fetches captions that already exist. When a video has none, the job
downloads audio and hands it to connectors/transcribe.py (faster-whisper).

Legal notes:
- Read only the creator's own channels/profiles (they connect them in Upload).
- No login automation; no cookies are pulled from the user's browser.
- Official APIs first: YouTube Data API / TikTok Display API can replace this
  once the app is approved; yt-dlp is the gap-filler for public metadata.
- Downloaded audio is temporary and deleted after transcription.
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import tempfile
from dataclasses import dataclass
from pathlib import Path

from ..config import get_settings


@dataclass
class VideoRef:
    id: str
    url: str
    title: str | None
    published_at: str | None
    views: int | None


class YtDlpError(RuntimeError):
    pass


def available() -> bool:
    return shutil.which(get_settings().ytdlp_bin) is not None


def _run(args: list[str], timeout: int = 300) -> subprocess.CompletedProcess:
    if not available():
        raise YtDlpError("yt-dlp is not installed on this worker")
    p = subprocess.run([get_settings().ytdlp_bin, *args], capture_output=True, text=True, encoding="utf-8",
                       errors="replace", timeout=timeout, stdin=subprocess.DEVNULL)
    if p.returncode != 0:
        raise YtDlpError(p.stderr.strip().splitlines()[-1] if p.stderr.strip() else f"yt-dlp exited {p.returncode}")
    return p


def list_profile(url: str, limit: int = 200) -> list[VideoRef]:
    """List videos on a channel/profile without downloading (works for TikTok and YouTube)."""
    p = _run(["--flat-playlist", "--dump-json", "--playlist-end", str(limit), "--no-warnings", url])
    out = []
    for line in p.stdout.splitlines():
        try:
            d = json.loads(line)
        except json.JSONDecodeError:
            continue
        out.append(VideoRef(id=d.get("id", ""), url=d.get("url") or d.get("webpage_url") or "", title=d.get("title"),
                            published_at=d.get("upload_date"), views=d.get("view_count")))
    return out


def tiktok_profile(handle: str, limit: int = 200) -> list[VideoRef]:
    return list_profile(f"https://www.tiktok.com/@{handle.lstrip('@')}", limit)


_VTT_TS = re.compile(r"^\d{2}:\d{2}[:.]\d{2}.*-->.*$")


def _vtt_to_text(vtt: str) -> str:
    lines, last = [], None
    for raw in vtt.splitlines():
        l = re.sub(r"<[^>]+>", "", raw).strip()
        if not l or l == "WEBVTT" or _VTT_TS.match(l) or l.startswith(("Kind:", "Language:", "NOTE")) or l.isdigit():
            continue
        if l != last:  # auto-captions repeat rolling lines
            lines.append(l)
        last = l
    return " ".join(lines)


def subtitles(url: str, langs: str = "en.*,en") -> str | None:
    """Return caption text, or None when the video has no captions (caller falls back to Whisper)."""
    with tempfile.TemporaryDirectory() as d:
        _run(["--skip-download", "--write-subs", "--write-auto-subs", "--sub-langs", langs, "--sub-format", "vtt",
              "--no-warnings", "-o", str(Path(d) / "%(id)s.%(ext)s"), url])
        files = sorted(Path(d).glob("*.vtt"))
        if not files:
            return None
        return _vtt_to_text(files[0].read_text(encoding="utf-8", errors="replace")) or None


def download_audio(url: str, out_dir: Path) -> Path:
    """Fetch audio only, for Whisper. Caller deletes the file afterwards."""
    _run(["-f", "bestaudio", "--no-playlist", "--no-warnings", "-o", str(out_dir / "%(id)s.%(ext)s"), url], timeout=900)
    files = [p for p in out_dir.iterdir() if p.is_file()]
    if not files:
        raise YtDlpError("No audio downloaded")
    return files[0]
