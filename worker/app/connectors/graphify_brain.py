"""Graphify ("graphifyy" on PyPI, CLI `graphify`) turns a creator's content folder
(transcripts, captions, PDFs, DOCX, XLSX) into graph.json: core themes ("god
nodes") and sub-niches (communities).

How it is run:
    python -m graphify extract <content_dir> --backend claude --out <brain_dir>
    -> <brain_dir>/graphify-out/graph.json   (networkx node-link: nodes[], links[])
Each node carries id, label, community, community_name (when labelled), source_file.
The semantic pass calls an LLM; `--backend claude` reads ANTHROPIC_API_KEY.
Without a key we fall back to `--code-only`, which does nothing useful for prose,
so the job reports "needs an Anthropic key" instead.

Legal notes:
- Only the creator's own uploads and transcripts go into their brain.
- graph.json stays in the creator's storage; nodes are mirrored to Postgres.
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
from collections import Counter
from pathlib import Path

from .. import schemas as s
from ..config import get_settings
from ..keys import resolve


class GraphifyError(RuntimeError):
    pass


def run_graphify(content_dir: Path, out_dir: Path, timeout: int = 3600) -> Path:
    st = get_settings()
    key = resolve("anthropic", st.anthropic_api_key)
    if not key:
        raise GraphifyError("Building the brain needs an Anthropic API key (Settings → API keys)")
    out_dir.mkdir(parents=True, exist_ok=True)
    env = {**os.environ, "ANTHROPIC_API_KEY": key, "PYTHONIOENCODING": "utf-8"}
    cmd = [sys.executable, "-m", "graphify", "extract", str(content_dir), "--backend", st.graphify_backend,
           "--out", str(out_dir), "--max-concurrency", "2"]
    p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout,
                       env=env, stdin=subprocess.DEVNULL)
    graph = out_dir / "graphify-out" / "graph.json"
    if p.returncode != 0 or not graph.exists():
        tail = (p.stderr or p.stdout).strip().splitlines()[-3:]
        raise GraphifyError("graphify failed: " + " | ".join(tail))
    return graph


def load_graph(graph_json: Path, files: int = 0, top_groups: int = 7) -> s.BrainGraph:
    """Convert graphify's node-link JSON into the shape the Brain page draws."""
    data = json.loads(graph_json.read_text(encoding="utf-8"))
    raw_nodes = data.get("nodes", [])
    raw_links = data.get("links") or data.get("edges") or []

    deg: Counter[str] = Counter()
    for l in raw_links:
        deg[str(l["source"])] += 1
        deg[str(l["target"])] += 1

    comm_size: Counter[int] = Counter(n.get("community") for n in raw_nodes if n.get("community") is not None)
    # Re-index communities by size so g=0 is the biggest theme (stable colours in the UI).
    order = [c for c, _ in comm_size.most_common()]
    remap = {c: i for i, c in enumerate(order)}
    names: dict[int, str] = {}
    best: dict[int, tuple[int, str]] = {}
    for n in raw_nodes:
        c = n.get("community")
        if c is None:
            continue
        g = remap[c]
        names.setdefault(g, n.get("community_name") or f"Theme {g + 1}")
        nid = str(n["id"])
        if deg[nid] > best.get(g, (-1, ""))[0]:
            best[g] = (deg[nid], nid)
    gods = {nid for _, nid in best.values()}

    nodes = [s.BrainNode(id=str(n["id"]), label=str(n.get("label") or n["id"]),
                         g=remap.get(n.get("community"), len(order)), god=str(n["id"]) in gods, degree=deg[str(n["id"])])
             for n in raw_nodes]
    links = [s.BrainLink(source=str(l["source"]), target=str(l["target"]), relation=l.get("relation")) for l in raw_links]
    total = max(1, len(raw_nodes))
    groups = [s.BrainGroup(name=names[remap[c]], share=round(100 * comm_size[c] / total)) for c in order[:top_groups]]
    return s.BrainGraph(
        stats=s.BrainStats(nodes=len(nodes), edges=len(links), communities=len(order), built="just now", files=files),
        groups=groups, nodes=nodes, links=links,
    )


def build(content_dir: Path, brain_dir: Path) -> tuple[s.BrainGraph, Path]:
    files = sum(1 for p in content_dir.rglob("*") if p.is_file())
    graph = run_graphify(content_dir, brain_dir)
    return load_graph(graph, files=files), graph
