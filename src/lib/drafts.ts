/* Outreach drafts, templates and plan. Mock data derived from the shared leads. Front end only. */
import { creator, leads, reels, threads, type Lead } from "./mock";
import { inboxHealth } from "./outreach";

export type Channel = "email" | "dm";
export type Tone = "Friendly" | "Warm" | "Direct";
export const tones: Tone[] = ["Friendly", "Warm", "Direct"];

export type Draft = {
  id: string;
  name: string;
  initials: string;
  cat: string;
  ig: string;
  to: string;
  line: string;
  match: number;
  reach: number;
  reachNote: string;
  channel: Channel;
  hook: string;
  reel: string;
  subject: string;
  body: string;
  template: string;
  tone: Tone;
  fresh?: boolean;
  sent?: "sent" | "opened";
};

/* ── Helpers ─────────────────────────────────────────── */
export const initialsOf = (name: string) =>
  name
    .replace(/&/g, "")
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

/** How likely we can actually reach them: verified address and a paid budget is best, DM only is weakest. */
export function reachFor(conf: Lead["conf"], offer: string): { reach: number; note: string } {
  const base = conf === "Verified" ? 82 : conf === "Likely" ? 66 : 48;
  const bonus = /paid/i.test(offer) ? 10 : /gifted|swap/i.test(offer) ? 4 : 0;
  const note = conf === "DM only" ? "DM only · no email listed" : `${conf} email${bonus >= 10 ? " · has a budget" : bonus ? " · open to swaps" : ""}`;
  return { reach: Math.min(96, base + bonus), note };
}

export const reelViews = (title: string) => reels.find((r) => r.title === title)?.views ?? "30K";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* ── Templates ───────────────────────────────────────── */
export type Template = { id: string; name: string; channel: Channel; subject?: string; body: string; uses: number; reply: number };

export const templates: Template[] = [
  {
    id: "first", name: "First touch", channel: "email", subject: "{hook}, in 15 seconds", uses: 38, reply: 18,
    body: "Hi {business} team,\n\nI'm {first_name}, a food creator in Oakland. I keep coming back for {hook}, and it would make a great short video.\n\nMy reel \"{reel}\" reached {views} views, mostly from people within 10 km.\n\nWould you be open to a trial video?\n\n{first_name}",
  },
  {
    id: "fu1", name: "Follow-up 1", channel: "email", subject: "Re: {hook}", uses: 14, reply: 22,
    body: "Hi {business} team,\n\nJust bumping this up in case it got buried. Still keen to film {hook}. Here's the reel I mentioned: \"{reel}\" ({views} views).\n\nHappy to work around your schedule.\n\n{first_name}",
  },
  {
    id: "fu2", name: "Follow-up 2", channel: "email", subject: "Last one from me", uses: 6, reply: 9,
    body: "Hi {business} team,\n\nLast note from me. If a video of {hook} isn't a fit right now, no worries at all. The offer stays open.\n\n{first_name}",
  },
  {
    id: "rate", name: "Rate card reply", channel: "email", subject: "Rates for {business}", uses: 4, reply: 50,
    body: "Hi {business} team,\n\nThanks for coming back so quickly. One 15s reel is $400, two are $750, with 30 days of usage rights. \"{reel}\" ({views} views) is a good guide to the style.\n\nWhen would suit you to shoot?\n\n{first_name}",
  },
  {
    id: "swap", name: "Gifted-swap offer", channel: "email", subject: "A swap idea for {business}", uses: 9, reply: 27,
    body: "Hi {business} team,\n\nWould you be up for a swap? I film {hook} as a 15s reel for my audience, and you cover the meal. If it lands, we can talk about a monthly package.\n\n{first_name}",
  },
  {
    id: "dm-intro", name: "Quick intro", channel: "dm", uses: 21, reply: 24,
    body: "Hey {business}! {first_name} here, Oakland food creator. Been craving {hook} and think it'd make a great 15s reel. Open to a quick collab?",
  },
  {
    id: "dm-reel", name: "Reel share", channel: "dm", uses: 12, reply: 31,
    body: "Hi {business}! Loved {hook}. My \"{reel}\" reel did {views} views, mostly locals. Want me to do one for you?",
  },
  {
    id: "dm-fu", name: "Follow-up", channel: "dm", uses: 7, reply: 15,
    body: "Hey again! Just checking you saw my note about {hook}. Happy to send a few ideas.",
  },
];

export const VARS = ["{business}", "{hook}", "{reel}", "{views}", "{first_name}"] as const;

export function fill(text: string, d: { name: string; hook: string; reel: string }) {
  return text
    .replace(/\{business\}/g, d.name)
    .replace(/\{hook\}/g, d.hook)
    .replace(/\{reel\}/g, d.reel || "Temescal café crawl")
    .replace(/\{views\}/g, reelViews(d.reel))
    .replace(/\{first_name\}/g, creator.first);
}

const toneOpen: Record<Tone, string> = { Friendly: "", Warm: "Hope your week's going well! ", Direct: "" };

/** Rebuild a draft's copy from a template and tone. */
export function compose(d: Pick<Draft, "name" | "hook" | "reel" | "channel">, templateId: string, tone: Tone, list: Template[] = templates) {
  const t = list.find((x) => x.id === templateId) ?? list.find((x) => x.channel === d.channel) ?? templates[0];
  let body = fill(t.body, d);
  if (tone === "Warm") body = body.replace(/\n\n/, `\n\n${toneOpen.Warm}`);
  if (tone === "Direct") body = body.replace(/ Happy to [^.]*\./g, "").replace(/ no worries at all\./, "");
  if (d.channel === "dm" && tone === "Warm") body = body.replace(/^Hey /, "Hi there, ");
  const subject = t.subject ? cap(fill(t.subject, d)) : "";
  return { subject, body, template: t.id };
}

/* ── Drafts ──────────────────────────────────────────── */
function fromLead(l: Lead, channel: Channel, opts: Partial<Draft> = {}): Draft {
  const { reach, note } = reachFor(channel === "dm" && l.conf !== "DM only" ? "Likely" : l.conf, l.offer);
  const base = { name: l.name, hook: l.hook, reel: l.reel, channel };
  const c = compose(base, channel === "email" ? "first" : "dm-reel", "Friendly");
  return {
    id: `d${l.id}`, name: l.name, initials: initialsOf(l.name), cat: l.cat, ig: l.ig,
    to: channel === "email" ? l.contact : l.ig, line: l.reasons[0], match: l.score, reach, reachNote: channel === "dm" && l.conf !== "DM only" ? "Instagram-first · replies to DMs" : note,
    channel, hook: l.hook, reel: l.reel, subject: c.subject, body: c.body, template: c.template, tone: "Friendly", ...opts,
  };
}

type Extra = { id: string; name: string; cat: string; ig: string; to: string; line: string; match: number; conf: Lead["conf"]; offer: string; hook: string; reel: string; channel: Channel };
function fromExtra(e: Extra, opts: Partial<Draft> = {}): Draft {
  const { reach, note } = reachFor(e.conf, e.offer);
  const c = compose(e, e.channel === "email" ? "first" : "dm-intro", "Friendly");
  return { id: e.id, name: e.name, initials: initialsOf(e.name), cat: e.cat, ig: e.ig, to: e.to, line: e.line, match: e.match, reach, reachNote: note, channel: e.channel, hook: e.hook, reel: e.reel, subject: c.subject, body: c.body, template: c.template, tone: "Friendly", ...opts };
}

const L = (id: number) => leads.find((l) => l.id === id)!;

const extras: Extra[] = [
  { id: "x1", name: "Mirador Matcha Bar", cat: "Café", ig: "@miradormatcha", to: "hello@miradormatcha.com", line: "Matcha menu, posts daily, no video yet", match: 86, conf: "Verified", offer: "Paid · $300–450", hook: "the hojicha latte", reel: "6am pilates + matcha", channel: "email" },
  { id: "x2", name: "Little Plum Dumplings", cat: "Restaurant", ig: "@littleplum.oak", to: "@littleplum.oak", line: "Hidden gem your audience keeps asking about", match: 77, conf: "DM only", offer: "Unknown", hook: "the pork and chive dumplings", reel: "", channel: "dm" },
];

const scanExtras: Extra[] = [
  { id: "x3", name: "Oak & Ember Pizza", cat: "Restaurant", ig: "@oakandember", to: "events@oakandember.com", line: "New wood-fired spot, runs Instagram ads", match: 84, conf: "Verified", offer: "Paid · $350–600", hook: "the hot honey margherita", reel: "Temescal café crawl", channel: "email" },
  { id: "x4", name: "Sunday Crumb Café", cat: "Brunch", ig: "@sundaycrumb", to: "@sundaycrumb", line: "Weekend brunch queue, 12K followers", match: 81, conf: "DM only", offer: "Gifted likely", hook: "the brown butter french toast", reel: "Sweet potato pancakes", channel: "dm" },
  { id: "x5", name: "Temescal Tea Room", cat: "Café", ig: "@temescaltearoom", to: "hi@temescaltearoom.com", line: "Two blocks from your café crawl route", match: 73, conf: "Likely", offer: "Swap likely", hook: "their afternoon tea set", reel: "Temescal café crawl", channel: "email" },
];

/** The 9 drafts waiting today. A few carry issues on purpose so AI review has something to catch. */
export function initialDrafts(): Draft[] {
  const piedmont = fromLead(L(7), "email");
  piedmont.body = piedmont.body.replace(
    "\n\nWould you be open",
    "\n\nI've been filming cafés around Oakland for two years now, and I love spaces that double as community rooms. Your Sunday events feel like exactly the kind of story my audience saves and shares with friends.\n\nWould you be open",
  );
  const northside = fromLead(L(8), "email");
  northside.body = northside.body.replace("a trial video?", "a free trial video? Results guaranteed.");
  const mirador = fromExtra(extras[0]);
  mirador.body = mirador.body.replace("I keep coming back for the hojicha latte, and it would make a great short video.", "I love what you're doing and think we'd make great content together.");
  mirador.subject = "Collab idea";

  return [
    fromLead(L(4), "email"),
    mirador,
    fromLead(L(5), "email"),
    fromLead(L(6), "dm"),
    piedmont,
    northside,
    fromLead(L(9), "dm"),
    fromExtra(extras[1]),
    fromLead(L(10), "dm"),
  ];
}

export function scanDrafts(): Draft[] {
  return scanExtras.map((e) => fromExtra(e, { fresh: true }));
}

/** Sent earlier today (before this session). */
export function sentToday(): Draft[] {
  return [fromLead(L(2), "email", { id: "s2", sent: "opened" })];
}

/* ── AI review ───────────────────────────────────────── */
export type CheckId = "hook" | "reel" | "length" | "spam" | "country" | "contacted";
export type Check = { id: CheckId; label: string; bad: string; ok: boolean; fix?: string };
const SPAM = ["free", "guaranteed", "guarantee", "act now", "100%", "risk-free"];
export const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
export const maxWords = (c: Channel) => (c === "email" ? 90 : 45);

export function reviewDraft(d: Draft): Check[] {
  const text = `${d.subject} ${d.body}`.toLowerCase();
  const spam = SPAM.filter((w) => new RegExp(`\\b${w}(?!\\w)`, "i").test(text));
  const words = wordCount(d.body);
  const over = words - maxWords(d.channel);
  const thread = threads.find((t) => t.lead === d.name);
  return [
    { id: "hook", label: "Personal hook", bad: "No personal hook", ok: d.body.toLowerCase().includes(d.hook.toLowerCase()), fix: `Add their menu item: ${d.hook}` },
    { id: "reel", label: "Reel attached", bad: "No reel attached", ok: !!d.reel, fix: "Attach “Temescal café crawl” (29.4K views)" },
    { id: "length", label: "Length", bad: "Too long", ok: over <= 0, fix: `Shorten by ${Math.ceil(over / 5) * 5} words` },
    { id: "spam", label: "No spam words", bad: "Spam words", ok: spam.length === 0, fix: `Remove “${spam.join("”, “")}”` },
    { id: "country", label: "Country allowed", bad: "Country blocked", ok: true },
    { id: "contacted", label: "Not contacted before", bad: "Already contacted", ok: !thread || d.template === "fu1", fix: `Emailed ${thread?.sent} · switch to Follow-up 1` },
  ];
}

export const passes = (d: Draft) => reviewDraft(d).every((c) => c.ok);

/** Apply every suggested fix to a draft. */
export function applyFixes(d: Draft): Draft {
  let n = { ...d };
  for (const c of reviewDraft(n)) {
    if (c.ok) continue;
    if (c.id === "contacted") n = { ...n, ...compose(n, "fu1", n.tone) };
    if (c.id === "reel") n = { ...n, reel: "Temescal café crawl" };
    if (c.id === "hook") {
      const c2 = compose(n, n.template, n.tone);
      n = { ...n, body: c2.body, subject: c2.subject };
    }
    if (c.id === "spam") n = { ...n, body: n.body.replace(/a free trial video\?/i, "a trial video, on me?").replace(/\s*Results guaranteed\./i, "").replace(/\bfree\b/gi, "on me").replace(/\bguarantee(d)?\b/gi, "") };
    if (c.id === "length") {
      const paras = n.body.split("\n\n");
      while (wordCount(paras.join(" ")) > maxWords(n.channel) && paras.length > 3) paras.splice(paras.length - 3, 1);
      n = { ...n, body: paras.join("\n\n") };
    }
  }
  return n;
}

/* ── Plan ────────────────────────────────────────────── */
export type PlanItem = { id: string; name: string; initials: string; cat: string; date: string; channel: Channel; status: "planned" | "drafted"; group: "week" | "later"; leadId?: number; hook?: string };

export const initialPlan: PlanItem[] = [
  { id: "p5", name: "Lakeshore Bagel Works", initials: "LB", cat: "Café", date: "Fri, Dec 19", channel: "email", status: "drafted", group: "week", leadId: 5 },
  { id: "p4", name: "Temescal Pilates Studio", initials: "TP", cat: "Fitness", date: "Fri, Dec 19", channel: "email", status: "drafted", group: "week", leadId: 4 },
  { id: "p20", name: "Cerulean Coffee Roasters", initials: "CC", cat: "Café", date: "Sat, Dec 20", channel: "email", status: "planned", group: "week", hook: "their single-origin pour-over" },
  { id: "p21", name: "Bao & Broth", initials: "BB", cat: "Restaurant", date: "Sun, Dec 21", channel: "dm", status: "planned", group: "week", hook: "the soup dumplings" },
  { id: "p22", name: "Rockridge Run Club", initials: "RR", cat: "Fitness", date: "Mon, Jan 5", channel: "email", status: "planned", group: "later", hook: "their Saturday 7am group run" },
  { id: "p23", name: "Hazel & Rye Kitchen", initials: "HR", cat: "Brunch", date: "Tue, Jan 6", channel: "email", status: "planned", group: "later", hook: "the chilaquiles brunch plate" },
  { id: "p24", name: "Grand Lake Creamery", initials: "GL", cat: "Dessert", date: "Thu, Jan 8", channel: "dm", status: "planned", group: "later", hook: "the brown sugar ice cream" },
];

const slugOf = (n: string, max: number) => n.toLowerCase().replace(/[^a-z]/g, "").slice(0, max);
const reelForCat: Record<string, string> = { Café: "Latte art in 15 seconds", Brunch: "Sweet potato pancakes", Fitness: "6am pilates + matcha" };

/** A draft for a plan row ("Draft now"). */
export function draftForPlan(p: PlanItem): Draft {
  const l = p.leadId ? leads.find((x) => x.id === p.leadId) : undefined;
  if (l) return { ...fromLead(l, p.channel), id: `d${l.id}-${Date.now().toString(36)}`, fresh: true };
  const ig = `@${slugOf(p.name, 14)}`;
  return fromExtra(
    { id: `x-${p.id}-${Date.now().toString(36)}`, name: p.name, cat: p.cat, ig, to: p.channel === "email" ? `hello@${slugOf(p.name, 12)}.com` : ig, line: "Added to your plan from Leads", match: 74, conf: p.channel === "email" ? "Likely" : "DM only", offer: "Unknown", hook: p.hook ?? "their weekend menu", reel: reelForCat[p.cat] ?? "Temescal café crawl", channel: p.channel },
    { fresh: true },
  );
}

/* ── Today ───────────────────────────────────────────── */
export const sendsLeft = inboxHealth.cap - inboxHealth.sent;
