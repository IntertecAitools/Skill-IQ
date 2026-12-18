"""Settings read from the environment (see /.env.example for every variable)."""
from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=(".env", "../.env"), extra="ignore")

    # Storage. With no DATABASE_URL the API serves seeded in-memory data (mock.ts parity).
    database_url: str | None = None
    redis_url: str | None = None
    data_dir: Path = Path("./data")

    # CORS for the Next.js app.
    cors_origins: str = "http://localhost:3000"

    # Secrets
    fernet_key: str | None = None          # encrypts api_keys + OAuth tokens
    anthropic_api_key: str | None = None
    default_model: str = "claude-sonnet-5-5"
    bulk_model: str = "claude-haiku-5-5"
    google_places_api_key: str | None = None
    hunter_api_key: str | None = None
    zerobounce_api_key: str | None = None
    resend_api_key: str | None = None
    gmail_client_id: str | None = None
    gmail_client_secret: str | None = None

    # Tools
    agent_reach_bin: str = "agent-reach"
    agent_reach_timeout: int = 90
    ytdlp_bin: str = "yt-dlp"
    graphify_backend: str = "claude"       # graphify extract --backend
    whisper_model: str = "small"

    # Outreach guard rails
    cold_email_countries: str = "US"       # ISO codes where first-touch cold email is allowed
    daily_send_cap: int = 30               # 20–40/day per inbox, from the research doc

    # Demo creator used until auth exists
    demo_creator_id: str = "00000000-0000-0000-0000-000000000001"

    @property
    def use_db(self) -> bool:
        return bool(self.database_url)

    @property
    def cors_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
