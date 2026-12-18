/* Brain graph data (front end only, conceptual). Ported from design-concepts/assets/kit.js:
   7 communities, ~100 ideas, deterministic in-group links plus hand-picked cross links. */

export const BRAIN_COLORS = ["#E1306C", "#FA7E1E", "#0866FF", "#16A34A", "#962FBF", "#00A3B4", "#111111"] as const;

const G: [string, string[]][] = [
  ["Coffee & cafés", ["Latte art", "Espresso", "Oat milk", "Pour-over", "Café tours", "Cold brew", "Bakery collabs", "Cortado", "Matcha latte", "Barista interviews", "Coffee gear", "Single origin", "Iced coffee", "Café aesthetics", "Home brewing", "Roasters", "Coffee & pastry"]],
  ["Brunch", ["Weekend brunch", "Sweet potato pancakes", "Shakshuka", "Mimosa bar", "Brunch spots ranked", "Avocado toast", "French toast", "Eggs benedict", "Brunch on a budget", "Bottomless brunch", "Waffles", "Breakfast burritos", "Granola bowls", "Bagels", "Hash browns"]],
  ["Oakland local", ["Temescal", "Lake Merritt", "Rockridge", "Uptown", "Farmers market", "Small business", "Jack London", "Piedmont Ave", "Grand Lake", "First Fridays", "Chinatown eats", "Fruitvale", "Hidden gems", "Weekend guide"]],
  ["Wellness", ["Morning routine", "Pilates", "Matcha", "Meal prep", "Run club", "Yoga", "Gut health", "Protein breakfast", "Sleep routine", "Journaling", "Reformer class", "Smoothies", "Cold plunge", "Hot girl walk"]],
  ["Short-form craft", ["15s reels", "Trending audio", "Voiceover", "B-roll", "Hooks", "Captions", "Transitions", "Color grading", "Lighting", "iPhone setup", "CapCut edits", "Posting time", "Carousels", "Stories"]],
  ["Audience", ["Audience", "Women 25–34", "Oakland & SF", "Foodies", "Saves over likes", "Asks “where is this?”", "Weekend viewers", "Students", "Remote workers", "New in town", "Bay Area locals", "Date-night planners"]],
  ["Brand deals", ["Brand deals", "Rate card", "Gifted vs paid", "Local cafés", "Media kit", "Usage rights", "Contracts", "Invoices", "Retainers", "Repeat clients", "Fern & Fig", "Bluebird", "Pitch emails", "Affiliate links"]],
];

const CROSS: [string, string][] = [
  ["Latte art", "15s reels"], ["Café tours", "Temescal"], ["Bakery collabs", "Small business"], ["Weekend brunch", "Lake Merritt"], ["Matcha", "Matcha latte"],
  ["Morning routine", "Espresso"], ["Brunch spots ranked", "Rockridge"], ["Farmers market", "Meal prep"], ["Trending audio", "Latte art"], ["Hooks", "Brunch spots ranked"],
  ["Run club", "Lake Merritt"], ["Cold brew", "Morning routine"], ["Mimosa bar", "Uptown"], ["Sweet potato pancakes", "15s reels"], ["Audience", "Foodies"],
  ["Foodies", "Hidden gems"], ["Saves over likes", "Sweet potato pancakes"], ["Asks “where is this?”", "Café tours"], ["Women 25–34", "Pilates"], ["Oakland & SF", "Temescal"],
  ["Brand deals", "Local cafés"], ["Local cafés", "Café tours"], ["Fern & Fig", "Bakery collabs"], ["Bluebird", "Oat milk"], ["Media kit", "15s reels"],
  ["Rate card", "Gifted vs paid"], ["Retainers", "Small business"], ["Weekend viewers", "Weekend brunch"], ["Posting time", "Weekend viewers"], ["Coffee & pastry", "Bakery collabs"],
  ["Bagels", "Coffee & pastry"], ["Protein breakfast", "Granola bowls"], ["Smoothies", "Gut health"], ["Weekend guide", "Brunch spots ranked"], ["New in town", "Weekend guide"],
  ["Remote workers", "Café aesthetics"], ["Students", "Brunch on a budget"], ["Lighting", "Café aesthetics"], ["Carousels", "Brunch spots ranked"], ["Usage rights", "Contracts"],
  ["Repeat clients", "Retainers"], ["Pitch emails", "Hooks"], ["Bay Area locals", "Oakland & SF"], ["Date-night planners", "Hidden gems"], ["Cold plunge", "Morning routine"], ["Affiliate links", "Coffee gear"], ["Hidden gems", "Chinatown eats"],
];

export type BrainTheme = { name: string; count: number; color: string };
export type BrainNode = { id: string; g: number; god: boolean; deg: number; mentions: number; important: boolean };
export type BrainLink = { s: string; t: string };

export const themes: BrainTheme[] = G.map(([name, items], i) => ({ name, count: items.length, color: BRAIN_COLORS[i] }));

function build() {
  let seed = 42;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const raw: [string, string][] = [];
  G.forEach(([, items]) => {
    items.forEach((id, j) => {
      if (j === 0) return;
      if (j < 7 || rnd() < 0.55) raw.push([items[0], id]);
      const k = 1 + Math.floor(rnd() * (items.length - 1));
      if (k !== j) raw.push([id, items[k]]);
      if (rnd() < 0.35) {
        const k2 = 1 + Math.floor(rnd() * (items.length - 1));
        if (k2 !== j) raw.push([id, items[k2]]);
      }
    });
  });
  const ids = new Set(G.flatMap(([, items]) => items));
  const seen = new Set<string>();
  const links: BrainLink[] = [];
  for (const [a, b] of raw.concat(CROSS)) {
    const key = [a, b].sort().join("|");
    if (a === b || seen.has(key) || !ids.has(a) || !ids.has(b)) continue;
    seen.add(key);
    links.push({ s: a, t: b });
  }
  const deg: Record<string, number> = {};
  links.forEach((l) => {
    deg[l.s] = (deg[l.s] ?? 0) + 1;
    deg[l.t] = (deg[l.t] ?? 0) + 1;
  });
  const nodes: BrainNode[] = G.flatMap(([, items], g) =>
    items.map((id, j) => {
      const d = deg[id] ?? 0;
      // mentions: deterministic, scaled by degree so core ideas read as "bigger"
      const h = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
      return { id, g, god: j === 0, deg: d, mentions: (j === 0 ? 120 : 14) + d * 9 + (h % 23), important: j === 0 || d >= 6 };
    }),
  );
  return { nodes, links };
}

export const brain = build();

const nbMap = new Map<string, Set<string>>();
brain.links.forEach(({ s, t }) => {
  if (!nbMap.has(s)) nbMap.set(s, new Set());
  if (!nbMap.has(t)) nbMap.set(t, new Set());
  nbMap.get(s)!.add(t);
  nbMap.get(t)!.add(s);
});
export const neighbours = (id: string) => nbMap.get(id) ?? new Set<string>();
export const nodeById = new Map(brain.nodes.map((n) => [n.id, n]));

/** God nodes first, then by degree. */
export const importantNodes = brain.nodes.filter((n) => n.important).sort((a, b) => Number(b.god) - Number(a.god) || b.deg - a.deg);

export const brainStats = { ideas: 214, shown: brain.nodes.length, links: brain.links.length, themes: themes.length };
