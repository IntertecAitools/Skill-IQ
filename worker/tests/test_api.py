"""Runs against the in-memory store (no DATABASE_URL), with no external calls."""
from __future__ import annotations

import json
import os

os.environ.pop("DATABASE_URL", None)
os.environ.pop("REDIS_URL", None)
os.environ["ANTHROPIC_API_KEY"] = ""
os.environ["GOOGLE_PLACES_API_KEY"] = ""

from fastapi.testclient import TestClient  # noqa: E402

from app.connectors import agent_reach  # noqa: E402
from app.main import app  # noqa: E402

client = TestClient(app)


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body["ok"] is True and body["storage"] == "memory" and body["queue"] == "inline"


def test_leads_radius_and_category():
    r = client.post("/leads/search?refresh=false", json={"lat": 37.8337, "lng": -122.2633, "radiusKm": 3, "categories": ["Café"]})
    assert r.status_code == 200
    leads = r.json()["leads"]
    assert leads and all(l["cat"] == "Café" for l in leads)
    assert leads[0]["name"] == "Bluebird Coffee Co."
    assert "address" not in leads[0]          # privacy: never a street address
    assert set(leads[0]) >= {"id", "score", "conf", "lat", "lng", "dist", "reasons", "matches"}


def test_lead_detail_and_status():
    assert client.get("/leads/4").json()["status"] == "drafted"
    r = client.patch("/leads/7", json={"status": "planned"})
    assert r.json()["status"] == "planned"
    assert client.get("/leads/999").status_code == 404


def test_pitch_draft_stub_uses_default_model():
    r = client.post("/pitches/draft", json={"leadId": 2})
    assert r.status_code == 201
    p = r.json()
    assert p["stub"] is True and p["model"] == "claude-sonnet-5-5"
    assert p["subject"].startswith("Their ricotta pancake stack")


def test_api_key_never_returned():
    secret = "sk-test-0123456789abcdef"
    r = client.put("/settings/api-keys", json={"provider": "anthropic", "key": secret})
    assert r.status_code == 200
    assert r.json()["last4"] == "cdef"
    listing = client.get("/settings/api-keys").text
    assert secret not in listing and secret not in r.text


def test_brain_outreach_chat_sources():
    b = client.get("/brain").json()
    assert len(b["nodes"]) == 30 and b["groups"][0]["name"] == "Coffee & cafés"
    o = client.get("/outreach").json()
    assert [k["label"] for k in o["kpis"]] == ["Sent", "Opened", "Replied", "Won"]
    c = client.post("/chat", json={"message": "find brunch spots near me"}).json()
    assert c["stub"] is True and "64 places" in c["reply"]
    opts = client.get("/chat/options").json()
    assert opts["models"][0]["default"] is True and len(opts["voices"]) == 3
    assert len(client.get("/sources").json()) >= 6
    assert client.get("/settings/connections").status_code == 200


def test_agent_reach_error_mapping():
    res = agent_reach._parse(json.dumps({"ok": False, "error": {"code": "NEED_LOGIN", "hint": "log in"}}))
    assert res.needs_signin and res.source_status == "action" and res.job_state == "needs_signin"
    ok = agent_reach._parse('noise\n{"ok": true, "items": [{"title": "t", "url": "u", "text": "x"}]}')
    assert ok.ok and ok.items[0].title == "t"
    assert "NEED_LOGIN" in agent_reach.NO_RETRY and "PLATFORM_BLOCKED" in agent_reach.NO_RETRY


def _wait(job_id: str, timeout: float = 10.0) -> dict:
    import time
    end = time.time() + timeout
    while time.time() < end:
        j = client.get(f"/jobs/{job_id}").json()
        if j["state"] in ("done", "failed", "needs_signin"):
            return j
        time.sleep(0.1)
    raise AssertionError("job did not finish")


def test_lead_search_job_with_places_stub():
    r = client.post("/leads/search", json={"lat": 37.8337, "lng": -122.2633, "radiusKm": 2, "categories": ["Bakery"]})
    j = _wait(r.json()["job"]["id"])
    assert j["state"] == "done" and j["meta"].startswith("Sample data")
    assert any(l["name"].startswith("Sample Bakery") for l in client.get("/leads").json())


def test_zip_upload_job(tmp_path, monkeypatch):
    import io
    import zipfile
    from app.config import get_settings
    monkeypatch.setattr(get_settings(), "data_dir", tmp_path)
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr("kit/rates.md", "# Rates\nReel: $400")
        z.writestr("kit/about.txt", "Oakland food creator")
    r = client.post("/sources/upload", files=[("files", ("Media kit.zip", buf.getvalue(), "application/zip"))])
    assert r.status_code == 201
    created = r.json()[0]
    assert created["source"]["brand"] == "zip"
    j = _wait(created["job"]["id"])
    assert j["state"] == "done" and j["meta"] == "2 files"
    assert (tmp_path / "content" / "Media kit" / "kit" / "rates.md").exists()


def test_graphify_loader(tmp_path):
    from app.connectors.graphify_brain import load_graph
    g = {"directed": False, "nodes": [
        {"id": "a", "label": "Latte art", "community": 3, "community_name": "Coffee"},
        {"id": "b", "label": "Espresso", "community": 3}, {"id": "c", "label": "Oat milk", "community": 3},
        {"id": "d", "label": "Pilates", "community": 7, "community_name": "Wellness"}],
        "links": [{"source": "a", "target": "b"}, {"source": "a", "target": "c"}, {"source": "d", "target": "a"}]}
    p = tmp_path / "graph.json"
    p.write_text(json.dumps(g), encoding="utf-8")
    bg = load_graph(p, files=4)
    assert bg.stats.nodes == 4 and bg.stats.communities == 2
    assert bg.groups[0].name == "Coffee" and bg.groups[0].share == 75
    assert {n.id for n in bg.nodes if n.god} == {"a", "d"}
