/* Mock data for the front-end build. Shapes mirror the planned Postgres tables
   (see db/migrations) so swapping to the API later is a data-layer change only. */
import type { BrandKey } from "./brands";

export type LeadStatus = "new" | "planned" | "drafted" | "sent" | "opened" | "replied" | "won" | "lost" | "bounced";
export type SourceStatus = "done" | "running" | "queued" | "action";

export const statusLabel: Record<LeadStatus | SourceStatus, string> = {
  new: "New", planned: "Planned", drafted: "Draft ready", sent: "Sent", opened: "Opened", replied: "Replied",
  won: "Won", lost: "Lost", bounced: "Bounced", done: "Read", running: "Running", queued: "Queued", action: "Needs sign-in",
};

/** The inbox the creator chose for first-touch emails. Drives the email logo across Outreach (Gmail or Outlook). */
export const sendingProvider: BrandKey = "gmail";

export const creator = {
  name: "Maya Rao", first: "Maya", initials: "MR", handle: "@mayaeats.oak", city: "Oakland, CA", studio: "mayaeats studio",
  plan: "Creator", searchesUsed: 34, searchesCap: 50,
};

export const running = [
  { label: "Transcribing YouTube videos", meta: "yt-dlp · 42 of 58", pct: 72, brand: "youtube" as BrandKey },
  { label: "Lead search · cafés & bakeries, 3 km", meta: "Google Places · 64 found", pct: 88, brand: "places" as BrandKey },
  { label: "Checking email addresses", meta: "21 of 30 verified", pct: 70, brand: "gmail" as BrandKey },
];

export type Period = "today" | "week" | "month";
export const periodStats: Record<Period, { label: string; value: string; note: string; brand: BrandKey }[]> = {
  today: [
    { label: "Emails sent", value: "4", note: "+1 vs yesterday", brand: "gmail" },
    { label: "Opened", value: "3", note: "75% open rate", brand: "instagram" },
    { label: "Replies", value: "1", note: "Bluebird Coffee Co.", brand: "facebook" },
    { label: "New leads", value: "9", note: "fit above 70", brand: "places" },
  ],
  week: [
    { label: "Emails sent", value: "12", note: "+4 vs last week", brand: "gmail" },
    { label: "Opened", value: "8", note: "67% open rate", brand: "instagram" },
    { label: "Replies", value: "3", note: "25% reply rate", brand: "facebook" },
    { label: "New leads", value: "27", note: "fit above 70", brand: "places" },
  ],
  month: [
    { label: "Emails sent", value: "38", note: "+12 vs November", brand: "gmail" },
    { label: "Opened", value: "23", note: "61% open rate", brand: "instagram" },
    { label: "Replies", value: "7", note: "18% reply rate", brand: "facebook" },
    { label: "Won", value: "$1,150", note: "2 deals", brand: "places" },
  ],
};

export const todo = [
  { t: "Review 12 pitch drafts", due: "Today", href: "/leads" },
  { t: "Follow up with Bluebird Coffee Co.", due: "Today", href: "/outreach" },
  { t: "Connect your X account", due: "This week", href: "/settings" },
  { t: "Upload your 2026 rate card", due: "This week", href: "/upload" },
];

export const platformStats: { brand: BrandKey; followers: string; delta: string; connected: boolean }[] = [
  { brand: "instagram", followers: "24.8K", delta: "+3.1%", connected: true },
  { brand: "tiktok", followers: "11.2K", delta: "+6.4%", connected: true },
  { brand: "youtube", followers: "3.9K", delta: "+1.2%", connected: true },
  { brand: "x", followers: "—", delta: "Not connected", connected: false },
];

/** Sidebar "Connected" bubbles. */
export const connected: { brand: BrandKey; stat: string; connected: boolean }[] = [
  { brand: "instagram", stat: "24.8K", connected: true },
  { brand: "tiktok", stat: "11.2K", connected: true },
  { brand: "youtube", stat: "3.9K", connected: true },
  { brand: "gmail", stat: "38 sent", connected: true },
  { brand: "places", stat: "64 leads", connected: true },
  { brand: "x", stat: "Connect", connected: false },
];

export const sessions = [
  { id: "s1", t: "Brunch spots in Temescal", when: "Today", brand: "places" as BrandKey },
  { id: "s2", t: "Reply to Bluebird with rates", when: "Today", brand: "gmail" as BrandKey },
  { id: "s3", t: "What does my audience save?", when: "Yesterday", brand: "brain" as BrandKey },
  { id: "s4", t: "Gyms with no video content", when: "Mon", brand: "places" as BrandKey },
];

export const ideas = ["Pitch 5 brunch spots in Temescal", "Which gyms near me post no video?", "Turn my latte reel into a café pitch"];

export const trend = {
  labels: ["Oct 6", "13", "20", "27", "Nov 3", "10", "17", "24", "Dec 1", "8", "15", "18"],
  views: [12, 15, 13, 18, 22, 19, 27, 31, 26, 29, 34, 38],
  saves: [5, 6, 7, 6, 9, 11, 10, 13, 15, 14, 17, 19],
};

export const reels = [
  { title: "Latte art in 15 seconds", views: "48.2K", saves: "3.1K", niche: "Coffee", hue: 28, brand: "instagram" as BrandKey },
  { title: "Sweet potato pancakes", views: "36.9K", saves: "4.4K", niche: "Brunch", hue: 12, brand: "tiktok" as BrandKey },
  { title: "Temescal café crawl", views: "29.4K", saves: "2.2K", niche: "Oakland", hue: 160, brand: "instagram" as BrandKey },
  { title: "6am pilates + matcha", views: "21.7K", saves: "1.8K", niche: "Wellness", hue: 95, brand: "youtube" as BrandKey },
];

/* ───────────── context sources ───────────── */
export type Source = { id: string; brand: BrandKey; kind: "profile" | "file" | "reference"; label: string; method: string; meta: string; status: SourceStatus; pct?: number };
export const sources: Source[] = [
  { id: "src1", brand: "instagram", kind: "profile", label: "instagram.com/mayaeats.oak", method: "Agent Reach · Instagram", meta: "312 posts · 148 reels · insights", status: "done" },
  { id: "src2", brand: "youtube", kind: "profile", label: "youtube.com/@mayaeats", method: "Agent Reach · yt-dlp transcripts", meta: "42 of 58 videos", status: "running", pct: 72 },
  { id: "src3", brand: "tiktok", kind: "profile", label: "tiktok.com/@mayaeats.oak", method: "yt-dlp · public profile", meta: "96 videos · captions", status: "done" },
  { id: "src4", brand: "x", kind: "profile", label: "x.com/mayaeats", method: "Agent Reach · X", meta: "Sign in to read your posts", status: "action" },
  { id: "src5", brand: "zip", kind: "file", label: "Media kit 2026.zip", method: "Upload", meta: "1 PDF · 3 XLSX · 12 DOCX", status: "done" },
  { id: "src7", brand: "instagram", kind: "reference", label: "instagram.com/reel/C9x2 · @cafecrawl", method: "yt-dlp · reel", meta: "transcript, caption & hashtags, views & likes", status: "done" },
  { id: "src6", brand: "folder", kind: "file", label: "Brand deals/", method: "Upload", meta: "24 files · contracts, invoices", status: "done" },
];

export const profileConnectors: { brand: BrandKey; via: string }[] = [
  { brand: "instagram", via: "Agent Reach" },
  { brand: "youtube", via: "Agent Reach · yt-dlp" },
  { brand: "tiktok", via: "yt-dlp" },
  { brand: "x", via: "Agent Reach · sign-in" },
  { brand: "linkedin", via: "Agent Reach" },
  { brand: "facebook", via: "Agent Reach" },
];

export const folders: { name: string; n: string; brand: BrandKey }[] = [
  { name: "Context folder", n: "48 files", brand: "folder" },
  { name: "Project folder", n: "112 files", brand: "folder" },
  { name: "Media kit 2026", n: "16 files", brand: "zip" },
  { name: "Brand deals", n: "24 files", brand: "folder" },
];

/** Detect a platform from a pasted link. */
export function detectBrand(url: string): BrandKey {
  const u = url.toLowerCase();
  if (u.includes("instagram")) return "instagram";
  if (u.includes("youtu")) return "youtube";
  if (u.includes("tiktok")) return "tiktok";
  if (u.includes("linkedin")) return "linkedin";
  if (u.includes("facebook")) return "facebook";
  if (/(^|\/\/|\.)x\.com|twitter/.test(u)) return "x";
  return "web";
}
export const methodFor: Partial<Record<BrandKey, string>> = {
  instagram: "Agent Reach · Instagram", youtube: "Agent Reach · yt-dlp transcripts", tiktok: "yt-dlp · public profile",
  linkedin: "Agent Reach · LinkedIn", facebook: "Agent Reach · Facebook", x: "Agent Reach · X", web: "Website crawl",
};

/* ───────────── leads ───────────── */
export type Lead = {
  id: number; name: string; cat: string; dist: string; rating: number; reviews: number; score: number;
  conf: "Verified" | "Likely" | "DM only"; contact: string; ig: string; offer: string; status: LeadStatus;
  reasons: string[]; reel: string; hook: string; lat: number; lng: number; hours: string; matches: string[]; recent: string[];
};
const C0: [number, number] = [37.8337, -122.2633];
export const mapCenter = C0;
type RawLead = Omit<Lead, "lat" | "lng" | "hours" | "matches" | "recent"> & { px: number; py: number };
const raw: RawLead[] = [
  { id: 1, name: "Bluebird Coffee Co.", cat: "Café", dist: "0.6 km", rating: 4.7, reviews: 812, score: 94, conf: "Verified", contact: "hello@bluebird.coffee", ig: "@bluebirdcoffee", offer: "Paid · $400–750", status: "replied", px: 520, py: 222, reasons: ["Posts latte-art photos, no reels in 6 weeks", "Your latte reel beat your average by 2.6×"], reel: "Latte art in 15 seconds", hook: "their new oat-milk cortado" },
  { id: 2, name: "Juniper Brunch House", cat: "Brunch", dist: "0.9 km", rating: 4.6, reviews: 1204, score: 91, conf: "Verified", contact: "events@juniperbrunch.com", ig: "@juniper.brunch", offer: "Paid · $300–500", status: "sent", px: 410, py: 300, reasons: ["Weekend brunch is one of your core themes", "Runs paid ads on Instagram"], reel: "Sweet potato pancakes", hook: "their ricotta pancake stack" },
  { id: 3, name: "Fern & Fig Bakery", cat: "Bakery", dist: "1.2 km", rating: 4.8, reviews: 530, score: 88, conf: "Verified", contact: "orders@fernandfig.co", ig: "@fernandfig", offer: "Won · $400", status: "won", px: 562, py: 332, reasons: ["Bakery collabs perform well for you", "Small business, posts daily"], reel: "Temescal café crawl", hook: "the cardamom bun drop on Saturdays" },
  { id: 4, name: "Temescal Pilates Studio", cat: "Fitness", dist: "1.4 km", rating: 4.9, reviews: 218, score: 83, conf: "Likely", contact: "studio@temescalpilates.com", ig: "@temescalpilates", offer: "Swap likely", status: "drafted", px: 382, py: 182, reasons: ["Morning routine reels match their audience", "No video content on their page"], reel: "6am pilates + matcha", hook: "the 6am reformer class" },
  { id: 5, name: "Lakeshore Bagel Works", cat: "Café", dist: "1.8 km", rating: 4.5, reviews: 961, score: 79, conf: "Likely", contact: "info@lakeshorebagels.com", ig: "@lakeshorebagels", offer: "Gifted likely", status: "planned", px: 432, py: 392, reasons: ["Near Lake Merritt, a place you post often", "Owner replies to comments"], reel: "Temescal café crawl", hook: "the everything-bagel breakfast sandwich" },
  { id: 6, name: "Saltwater Poke", cat: "Restaurant", dist: "2.1 km", rating: 4.4, reviews: 377, score: 72, conf: "DM only", contact: "Instagram DM", ig: "@saltwaterpoke", offer: "Unknown", status: "new", px: 604, py: 200, reasons: ["Food is in your niche", "No email listed — DM draft ready"], reel: "Latte art in 15 seconds", hook: "the new spicy salmon bowl" },
  { id: 7, name: "Piedmont Books & Tea", cat: "Café", dist: "2.4 km", rating: 4.8, reviews: 289, score: 70, conf: "Verified", contact: "hi@piedmontbooks.com", ig: "@piedmontbooksandtea", offer: "Gifted likely", status: "new", px: 522, py: 118, reasons: ["Matcha content fits their menu", "Hosts weekly events"], reel: "6am pilates + matcha", hook: "Sunday poetry nights" },
  { id: 8, name: "Northside Climbing Gym", cat: "Fitness", dist: "2.6 km", rating: 4.6, reviews: 640, score: 64, conf: "Likely", contact: "marketing@northsideclimb.com", ig: "@northsideclimb", offer: "Paid · $250–400", status: "new", px: 332, py: 322, reasons: ["Wellness is a growing theme for you", "Posts only photos"], reel: "6am pilates + matcha", hook: "their new bouldering wall" },
  { id: 9, name: "Golden Hour Salon", cat: "Beauty", dist: "2.8 km", rating: 4.7, reviews: 410, score: 58, conf: "Verified", contact: "book@goldenhoursalon.com", ig: "@goldenhour.salon", offer: "Swap likely", status: "new", px: 622, py: 302, reasons: ["Lifestyle overlap is weak", "High posting frequency"], reel: "Temescal café crawl", hook: "their balayage before-and-afters" },
  { id: 10, name: "Rosa's Taqueria", cat: "Restaurant", dist: "2.9 km", rating: 4.5, reviews: 1530, score: 55, conf: "DM only", contact: "Instagram DM", ig: "@rosastaqueria", offer: "Unknown", status: "new", px: 470, py: 424, reasons: ["Popular, but few posts", "No email listed"], reel: "Sweet potato pancakes", hook: "Taco Tuesday" },
];
const byCat: Record<string, string[]> = {
  Café: ["Latte art", "Café tours", "Oat milk"], Brunch: ["Weekend brunch", "Sweet potato pancakes", "Brunch spots ranked"],
  Bakery: ["Bakery collabs", "Small business", "Coffee & pastry"], Fitness: ["Morning routine", "Pilates", "Run club"],
  Restaurant: ["Hidden gems", "Foodies", "Weekend guide"], Beauty: ["Morning routine", "Women 25–34", "Weekend guide"],
};
export const leads: Lead[] = raw.map(({ px, py, ...rest }, i) => {
  return {
    ...rest,
    lat: C0[0] - (py - 270) * 0.00012,
    lng: C0[1] + (px - 470) * 0.00015,
    hours: i % 3 ? "Open · closes 6 pm" : "Open · closes 3 pm",
    matches: byCat[rest.cat] ?? ["Foodies"],
    recent: [`Posted about ${rest.hook} · 4 days ago`, rest.reasons[0]],
  };
});

export function pitchFor(l: Lead) {
  const reel = reels.find((r) => r.title === l.reel);
  return {
    subject: `${l.hook.charAt(0).toUpperCase() + l.hook.slice(1)}, in 15 seconds`,
    body: `Hi ${l.name} team,\n\nI'm ${creator.first}, a food creator in Oakland (${creator.handle}). I keep coming back for ${l.hook}, and it would make a great short video.\n\nMy reel "${l.reel}" reached ${reel?.views ?? "30K"} views with ${reel?.saves ?? "2K"} saves, mostly from people within 10 km.\n\nWould you be open to a trial video? Happy to start with a swap and talk about a monthly package after.\n\n${creator.first}`,
  };
}

/* ───────────── outreach ───────────── */
export type Thread = { lead: string; subject: string; via: "Gmail"; status: LeadStatus; sent: string; last: string; next: string };
export const outreachKpis = [
  { label: "Sent", value: "38", note: "+12 this week", brand: "gmail" as BrandKey },
  { label: "Opened", value: "61%", note: "23 of 38", brand: "instagram" as BrandKey },
  { label: "Replied", value: "7", note: "18% reply rate", brand: "facebook" as BrandKey },
  { label: "Won", value: "$1,150", note: "2 deals", brand: "places" as BrandKey },
];
export const threads: Thread[] = [
  { lead: "Bluebird Coffee Co.", subject: "Your oat-milk cortado, in 15 seconds", via: "Gmail", status: "replied", sent: "Dec 12", last: "Replied 2h ago", next: "Send rate card" },
  { lead: "Fern & Fig Bakery", subject: "Cardamom bun Saturdays — a reel idea", via: "Gmail", status: "won", sent: "Dec 8", last: "Deal agreed Dec 14", next: "Shoot Dec 20" },
  { lead: "Juniper Brunch House", subject: "A 15s reel for the ricotta stack", via: "Gmail", status: "opened", sent: "Dec 15", last: "Opened 3×", next: "Follow-up in 2 days" },
  { lead: "Temescal Pilates Studio", subject: "The 6am reformer class, on video", via: "Gmail", status: "sent", sent: "Dec 16", last: "Sent", next: "Follow-up in 4 days" },
  { lead: "Lakeshore Bagel Works", subject: "Breakfast sandwich reel?", via: "Gmail", status: "opened", sent: "Dec 13", last: "Opened 1×", next: "Follow-up due today" },
  { lead: "Uptown Juice Bar", subject: "A trial video, on me", via: "Gmail", status: "lost", sent: "Dec 2", last: "Declined Dec 9", next: "—" },
  { lead: "Cask & Crumb", subject: "Your sourdough, slowed down", via: "Gmail", status: "bounced", sent: "Dec 11", last: "Bounced", next: "Find new contact" },
];

/* ───────────── plans (placeholder prices; BRD leaves pricing open) ───────────── */
export const plans = [
  { name: "Free", who: "Try it on your own content", m: 0, y: 0, cta: "Start for free", unit: "5 lead searches a month", feats: ["1 connected profile", "Brain up to 100 files", "20 pitch drafts", "Send from your Gmail", "Community support"], ai: false, pop: false },
  { name: "Creator", who: "For creators pitching every week", m: 19, y: 15, cta: "Try 14 days free", unit: "50 lead searches a month", feats: ["5 connected profiles", "Brain up to 2,000 files", "40 emails a day", "Follow-ups & reply tracking", "Email support"], ai: true, pop: false },
  { name: "Pro", who: "For full-time creators", m: 39, y: 29, cta: "Try 14 days free", unit: "200 lead searches a month", feats: ["Unlimited profiles", "Unlimited brain", "2 sending inboxes", "Rate guidance & deal tracking", "Priority support"], ai: true, pop: true },
  { name: "Studio", who: "For agencies and teams", m: 99, y: 69, cta: "Get started", unit: "1,000 lead searches a month", feats: ["5 seats", "Shared leads & brains", "5 sending inboxes", "Team inbox & assignments", "Priority support"], ai: true, pop: false },
];

/* ───────────── chat ───────────── */
export const models = [
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", note: "Best for pitches & answers", default: true },
  { id: "claude-opus-5-5", name: "Claude Opus 5.5", note: "Deepest reasoning" },
  { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", note: "Fastest · bulk tagging" },
];

export function mockReply(q: string): string {
  const s = q.toLowerCase();
  if (/lead|place|find|pitch|spot|gym|café|cafe|brunch|near/.test(s))
    return "I found **64 places** within 3 km of Temescal. The best three fits are **Bluebird Coffee Co.** (94), **Juniper Brunch House** (91) and **Fern & Fig Bakery** (88). Bluebird already replied, so I'd start with Juniper. Its pitch draft is ready.";
  if (/brain|learn|niche|audience|about me/.test(s))
    return "Your brain has **214 ideas** in 7 themes. You're mainly a **coffee and brunch creator rooted in Oakland**. Your audience saves more than it likes, and they keep asking “where is this?”, so local guides work best for you.";
  if (/reply|email|outreach|follow/.test(s))
    return "**Bluebird Coffee Co.** asked for your rates two hours ago. Two follow-ups are due today: Lakeshore Bagel Works and Juniper Brunch House. Want me to draft all three?";
  if (/upload|context|folder|file/.test(s))
    return "You have **6 sources** connected and **487 files** read. YouTube transcripts are 72% done. X still needs you to sign in.";
  return "Got it. I can find places to pitch, write and send pitches from your Gmail, track replies, or tell you what your brain has learned. What should we start with?";
}
