"""Fit score 0–100 for a place against the creator's brain, with plain-language reasons.

v0 heuristic; later the Haiku model re-ranks using the place's own posts and
pgvector similarity to the creator's best reel.
"""
from __future__ import annotations

from . import schemas as s

CATEGORY_THEMES = {
    "Café": ["Latte art", "Café tours", "Oat milk", "Espresso", "Matcha"],
    "Brunch": ["Weekend brunch", "Sweet potato pancakes", "Brunch spots ranked", "Avocado toast"],
    "Bakery": ["Bakery collabs", "Small business"],
    "Fitness": ["Morning routine", "Pilates", "Run club"],
    "Restaurant": ["Hidden gems", "Foodies"],
    "Beauty": ["Morning routine"],
}


def score_place(place: dict, km: float, radius_km: float, brain: s.BrainGraph | None) -> dict:
    labels = {n.label for n in brain.nodes} if brain else set()
    matches = [t for t in CATEGORY_THEMES.get(place["category"], []) if t in labels]
    reasons: list[str] = []
    score = 40
    if matches:
        score += min(30, 10 * len(matches))
        reasons.append(f"{matches[0]} is one of your themes")
    closeness = max(0.0, 1 - km / max(radius_km, 0.1))
    score += round(15 * closeness)
    if km < 1:
        reasons.append("Under 1 km from you")
    rating, reviews = place.get("rating") or 0, place.get("reviews") or 0
    if rating >= 4.6 and reviews >= 200:
        score += 10
        reasons.append(f"Well loved: {rating}★ from {reviews} reviews")
    if not place.get("website"):
        score -= 5
        reasons.append("No website, so contact may be DM only")
    return {"score": max(0, min(100, score)), "reasons": reasons[:3] or ["Within your search radius"], "matches": matches}
