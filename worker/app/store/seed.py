"""Seed data ported from src/lib/mock.ts. Used by the in-memory store so the API
returns the same content the front end already renders."""
from __future__ import annotations

CREATOR = dict(name="Maya Rao", first="Maya", initials="MR", handle="@mayaeats.oak", city="Oakland, CA",
               studio="mayaeats studio", plan="Creator", searches_used=34, searches_cap=50)
CREATOR_COUNTRY = "US"
MAP_CENTER = (37.8337, -122.2633)

RUNNING = [
    dict(kind="transcribe_video", label="Transcribing YouTube videos", meta="yt-dlp · 42 of 58", pct=72, brand="youtube", state="running"),
    dict(kind="lead_search", label="Lead search · cafés & bakeries, 3 km", meta="Google Places · 64 found", pct=88, brand="places", state="running"),
    dict(kind="verify_emails", label="Checking email addresses", meta="21 of 30 verified", pct=70, brand="gmail", state="running"),
]

SOURCES = [
    dict(id="src1", brand="instagram", kind="profile", label="instagram.com/mayaeats.oak", method="Agent Reach · Instagram", meta="312 posts · 148 reels · insights", status="done"),
    dict(id="src2", brand="youtube", kind="profile", label="youtube.com/@mayaeats", method="Agent Reach · yt-dlp transcripts", meta="42 of 58 videos", status="running", pct=72),
    dict(id="src3", brand="tiktok", kind="profile", label="tiktok.com/@mayaeats.oak", method="yt-dlp · public profile", meta="96 videos · captions", status="done"),
    dict(id="src4", brand="x", kind="profile", label="x.com/mayaeats", method="Agent Reach · X", meta="Sign in to read your posts", status="action"),
    dict(id="src5", brand="zip", kind="file", label="Media kit 2026.zip", method="Upload", meta="1 PDF · 3 XLSX · 12 DOCX", status="done"),
    dict(id="src6", brand="folder", kind="file", label="Brand deals/", method="Upload", meta="24 files · contracts, invoices", status="done"),
]

METHOD_FOR = {
    "instagram": "Agent Reach · Instagram", "youtube": "Agent Reach · yt-dlp transcripts", "tiktok": "yt-dlp · public profile",
    "linkedin": "Agent Reach · LinkedIn", "facebook": "Agent Reach · Facebook", "x": "Agent Reach · X",
    "reddit": "Agent Reach · Reddit", "github": "Agent Reach · GitHub", "web": "Website crawl",
}

REELS = {
    "Latte art in 15 seconds": ("48.2K", "3.1K"), "Sweet potato pancakes": ("36.9K", "4.4K"),
    "Temescal café crawl": ("29.4K", "2.2K"), "6am pilates + matcha": ("21.7K", "1.8K"),
}

_RAW_LEADS = [
    (1, "Bluebird Coffee Co.", "Café", 4.7, 812, 94, "Verified", "hello@bluebird.coffee", "@bluebirdcoffee", "Paid · $400–750", "replied", 520, 222, ["Posts latte-art photos, no reels in 6 weeks", "Your latte reel beat your average by 2.6×"], "Latte art in 15 seconds", "their new oat-milk cortado"),
    (2, "Juniper Brunch House", "Brunch", 4.6, 1204, 91, "Verified", "events@juniperbrunch.com", "@juniper.brunch", "Paid · $300–500", "sent", 410, 300, ["Weekend brunch is one of your core themes", "Runs paid ads on Instagram"], "Sweet potato pancakes", "their ricotta pancake stack"),
    (3, "Fern & Fig Bakery", "Bakery", 4.8, 530, 88, "Verified", "orders@fernandfig.co", "@fernandfig", "Won · $400", "won", 562, 332, ["Bakery collabs perform well for you", "Small business, posts daily"], "Temescal café crawl", "the cardamom bun drop on Saturdays"),
    (4, "Temescal Pilates Studio", "Fitness", 4.9, 218, 83, "Likely", "studio@temescalpilates.com", "@temescalpilates", "Swap likely", "drafted", 382, 182, ["Morning routine reels match their audience", "No video content on their page"], "6am pilates + matcha", "the 6am reformer class"),
    (5, "Lakeshore Bagel Works", "Café", 4.5, 961, 79, "Likely", "info@lakeshorebagels.com", "@lakeshorebagels", "Gifted likely", "planned", 432, 392, ["Near Lake Merritt, a place you post often", "Owner replies to comments"], "Temescal café crawl", "the everything-bagel breakfast sandwich"),
    (6, "Saltwater Poke", "Restaurant", 4.4, 377, 72, "DM only", "Instagram DM", "@saltwaterpoke", "Unknown", "new", 604, 200, ["Food is in your niche", "No email listed — DM draft ready"], "Latte art in 15 seconds", "the new spicy salmon bowl"),
    (7, "Piedmont Books & Tea", "Café", 4.8, 289, 70, "Verified", "hi@piedmontbooks.com", "@piedmontbooksandtea", "Gifted likely", "new", 522, 118, ["Matcha content fits their menu", "Hosts weekly events"], "6am pilates + matcha", "Sunday poetry nights"),
    (8, "Northside Climbing Gym", "Fitness", 4.6, 640, 64, "Likely", "marketing@northsideclimb.com", "@northsideclimb", "Paid · $250–400", "new", 332, 322, ["Wellness is a growing theme for you", "Posts only photos"], "6am pilates + matcha", "their new bouldering wall"),
    (9, "Golden Hour Salon", "Beauty", 4.7, 410, 58, "Verified", "book@goldenhoursalon.com", "@goldenhour.salon", "Swap likely", "new", 622, 302, ["Lifestyle overlap is weak", "High posting frequency"], "Temescal café crawl", "their balayage before-and-afters"),
    (10, "Rosa's Taqueria", "Restaurant", 4.5, 1530, 55, "DM only", "Instagram DM", "@rosastaqueria", "Unknown", "new", 470, 424, ["Popular, but few posts", "No email listed"], "Sweet potato pancakes", "Taco Tuesday"),
]
_BY_CAT = {
    "Café": ["Latte art", "Café tours", "Oat milk"], "Brunch": ["Weekend brunch", "Sweet potato pancakes", "Brunch spots ranked"],
    "Bakery": ["Bakery collabs", "Small business", "Coffee & pastry"], "Fitness": ["Morning routine", "Pilates", "Run club"],
    "Restaurant": ["Hidden gems", "Foodies", "Weekend guide"], "Beauty": ["Morning routine", "Women 25–34", "Weekend guide"],
}


def leads() -> list[dict]:
    c0 = MAP_CENTER
    out = []
    for i, (id_, name, cat, rating, reviews, score, conf, contact, ig, offer, status, px, py, reasons, reel, hook) in enumerate(_RAW_LEADS):
        out.append(dict(
            id=id_, name=name, cat=cat, rating=rating, reviews=reviews, score=score, conf=conf, contact=contact, ig=ig,
            offer=offer, status=status, reasons=reasons, reel=reel, hook=hook,
            lat=c0[0] - (py - 270) * 0.00012, lng=c0[1] + (px - 470) * 0.00015,
            hours="Open · closes 6 pm" if i % 3 else "Open · closes 3 pm",
            matches=_BY_CAT.get(cat, ["Foodies"]),
            recent=[f"Posted about {hook} · 4 days ago", reasons[0]],
            dist="",  # computed per search from the centre
        ))
    return out


OUTREACH_KPIS = [
    dict(label="Sent", value="38", note="+12 this week", brand="gmail"),
    dict(label="Opened", value="61%", note="23 of 38", brand="instagram"),
    dict(label="Replied", value="7", note="18% reply rate", brand="facebook"),
    dict(label="Won", value="$1,150", note="2 deals", brand="places"),
]
THREADS = [
    dict(lead="Bluebird Coffee Co.", subject="Your oat-milk cortado, in 15 seconds", via="Gmail", status="replied", sent="Dec 12", last="Replied 2h ago", next="Send rate card"),
    dict(lead="Fern & Fig Bakery", subject="Cardamom bun Saturdays — a reel idea", via="Gmail", status="won", sent="Dec 8", last="Deal agreed Dec 14", next="Shoot Dec 20"),
    dict(lead="Juniper Brunch House", subject="A 15s reel for the ricotta stack", via="Gmail", status="opened", sent="Dec 15", last="Opened 3×", next="Follow-up in 2 days"),
    dict(lead="Temescal Pilates Studio", subject="The 6am reformer class, on video", via="Gmail", status="sent", sent="Dec 16", last="Sent", next="Follow-up in 4 days"),
    dict(lead="Lakeshore Bagel Works", subject="Breakfast sandwich reel?", via="Gmail", status="opened", sent="Dec 13", last="Opened 1×", next="Follow-up due today"),
    dict(lead="Uptown Juice Bar", subject="A trial video, on me", via="Gmail", status="lost", sent="Dec 2", last="Declined Dec 9", next="—"),
    dict(lead="Cask & Crumb", subject="Your sourdough, slowed down", via="Gmail", status="bounced", sent="Dec 11", last="Bounced", next="Find new contact"),
]

CONNECTIONS = [
    dict(brand="instagram", account="@mayaeats.oak", via="Agent Reach", state="connected", stat="24.8K"),
    dict(brand="tiktok", account="@mayaeats.oak", via="yt-dlp", state="connected", stat="11.2K"),
    dict(brand="youtube", account="@mayaeats", via="Agent Reach · yt-dlp", state="connected", stat="3.9K"),
    dict(brand="gmail", account="maya@mayaeats.studio", via="OAuth", state="connected", stat="38 sent"),
    dict(brand="places", account=None, via="API key", state="connected", stat="64 leads"),
    dict(brand="x", account=None, via="Agent Reach · sign-in", state="needs_signin", stat="Connect",
         hint="Run `agent-reach login twitter` yourself; SkillIQ never signs in for you."),
    dict(brand="linkedin", account=None, via="Agent Reach", state="disconnected", stat=None),
    dict(brand="facebook", account=None, via="Agent Reach", state="disconnected", stat=None),
    dict(brand="outlook", account=None, via="OAuth", state="disconnected", stat=None),
]

SESSIONS = [
    dict(id="s1", t="Brunch spots in Temescal", when="Today", brand="places"),
    dict(id="s2", t="Reply to Bluebird with rates", when="Today", brand="gmail"),
    dict(id="s3", t="What does my audience save?", when="Yesterday", brand="brain"),
    dict(id="s4", t="Gyms with no video content", when="Mon", brand="places"),
]

MODELS = [
    dict(id="claude-sonnet-5-5", name="Claude Sonnet 5.5", note="Best for pitches & answers", default=True),
    dict(id="claude-opus-5-5", name="Claude Opus 5.5", note="Deepest reasoning"),
    dict(id="claude-haiku-5-5", name="Claude Haiku 5.5", note="Fastest · bulk tagging"),
]
VOICES = [
    dict(id="dictate", name="Dictate", note="Speech to text into the composer"),
    dict(id="conversation", name="Voice conversation", note="Talk it through, hands-free"),
    dict(id="read-aloud", name="Read replies aloud", note="Plays each answer"),
]

# Brain: same graph as design-concepts/assets/mock.js
GROUPS = [("Coffee & cafés", 31), ("Brunch recipes", 22), ("Oakland local", 19), ("Wellness", 15), ("Short-form craft", 13)]
_NODES = [
    ("Latte art", 0, True), ("Espresso", 0, False), ("Oat milk", 0, False), ("Pour-over", 0, False), ("Café tours", 0, False), ("Cold brew", 0, False), ("Bakery collabs", 0, False),
    ("Weekend brunch", 1, True), ("Sweet potato pancakes", 1, False), ("Shakshuka", 1, False), ("Mimosa bar", 1, False), ("Brunch spots ranked", 1, False), ("Avocado toast", 1, False),
    ("Temescal", 2, True), ("Lake Merritt", 2, False), ("Rockridge", 2, False), ("Uptown", 2, False), ("Farmers market", 2, False), ("Small business", 2, False),
    ("Morning routine", 3, True), ("Pilates", 3, False), ("Matcha", 3, False), ("Meal prep", 3, False), ("Run club", 3, False),
    ("15s reels", 4, True), ("Trending audio", 4, False), ("Voiceover", 4, False), ("B-roll", 4, False), ("Hooks", 4, False), ("Captions", 4, False),
]
_LINKS = [
    ("Latte art", "Espresso"), ("Latte art", "Oat milk"), ("Latte art", "Pour-over"), ("Latte art", "Café tours"), ("Latte art", "Cold brew"), ("Latte art", "Bakery collabs"), ("Espresso", "Pour-over"),
    ("Weekend brunch", "Sweet potato pancakes"), ("Weekend brunch", "Shakshuka"), ("Weekend brunch", "Mimosa bar"), ("Weekend brunch", "Brunch spots ranked"), ("Weekend brunch", "Avocado toast"), ("Shakshuka", "Avocado toast"),
    ("Temescal", "Lake Merritt"), ("Temescal", "Rockridge"), ("Temescal", "Uptown"), ("Temescal", "Farmers market"), ("Temescal", "Small business"),
    ("Morning routine", "Pilates"), ("Morning routine", "Matcha"), ("Morning routine", "Meal prep"), ("Morning routine", "Run club"),
    ("15s reels", "Trending audio"), ("15s reels", "Voiceover"), ("15s reels", "B-roll"), ("15s reels", "Hooks"), ("15s reels", "Captions"), ("Hooks", "Captions"),
    ("Latte art", "15s reels"), ("Café tours", "Temescal"), ("Bakery collabs", "Small business"), ("Weekend brunch", "Lake Merritt"), ("Matcha", "Oat milk"),
]


def brain() -> dict:
    deg: dict[str, int] = {}
    for a, b in _LINKS:
        deg[a] = deg.get(a, 0) + 1
        deg[b] = deg.get(b, 0) + 1
    return dict(
        stats=dict(nodes=214, edges=536, communities=5, built="2 hours ago", files=487),
        groups=[dict(name=n, share=s) for n, s in GROUPS],
        nodes=[dict(id=n, label=n, g=g, god=god, degree=deg.get(n, 0)) for n, g, god in _NODES],
        links=[dict(source=a, target=b) for a, b in _LINKS],
    )
