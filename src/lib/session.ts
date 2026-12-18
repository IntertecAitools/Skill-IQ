/* Extra mock data for the chat ("New session") page. */
import type { BrandKey } from "./brands";
import { folders, leads, sessions, sources } from "./mock";

/* ───────────── context the chat can use ───────────── */
export type ContextKind = "source" | "folder" | "theme" | "lead";
export type ContextItem = { id: string; kind: ContextKind; label: string; meta: string; brand: BrandKey };

export const brainThemes: { name: string; ideas: number }[] = [
  { name: "Coffee & cafés", ideas: 46 },
  { name: "Brunch", ideas: 38 },
  { name: "Oakland local", ideas: 34 },
  { name: "Wellness", ideas: 27 },
  { name: "Short-form craft", ideas: 29 },
  { name: "Audience", ideas: 22 },
  { name: "Brand deals", ideas: 18 },
];

export const contextGroups: { kind: ContextKind; title: string; items: ContextItem[] }[] = [
  {
    kind: "source",
    title: "Sources",
    items: sources.map((s) => ({ id: s.id, kind: "source", label: s.label.replace(/^(www\.)?/, ""), meta: s.method, brand: s.brand })),
  },
  {
    kind: "folder",
    title: "Folders",
    items: folders.map((f, i) => ({ id: `f${i}`, kind: "folder", label: f.name, meta: f.n, brand: f.brand })),
  },
  {
    kind: "theme",
    title: "Brain themes",
    items: brainThemes.map((t, i) => ({ id: `t${i}`, kind: "theme", label: t.name, meta: `${t.ideas} ideas`, brand: "brain" })),
  },
  {
    kind: "lead",
    title: "Leads",
    items: [...leads].sort((a, b) => b.score - a.score).slice(0, 5).map((l) => ({ id: `l${l.id}`, kind: "lead", label: l.name, meta: `${l.cat} · fit ${l.score}`, brand: "places" })),
  },
];

/* ───────────── attachments ───────────── */
export type Attachment = { id: string; name: string; size: number; brand: BrandKey; kind: string };

export function brandForFile(name: string, type = ""): { brand: BrandKey; kind: string } {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return { brand: "pdf", kind: "PDF" };
  if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) return { brand: "zip", kind: "ZIP" };
  if (["xlsx", "xls", "csv"].includes(ext)) return { brand: "sheets", kind: ext.toUpperCase() };
  if (["doc", "docx"].includes(ext)) return { brand: "docs", kind: "DOCX" };
  if (type.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp", "heic"].includes(ext)) return { brand: "file", kind: "Image" };
  if (type.startsWith("video/") || ["mp4", "mov", "webm"].includes(ext)) return { brand: "youtube", kind: "Video" };
  if (!ext || ext === name.toLowerCase()) return { brand: "folder", kind: "Folder" };
  return { brand: "file", kind: ext.toUpperCase() };
}

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/* ───────────── messages ───────────── */
export type ChatAction = { label: string; href: string; brand: BrandKey };
export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  attachments?: Attachment[];
  context?: ContextItem[];
  actions?: ChatAction[];
  /** assistant only: thinking → streaming → done */
  phase?: "thinking" | "streaming" | "done";
  /** assistant only: number of tokens revealed while streaming */
  shown?: number;
  model?: string;
};

const A = {
  leads: { label: "Open leads", href: "/leads", brand: "places" },
  outreach: { label: "Outreach", href: "/outreach", brand: "gmail" },
  drafts: { label: "Draft pitches", href: "/outreach?tab=drafts&scan=1", brand: "ai" },
  brain: { label: "Open brain", href: "/brain", brand: "brain" },
  upload: { label: "Upload context", href: "/upload", brand: "folder" },
} satisfies Record<string, ChatAction>;

const LEAD_RE = /lead|place|find|pitch|spot|gym|café|cafe|brunch|near/;
/** Appended to lead-search replies: points at the Draft pitches chip. */
export function draftNudge(q: string) {
  return LEAD_RE.test(q.toLowerCase()) ? " Want me to **draft pitches** for the top fits? They'll be ready to send in Outreach." : "";
}

export function actionsFor(q: string): ChatAction[] {
  const s = q.toLowerCase();
  if (LEAD_RE.test(s)) return [A.drafts, A.leads, A.outreach];
  if (/brain|learn|niche|audience|about me|save/.test(s)) return [A.brain, A.leads];
  if (/reply|email|outreach|follow|rate/.test(s)) return [A.outreach, A.leads];
  if (/upload|context|folder|file/.test(s)) return [A.upload, A.brain];
  return [A.leads, A.outreach];
}

/** Recent sessions from the sidebar, with a short made-up history each. */
const history: Record<string, { role: "user" | "assistant"; text: string }[]> = {
  s1: [
    { role: "user", text: "Find brunch spots in Temescal I could pitch this month." },
    { role: "assistant", text: "I found **18 brunch spots** within 2 km of Temescal. The strongest fit is **Juniper Brunch House** (91): weekend brunch is one of your core themes and they already run paid ads on Instagram. **Lakeshore Bagel Works** (79) is a good second, and the owner replies to comments." },
    { role: "user", text: "Draft a short pitch for Juniper using my pancake reel." },
    { role: "assistant", text: "Done. The pitch opens with **their ricotta pancake stack** and points to your “Sweet potato pancakes” reel (**36.9K views, 4.4K saves**). It offers a paid trial at **$300–500**. The draft is waiting in Outreach for you to check before it goes out." },
  ],
  s2: [
    { role: "user", text: "Bluebird asked for my rates for 2 reels. What should I send?" },
    { role: "assistant", text: "Based on your last two deals and **Bluebird's 812 reviews**, I'd quote **$650 for 2 reels** with usage rights for 30 days. Your latte reel beat your average by **2.6×**, so mention it in the first line." },
    { role: "user", text: "Write the reply, keep it friendly and short." },
    { role: "assistant", text: "Here's the reply: thanks them for the quick answer, quotes **$650 for two 15-second reels**, offers to shoot before the **January menu launch**, and attaches your 2026 media kit. It's saved as a draft on the Bluebird thread." },
  ],
  s3: [
    { role: "user", text: "What does my audience save the most?" },
    { role: "assistant", text: "Your audience saves **local guides** most: “Temescal café crawl” and “brunch spots ranked” have the highest save-to-view rate (**7.5%**). Recipes come second. People keep commenting “where is this?”, so naming the place on screen helps." },
  ],
  s4: [
    { role: "user", text: "Which gyms near me post no video content?" },
    { role: "assistant", text: "Two fitness spots near you post only photos: **Temescal Pilates Studio** (fit 83) and **Northside Climbing Gym** (fit 64). Your “6am pilates + matcha” reel is a natural opener for both." },
    { role: "user", text: "Plan a pitch to the pilates studio." },
    { role: "assistant", text: "Planned. I'll lead with **the 6am reformer class** and suggest a content swap first, then a monthly package. The contact is **likely** rather than verified, so I'll check it before sending." },
  ],
};

export function loadSession(id: string | null): { title: string; when: string; messages: ChatMessage[] } | null {
  if (!id) return null;
  const meta = sessions.find((s) => s.id === id);
  const h = history[id];
  if (!meta || !h) return null;
  let lastQ = "";
  return {
    title: meta.t,
    when: meta.when,
    messages: h.map((m, i) => {
      if (m.role === "user") lastQ = m.text;
      return {
        id: `${id}-${i}`,
        role: m.role,
        text: m.text,
        ...(m.role === "assistant" ? { phase: "done" as const, actions: actionsFor(lastQ), model: "Claude Sonnet 5.5" } : {}),
      };
    }),
  };
}

export function tokenize(text: string) {
  return text.match(/\S+\s*/g) ?? [];
}
