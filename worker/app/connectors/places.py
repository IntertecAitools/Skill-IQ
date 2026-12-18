"""Google Places API (New): Nearby Search and Text Search.

    POST https://places.googleapis.com/v1/places:searchNearby
    POST https://places.googleapis.com/v1/places:searchText
    headers: X-Goog-Api-Key, X-Goog-FieldMask

With no GOOGLE_PLACES_API_KEY this returns stub places around the centre, so the
lead flow works end to end in dev.

Legal notes:
- Never scrape Google Maps; use only this API, within Google's terms. Places
  content may be cached only as Google allows (place_id indefinitely; other
  fields refreshed, not stored long-term). We keep place_id + what the lead
  needs and refresh on each search.
- Store business data only. The street address is never sent to the UI.
- Show Google attribution wherever Places data is displayed.
"""
from __future__ import annotations

import hashlib
import math
from dataclasses import asdict, dataclass

import httpx

from ..config import get_settings
from ..keys import resolve

BASE = "https://places.googleapis.com/v1"
FIELD_MASK = ",".join([
    "places.id", "places.displayName", "places.primaryType", "places.location", "places.rating",
    "places.userRatingCount", "places.websiteUri", "places.currentOpeningHours.openNow", "places.addressComponents",
])

# UI category -> Places (New) primary types
CATEGORY_TYPES: dict[str, list[str]] = {
    "Café": ["cafe", "coffee_shop", "tea_house"], "Brunch": ["brunch_restaurant", "breakfast_restaurant"],
    "Bakery": ["bakery"], "Fitness": ["gym", "fitness_center", "yoga_studio"], "Restaurant": ["restaurant"],
    "Beauty": ["beauty_salon", "hair_salon", "nail_salon", "spa"],
}
TYPE_CATEGORY = {t: c for c, ts in CATEGORY_TYPES.items() for t in ts}


@dataclass
class Place:
    google_place_id: str
    name: str
    category: str
    lat: float
    lng: float
    rating: float | None = None
    reviews: int | None = None
    website: str | None = None
    hours: str | None = None
    country: str | None = None
    instagram: str | None = None

    def as_dict(self) -> dict:
        return asdict(self)


def _parse(p: dict) -> Place:
    country = next((c.get("shortText") for c in p.get("addressComponents", []) if "country" in c.get("types", [])), None)
    open_now = (p.get("currentOpeningHours") or {}).get("openNow")
    return Place(
        google_place_id=p["id"], name=(p.get("displayName") or {}).get("text", ""),
        category=TYPE_CATEGORY.get(p.get("primaryType", ""), "Other"),
        lat=p["location"]["latitude"], lng=p["location"]["longitude"], rating=p.get("rating"),
        reviews=p.get("userRatingCount"), website=p.get("websiteUri"),
        hours=None if open_now is None else ("Open now" if open_now else "Closed now"), country=country,
    )


def _stub(lat: float, lng: float, radius_km: float, categories: list[str]) -> list[Place]:
    cats = categories or list(CATEGORY_TYPES)
    out = []
    for i in range(12):
        cat = cats[i % len(cats)]
        h = int(hashlib.md5(f"{lat:.3f}{lng:.3f}{i}".encode()).hexdigest(), 16)
        r = radius_km * ((h % 1000) / 1000) * 0.9
        a = (h >> 10) % 360
        dlat = (r / 111.0) * math.cos(math.radians(a))
        dlng = (r / (111.0 * math.cos(math.radians(lat)))) * math.sin(math.radians(a))
        out.append(Place(google_place_id=f"stub-{h % 10**8}", name=f"Sample {cat} #{i + 1}", category=cat,
                         lat=lat + dlat, lng=lng + dlng, rating=round(4 + (h % 9) / 10, 1), reviews=50 + h % 900,
                         hours="Open now", country="US"))
    return out


def is_stub() -> bool:
    return not resolve("google_places", get_settings().google_places_api_key)


def nearby(lat: float, lng: float, radius_km: float, categories: list[str], max_results: int = 20) -> list[Place]:
    key = resolve("google_places", get_settings().google_places_api_key)
    if not key:
        return _stub(lat, lng, radius_km, categories)
    types = [t for c in (categories or CATEGORY_TYPES) for t in CATEGORY_TYPES.get(c, [])]
    body = {"includedTypes": types, "maxResultCount": min(max_results, 20),
            "locationRestriction": {"circle": {"center": {"latitude": lat, "longitude": lng}, "radius": radius_km * 1000}}}
    r = httpx.post(f"{BASE}/places:searchNearby", json=body, timeout=20,
                   headers={"X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELD_MASK})
    r.raise_for_status()
    return [_parse(p) for p in r.json().get("places", [])]


def text_search(query: str, lat: float, lng: float, radius_km: float, max_results: int = 20) -> list[Place]:
    key = resolve("google_places", get_settings().google_places_api_key)
    if not key:
        return _stub(lat, lng, radius_km, [])
    body = {"textQuery": query, "pageSize": min(max_results, 20),
            "locationBias": {"circle": {"center": {"latitude": lat, "longitude": lng}, "radius": radius_km * 1000}}}
    r = httpx.post(f"{BASE}/places:searchText", json=body, timeout=20,
                   headers={"X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELD_MASK + ",nextPageToken"})
    r.raise_for_status()
    return [_parse(p) for p in r.json().get("places", [])]
