"""/sources: context the brain learns from. Paste a profile link, or upload files/folders/ZIPs."""
from __future__ import annotations

import re
import uuid
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile

from .. import jobs, schemas as s
from ..config import get_settings
from ..jobs import tasks
from ..store import get_store
from ..store.seed import METHOD_FOR

router = APIRouter(prefix="/sources", tags=["sources"])

MAX_UPLOAD_MB = 200
ALLOWED_EXT = {".zip", ".pdf", ".docx", ".xlsx", ".csv", ".txt", ".md", ".pptx", ".json", ".vtt", ".srt"}


def detect_brand(url: str) -> str:
    """Same rules as detectBrand() in src/lib/mock.ts."""
    u = url.lower()
    for key, needle in (("instagram", "instagram"), ("youtube", "youtu"), ("tiktok", "tiktok"),
                        ("linkedin", "linkedin"), ("facebook", "facebook"), ("reddit", "reddit"), ("github", "github")):
        if needle in u:
            return key
    if re.search(r"(^|//|\.)x\.com|twitter", u):
        return "x"
    return "web"


@router.get("", response_model=list[s.Source])
def list_sources() -> list[s.Source]:
    return get_store().list_sources()


@router.post("/link", response_model=s.SourceCreated, status_code=201)
def add_link(body: s.SourceLinkIn) -> s.SourceCreated:
    url = body.url.strip()
    if not re.match(r"^(https?://)?[\w.-]+\.[a-z]{2,}(/\S*)?$", url, re.I):
        raise HTTPException(422, "That doesn't look like a link")
    brand = detect_brand(url)
    label = re.sub(r"^https?://(www\.)?", "", url).rstrip("/")
    store = get_store()
    src = store.add_source(brand, "profile", label, METHOD_FOR.get(brand, "Website crawl"), "Queued", "queued")
    job = store.create_job("ingest_source", f"Reading {label}", METHOD_FOR.get(brand, "Website crawl"), brand)
    jobs.enqueue(tasks.ingest_source, job.id, src.id, brand, url)
    return s.SourceCreated(source=src, job=job)


@router.post("/upload", response_model=list[s.SourceCreated], status_code=201)
async def upload(files: list[UploadFile] = File(...)) -> list[s.SourceCreated]:
    """One file per request item. A folder upload sends many files whose names keep their relative path."""
    store = get_store()
    root = get_settings().data_dir / "uploads" / uuid.uuid4().hex[:12]
    root.mkdir(parents=True, exist_ok=True)
    saved: list[Path] = []
    for f in files:
        rel = Path(*[p for p in Path(f.filename or "file").parts if p not in ("..", "/", "\\")])
        if rel.suffix.lower() not in ALLOWED_EXT:
            raise HTTPException(415, f"{rel.name}: file type not supported")
        dest = root / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        size = 0
        with dest.open("wb") as out:
            while chunk := await f.read(1 << 20):
                size += len(chunk)
                if size > MAX_UPLOAD_MB << 20:
                    raise HTTPException(413, f"{rel.name} is over {MAX_UPLOAD_MB} MB")
                out.write(chunk)
        saved.append(dest)

    out: list[s.SourceCreated] = []
    is_folder = len(saved) > 1 and any(len(p.relative_to(root).parts) > 1 for p in saved)
    targets = [(root, f"{saved[0].relative_to(root).parts[0]}/", "folder")] if is_folder else [
        (p, p.name, "zip" if p.suffix.lower() == ".zip" else "pdf" if p.suffix.lower() == ".pdf" else "file") for p in saved]
    for path, label, brand in targets:
        src = store.add_source(brand, "file", label, "Upload", "Queued", "queued", storage_path=str(path))
        job = store.create_job("ingest_source", f"Reading {label}", "Upload", brand)
        if path.is_dir():  # folder: already on disk where the brain reads it
            store.update_source(src.id, status="done", meta=f"{len(saved)} files")
            store.update_job(job.id, state="done", pct=100, meta=f"{len(saved)} files")
        else:
            jobs.enqueue(tasks.ingest_source, job.id, src.id, brand, label, str(path))
        out.append(s.SourceCreated(source=src, job=job))
    return out
