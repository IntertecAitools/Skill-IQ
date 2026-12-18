"""SkillIQ API. Run: `uvicorn app.main:app --reload --port 8000` from worker/.

The Next.js app calls it at NEXT_PUBLIC_API_URL (default http://localhost:8000).
"""
from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .routers import brain, chat, core, leads, outreach, pitches, settings, sources

app = FastAPI(title="SkillIQ API", version=core.VERSION)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_list,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)

for r in (core.router, sources.router, brain.router, leads.router, pitches.router, outreach.router, chat.router, settings.router):
    app.include_router(r)
