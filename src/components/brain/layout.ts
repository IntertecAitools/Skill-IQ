import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type Simulation, type SimulationLinkDatum, type SimulationNodeDatum } from "d3-force";
import { brain, themes, type BrainNode } from "@/lib/brain";

export type SimNode = SimulationNodeDatum & BrainNode & { r: number; x: number; y: number };
export type SimLink = SimulationLinkDatum<SimNode> & { source: SimNode; target: SimNode; same: boolean };

/** Community centres on an ellipse; the biggest themes sit opposite each other so the canvas fills evenly. */
export function centres(aspect: number) {
  const n = themes.length;
  const rx = 250 * Math.max(1, aspect * 0.92);
  const ry = 215;
  return themes.map((_, g) => {
    const a = (g / n) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(a) * rx, y: Math.sin(a) * ry };
  });
}

export const radius = (n: BrainNode) => (n.god ? 15 : 4 + Math.min(n.deg, 9) * 0.8);

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function makeGraph(seed = 7, aspect = 1.2) {
  const rnd = rng(seed);
  const c = centres(aspect);
  const nodes: SimNode[] = brain.nodes.map((n) => ({
    ...n,
    r: radius(n),
    x: c[n.g].x + (rnd() - 0.5) * 160,
    y: c[n.g].y + (rnd() - 0.5) * 160,
  }));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const links: SimLink[] = brain.links.map(({ s, t }) => {
    const source = byId.get(s)!;
    const target = byId.get(t)!;
    return { source, target, same: source.g === target.g };
  });
  return { nodes, links, byId };
}

export function makeSimulation(nodes: SimNode[], links: SimLink[], aspect: number): Simulation<SimNode, SimLink> {
  const c = centres(aspect);
  return forceSimulation<SimNode, SimLink>(nodes)
    .force(
      "link",
      forceLink<SimNode, SimLink>(links)
        .distance((l) => (l.same ? 46 + (l.source.god || l.target.god ? 26 : 0) : 150))
        .strength((l) => (l.same ? 0.38 : 0.035)),
    )
    .force("charge", forceManyBody<SimNode>().strength((n) => (n.god ? -520 : -120)).distanceMax(260))
    .force("collide", forceCollide<SimNode>().radius((n) => n.r + 7).strength(0.9))
    .force("x", forceX<SimNode>((n) => c[n.g].x).strength(0.085))
    .force("y", forceY<SimNode>((n) => c[n.g].y).strength(0.085))
    .stop();
}

/** Run a layout to rest synchronously and return the resting positions. */
export function settle(seed: number, aspect: number) {
  const g = makeGraph(seed, aspect);
  const sim = makeSimulation(g.nodes, g.links, aspect);
  sim.tick(320);
  return g;
}

export function bounds(nodes: { x: number; y: number; r: number }[]) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const n of nodes) {
    x0 = Math.min(x0, n.x - n.r);
    y0 = Math.min(y0, n.y - n.r);
    x1 = Math.max(x1, n.x + n.r);
    y1 = Math.max(y1, n.y + n.r + 16); // room for the label under the node
  }
  return { x0, y0, x1, y1 };
}
