"""faster-whisper fallback for videos without captions.

`faster_whisper` is imported lazily: the API process never loads it, and only the
rq-worker image installs the `ml` extra. CPU int8 by default.

Legal notes:
- Only transcribe the creator's own videos. Audio files are temporary.
- Transcripts are stored as content_items.text for the creator's brain only.
"""
from __future__ import annotations

from collections.abc import Callable
from functools import lru_cache
from pathlib import Path

from ..config import get_settings


class TranscribeUnavailable(RuntimeError):
    pass


@lru_cache
def _model():
    try:
        from faster_whisper import WhisperModel  # lazy, heavy
    except ImportError as e:
        raise TranscribeUnavailable("faster-whisper is not installed (pip install -e '.[ml]')") from e
    return WhisperModel(get_settings().whisper_model, device="auto", compute_type="int8")


def transcribe_file(path: Path, on_progress: Callable[[float], None] | None = None) -> str:
    segments, info = _model().transcribe(str(path), vad_filter=True)
    parts: list[str] = []
    for seg in segments:
        parts.append(seg.text.strip())
        if on_progress and info.duration:
            on_progress(min(1.0, seg.end / info.duration))
    return " ".join(p for p in parts if p)
