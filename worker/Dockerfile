# SkillIQ worker image: used by both `worker` (uvicorn) and `rq-worker` (python -m app.worker).
FROM python:3.12-slim

ARG INSTALL_ML=0            # 1 = faster-whisper + graphifyy (rq-worker only; ~1 GB)
ARG INSTALL_AGENT_REACH=1   # read-only social reader CLI

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1

# ffmpeg: yt-dlp audio extraction + faster-whisper decoding
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /srv/worker
COPY worker/pyproject.toml ./
COPY worker/app ./app
COPY db /srv/db

RUN pip install -e . \
 && if [ "$INSTALL_ML" = "1" ]; then pip install -e ".[ml]"; fi \
 && if [ "$INSTALL_AGENT_REACH" = "1" ]; then \
      pip install "agent-reach @ https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip" \
      || echo "agent-reach install failed; Agent Reach reads will report NEED_SETUP"; \
    fi

RUN useradd -m skilliq && mkdir -p /data && chown skilliq /data
USER skilliq
ENV DATA_DIR=/data

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
