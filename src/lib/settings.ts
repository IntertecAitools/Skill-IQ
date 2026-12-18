/* Mock data for Settings. Shapes mirror what the API will return later. */
import type { BrandKey } from "./brands";

export type Method = "Agent Reach" | "yt-dlp" | "Official API" | "OAuth";
export type ConnStatus = "connected" | "signin" | "off";

export type SocialAccount = { brand: BrandKey; handle: string; method: Method; status: ConnStatus; synced: string; stat?: string };
export const socialAccounts: SocialAccount[] = [
  { brand: "instagram", handle: "@mayaeats.oak", method: "Agent Reach", status: "connected", synced: "2 min ago", stat: "24.8K followers" },
  { brand: "youtube", handle: "@mayaeats", method: "Agent Reach", status: "connected", synced: "12 min ago", stat: "3.9K subscribers" },
  { brand: "tiktok", handle: "@mayaeats.oak", method: "yt-dlp", status: "connected", synced: "1 h ago", stat: "11.2K followers" },
  { brand: "x", handle: "@mayaeats", method: "Agent Reach", status: "signin", synced: "Never" },
  { brand: "linkedin", handle: "Maya Rao", method: "Agent Reach", status: "off", synced: "—" },
  { brand: "facebook", handle: "mayaeats.oak", method: "Agent Reach", status: "connected", synced: "Yesterday", stat: "6.1K followers" },
  { brand: "threads", handle: "@mayaeats.oak", method: "Agent Reach", status: "off", synced: "—" },
  { brand: "pinterest", handle: "mayaeats", method: "Agent Reach", status: "off", synced: "—" },
  { brand: "reddit", handle: "u/mayaeats", method: "Agent Reach", status: "off", synced: "—" },
];

export type Inbox = { brand: BrandKey; name: string; address?: string; status: ConnStatus; cap?: number; sentToday?: number };
export const inboxes: Inbox[] = [
  { brand: "gmail", name: "Gmail", address: "maya@mayaeats.co", status: "connected", cap: 40, sentToday: 4 },
  { brand: "outlook", name: "Outlook", status: "off" },
];
export const deliverability = [
  { k: "SPF", ok: true, note: "mayaeats.co authorises Google" },
  { k: "DKIM", ok: true, note: "Signed with google._domainkey" },
  { k: "DMARC", ok: true, note: "p=quarantine · reports on" },
];

export type LeadSource = { brand: BrandKey; name: string; note: string; status: ConnStatus; optional?: boolean };
export const leadSources: LeadSource[] = [
  { brand: "places", name: "Google Places", note: "Business search, ratings, hours and websites", status: "connected" },
  { brand: "mapbox", name: "Mapbox", note: "Optional · nicer map tiles and drive-time radius", status: "off", optional: true },
];

export type Category = "Social" | "Email" | "Storage & docs" | "Commerce" | "CRM" | "Other";
export const categories: Category[] = ["Social", "Email", "Storage & docs", "Commerce", "CRM", "Other"];
export type Integration = { brand: BrandKey; name: string; desc: string; cat: Category };
export const catalog: Integration[] = [
  { brand: "drive", name: "Google Drive", desc: "Sync folders straight into your brain", cat: "Storage & docs" },
  { brand: "dropbox", name: "Dropbox", desc: "Read media kits and past briefs", cat: "Storage & docs" },
  { brand: "notion", name: "Notion", desc: "Pull notes, content plans and wikis", cat: "Storage & docs" },
  { brand: "sheets", name: "Google Sheets", desc: "Export leads and import rate sheets", cat: "Storage & docs" },
  { brand: "docs", name: "Google Docs", desc: "Read scripts, briefs and contracts", cat: "Storage & docs" },
  { brand: "outlook", name: "Outlook", desc: "Send pitches from a Microsoft inbox", cat: "Email" },
  { brand: "gmail", name: "Gmail", desc: "Send pitches from your own Gmail", cat: "Email" },
  { brand: "shopify", name: "Shopify", desc: "Find stores and track affiliate sales", cat: "Commerce" },
  { brand: "stripe", name: "Stripe", desc: "Send invoices when a deal is won", cat: "Commerce" },
  { brand: "hubspot", name: "HubSpot", desc: "Sync leads and deal stages to your CRM", cat: "CRM" },
  { brand: "whatsapp", name: "WhatsApp", desc: "Follow up with owners who prefer chat", cat: "Social" },
  { brand: "threads", name: "Threads", desc: "Read your posts and replies", cat: "Social" },
  { brand: "pinterest", name: "Pinterest", desc: "Read pins and boards for your niche", cat: "Social" },
  { brand: "reddit", name: "Reddit", desc: "Watch local subreddits for new spots", cat: "Social" },
  { brand: "github", name: "GitHub", desc: "Back up templates and prompts", cat: "Other" },
  { brand: "supabase", name: "Supabase", desc: "Mirror your data to your own database", cat: "Other" },
];
export const extraConnectedSeed: { brand: BrandKey; name: string; note: string }[] = [
  { brand: "drive", name: "Google Drive", note: "2 folders syncing · maya@mayaeats.co" },
];

export type ApiKey = {
  id: string; brand: BrandKey | "custom"; name: string; purpose: string; key: string; status: "ok" | "unset" | "error";
  usage: string; usagePct?: number; note?: string; baseUrl?: string;
};
export const apiKeys: ApiKey[] = [
  { id: "anthropic", brand: "anthropic", name: "Anthropic", purpose: "Claude writes pitches, answers and tags your brain", key: "sk-ant-api03-Qm7rX2vLp9TnE4wB8kZs0aJd3f9K", status: "ok", usage: "$12.40 of $40 budget", usagePct: 31 },
  { id: "places", brand: "places", name: "Google Places API", purpose: "Finds businesses near your home location", key: "AIzaSyD4-7xk2LpQvW9mN3bT8rYc1eHfJ0uKs6", status: "ok", usage: "1,284 requests", usagePct: 26 },
  { id: "hunter", brand: "hunter", name: "Hunter", purpose: "Finds the right email at each business", key: "b7c1e9f04a2d6385c0e4f7a91b3d58e2c6a0f417", status: "ok", usage: "212 of 500 searches", usagePct: 42 },
  { id: "zerobounce", brand: "zerobounce", name: "ZeroBounce", purpose: "Verifies addresses before anything is sent", key: "zb_3f8a91c2d4e6b07f5a1c9e2d8b4f6a03", status: "ok", usage: "430 of 2,000 credits", usagePct: 22 },
  { id: "resend", brand: "resend", name: "Resend", purpose: "Sends follow-up emails only", key: "re_9KxT4mPq_2vLnB7sWcE5hYdR8aJ3fG1u", status: "ok", usage: "61 of 3,000 emails", usagePct: 2, note: "Cold first emails always go from your own inbox, never from Resend." },
  { id: "ig-graph", brand: "instagram", name: "Instagram Graph API", purpose: "Reads insights for your business account", key: "IGQWRPa8xYk3mN2vB7cL9qT4sW1eR6uJ0hF5dZ", status: "ok", usage: "3,920 calls", usagePct: 13 },
  { id: "mapbox", brand: "mapbox", name: "Mapbox", purpose: "Optional · map tiles and drive-time radius", key: "", status: "unset", usage: "Not used yet" },
];

export const notificationRows = [
  { id: "reply", label: "A business replies", hint: "Straight away, with the thread", email: true, app: true },
  { id: "open", label: "A pitch is opened", hint: "Batched every hour", email: false, app: true },
  { id: "followup", label: "Follow-ups are due", hint: "Each morning at 9 am", email: true, app: true },
  { id: "jobs", label: "A long job finishes", hint: "Transcripts, lead searches, brain updates", email: false, app: true },
  { id: "weekly", label: "Weekly summary", hint: "Mondays · sent, opened, replied, won", email: true, app: false },
  { id: "bounce", label: "An email bounces", hint: "So you can find a new contact", email: true, app: true },
  { id: "product", label: "Product news", hint: "A short note when something new ships", email: false, app: false },
];

export const invoices = [
  { id: "INV-0412", date: "Dec 14, 2026", amount: "$19.00" },
  { id: "INV-0377", date: "Nov 14, 2026", amount: "$19.00" },
  { id: "INV-0341", date: "Oct 14, 2026", amount: "$19.00" },
];

export const timezones = ["America/Los_Angeles (PT)", "America/Denver (MT)", "America/Chicago (CT)", "America/New_York (ET)", "Europe/London (GMT)"];
export const tones = ["Warm", "Short", "Specific", "Playful", "Professional", "Bold"];
