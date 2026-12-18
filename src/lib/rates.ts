/* Mock data for Settings → Rates & packages. Shapes mirror what the API will return later. */

export type TierId = "basic" | "standard" | "premium";
export type Usage = "organic" | "paid30" | "paid90" | "perpetual";
export type AddonId = "raw" | "revision" | "rush";
export type GiftMode = "paid" | "either" | "gifted";

export const usageLabel: Record<Usage, string> = {
  organic: "Organic only",
  paid30: "30-day paid ads",
  paid90: "90-day paid ads",
  perpetual: "Perpetual",
};

export const addonLabel: Record<AddonId, string> = {
  raw: "Raw footage",
  revision: "Extra revision",
  rush: "Rush 48h",
};

export type Addon = { on: boolean; price: number };
export type Tier = {
  id: TierId;
  name: string;
  price: number;
  deliverables: string;
  days: number;
  revisions: number;
  usage: Usage;
  addons: Record<AddonId, Addon>;
};

export type RatesState = {
  tiers: Tier[];
  unit: { reel: number; story: number; ugc: number };
  gift: { mode: GiftMode; minValue: number; cats: string[]; hideGiftedOnly: boolean; offerSwap: boolean };
  retainer: { videos: number; price: number; minMonths: number; suggest: boolean };
  appear: { inPitch: boolean; afterReply: boolean; mediaKit: boolean };
};

export const giftCategories = ["Cafés", "Restaurants", "Bakeries", "Fitness", "Beauty", "Wellness", "Retail", "Events"];

/** The stats rate guidance is computed from. */
export const rateInputs = {
  followers: 24800,
  followersLabel: "24.8K",
  engagement: 6.4,
  avgViews: "18.6K",
  niche: "Food & coffee · Oakland",
  pastDeals: 2,
};

const addons = (raw: Addon, revision: Addon, rush: Addon): Record<AddonId, Addon> => ({ raw, revision, rush });

export const ratesDefault: RatesState = {
  tiers: [
    { id: "basic", name: "Basic", price: 250, deliverables: "1 × 15s reel", days: 5, revisions: 1, usage: "organic", addons: addons({ on: false, price: 60 }, { on: true, price: 40 }, { on: false, price: 80 }) },
    { id: "standard", name: "Standard", price: 550, deliverables: "2 reels + 3 stories", days: 7, revisions: 2, usage: "paid30", addons: addons({ on: true, price: 90 }, { on: true, price: 50 }, { on: false, price: 120 }) },
    { id: "premium", name: "Premium", price: 1100, deliverables: "4 reels + raw footage", days: 10, revisions: 3, usage: "paid90", addons: addons({ on: false, price: 0 }, { on: true, price: 60 }, { on: true, price: 200 }) },
  ],
  unit: { reel: 240, story: 70, ugc: 180 },
  gift: { mode: "either", minValue: 150, cats: ["Cafés", "Restaurants", "Bakeries"], hideGiftedOnly: true, offerSwap: true },
  retainer: { videos: 4, price: 900, minMonths: 3, suggest: true },
  appear: { inPitch: false, afterReply: true, mediaKit: true },
};

/** What "Auto-suggest" fills in. Mid-to-upper fair range, priced off the stats above and the $400 Fern & Fig deal. */
export const ratesSuggested: Pick<RatesState, "tiers" | "unit" | "retainer"> = {
  tiers: [
    { id: "basic", name: "Basic", price: 260, deliverables: "1 × 15s reel", days: 5, revisions: 1, usage: "organic", addons: addons({ on: true, price: 60 }, { on: true, price: 40 }, { on: true, price: 90 }) },
    { id: "standard", name: "Standard", price: 620, deliverables: "2 reels + 3 stories", days: 7, revisions: 2, usage: "paid30", addons: addons({ on: true, price: 100 }, { on: true, price: 50 }, { on: true, price: 140 }) },
    { id: "premium", name: "Premium", price: 1240, deliverables: "4 reels + raw footage", days: 10, revisions: 3, usage: "paid90", addons: addons({ on: false, price: 0 }, { on: true, price: 60 }, { on: true, price: 220 }) },
  ],
  unit: { reel: 260, story: 85, ugc: 200 },
  retainer: { videos: 4, price: 960, minMonths: 3, suggest: true },
};

/* ── Guidance ───────────────────────────────────────────── */
const r10 = (n: number) => Math.round(n / 10) * 10;
/** Thousands of followers, weighted by engagement against a 5% baseline. */
const reach = (rateInputs.followers / 1000) * (rateInputs.engagement / 5);

export type Deliverable = keyof RatesState["unit"];
export const guidance: { id: Deliverable; label: string; low: number; high: number }[] = [
  { id: "reel", label: "Reel", low: r10(reach * 5.65), high: r10(reach * 10.1) },
  { id: "story", label: "Story", low: r10(reach * 1.9), high: r10(reach * 3.45) },
  { id: "ugc", label: "UGC (no posting)", low: r10(reach * 4.72), high: r10(reach * 7.88) },
];

export function position(price: number, low: number, high: number) {
  const min = low * 0.5;
  const max = high * 1.5;
  const pct = Math.min(100, Math.max(0, ((price - min) / (max - min)) * 100));
  const band = [((low - min) / (max - min)) * 100, ((high - min) / (max - min)) * 100] as const;
  const verdict: "Low" | "Fair" | "High" = price < low ? "Low" : price > high ? "High" : "Fair";
  return { pct, band, verdict };
}

export const money = (n: number) => `$${n.toLocaleString("en-US")}`;
