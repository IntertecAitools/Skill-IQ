"use client";
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import type { Simulation } from "d3-force";
import { BRAIN_COLORS, neighbours } from "@/lib/brain";
import { bounds, makeSimulation, settle, type SimLink, type SimNode } from "./layout";

export type GraphHandle = {
  zoomBy: (f: number) => void;
  fit: () => void;
  fitTheme: (g: number) => void;
  focus: (id: string) => void;
  rebuild: () => Promise<void>;
};

type T = { k: number; x: number; y: number };
type GraphData = { nodes: SimNode[]; links: SimLink[]; byId: Map<string, SimNode>; sim: Simulation<SimNode, SimLink>; aspect: number };
const PAD = 44;
const K_MIN = 0.35;
const K_MAX = 4.5;
const ease = (p: number) => 1 - Math.pow(1 - p, 3);

export function GraphCanvas({
  ref,
  selected,
  group,
  onSelect,
  initialFocus,
}: {
  ref?: Ref<GraphHandle>;
  selected: string | null;
  group: number | null;
  onSelect: (id: string | null) => void;
  initialFocus?: string | null;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [, setTick] = useState(0);
  const [t, setT] = useState<T>({ k: 1, x: 0, y: 0 });
  const [hover, setHover] = useState<string | null>(null);
  const [dragging, setDragging] = useState<"pan" | "node" | null>(null);

  const tRef = useRef(t);
  const [g, setG] = useState<GraphData | null>(null);
  const graph = useRef<GraphData | null>(null);
  const anim = useRef<number>(0);
  const fitK = useRef(1);
  const [baseK, setBaseK] = useState(1);
  const setFitK = useCallback((k: number) => {
    fitK.current = k;
    setBaseK(k);
  }, []);
  const seed = useRef(7);

  const setTransform = useCallback((nt: T) => {
    tRef.current = nt;
    setT(nt);
  }, []);

  const animateTo = useCallback(
    (to: T, ms = 520) => {
      cancelAnimationFrame(anim.current);
      const from = tRef.current;
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / ms);
        const e = ease(p);
        setTransform({ k: from.k + (to.k - from.k) * e, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e });
        if (p < 1) anim.current = requestAnimationFrame(step);
      };
      anim.current = requestAnimationFrame(step);
    },
    [setTransform],
  );

  const fitFor = useCallback((nodes: { x: number; y: number; r: number }[], w: number, h: number): T => {
    const b = bounds(nodes);
    const k = Math.min((w - PAD * 2) / (b.x1 - b.x0), (h - PAD * 2) / (b.y1 - b.y0));
    return { k, x: w / 2 - ((b.x0 + b.x1) / 2) * k, y: h / 2 - ((b.y0 + b.y1) / 2) * k };
  }, []);

  /* measure */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (width > 0 && height > 0) setSize({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* first layout once we know the canvas shape; refit on resize */
  const pendingFocus = useRef(initialFocus ?? null);
  useEffect(() => {
    if (!size) return;
    const aspect = size.w / size.h;
    if (!graph.current) {
      const g = settle(seed.current, aspect);
      const sim = makeSimulation(g.nodes, g.links, aspect);
      sim.alpha(0).on("tick", () => setTick((n) => n + 1));
      graph.current = { ...g, sim, aspect };
      setG(graph.current);
    }
    const ft = fitFor(graph.current.nodes, size.w, size.h);
    setFitK(ft.k);
    setTransform(ft);
    const f = pendingFocus.current;
    if (f && graph.current.byId.has(f)) {
      pendingFocus.current = null;
      const n = graph.current.byId.get(f)!;
      const k = Math.min(K_MAX, ft.k * 2.1);
      onSelect(f);
      setTimeout(() => animateTo({ k, x: size.w / 2 - n.x * k, y: size.h / 2 - n.y * k }, 700), 250);
    }
  }, [size, fitFor, setTransform, animateTo, onSelect, setFitK]);

  useEffect(() => () => {
    cancelAnimationFrame(anim.current);
    graph.current?.sim.stop();
  }, []);

  /* wheel zoom around the cursor */
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelAnimationFrame(anim.current);
      const r = svg.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      const cur = tRef.current;
      const k = Math.max(fitK.current * K_MIN, Math.min(K_MAX, cur.k * Math.exp(-e.deltaY * 0.0013)));
      setTransform({ k, x: px - ((px - cur.x) * k) / cur.k, y: py - ((py - cur.y) * k) / cur.k });
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [size, g, setTransform]);

  /* pan + node drag */
  const drag = useRef<{ kind: "pan" | "node"; id?: string; sx: number; sy: number; tx: number; ty: number; moved: boolean } | null>(null);
  const local = (e: React.PointerEvent) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onPointerDown = (e: React.PointerEvent, id?: string) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    cancelAnimationFrame(anim.current);
    const p = local(e);
    drag.current = { kind: id ? "node" : "pan", id, sx: p.x, sy: p.y, tx: tRef.current.x, ty: tRef.current.y, moved: false };
    svgRef.current?.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = local(e);
    if (!d.moved && Math.abs(p.x - d.sx) + Math.abs(p.y - d.sy) > 3) {
      d.moved = true;
      setDragging(d.kind);
      if (d.kind === "node") graph.current?.sim.alphaTarget(0.25).restart();
    }
    if (!d.moved) return;
    const cur = tRef.current;
    if (d.kind === "pan") setTransform({ ...cur, x: d.tx + p.x - d.sx, y: d.ty + p.y - d.sy });
    else if (d.id) {
      const n = graph.current!.byId.get(d.id)!;
      n.fx = (p.x - cur.x) / cur.k;
      n.fy = (p.y - cur.y) / cur.k;
    }
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    setDragging(null);
    if (!d) return;
    if (d.kind === "node" && d.id) {
      if (d.moved) {
        const n = graph.current!.byId.get(d.id)!;
        n.fx = null;
        n.fy = null;
        graph.current!.sim.alphaTarget(0);
      } else onSelect(d.id === selected ? null : d.id);
    } else if (!d.moved) onSelect(null);
  };

  /* imperative API for the toolbar, legend and inspector */
  useImperativeHandle(
    ref,
    () => ({
      zoomBy(f) {
        if (!size) return;
        const cur = tRef.current;
        const k = Math.max(fitK.current * K_MIN, Math.min(K_MAX, cur.k * f));
        const cx = size.w / 2;
        const cy = size.h / 2;
        animateTo({ k, x: cx - ((cx - cur.x) * k) / cur.k, y: cy - ((cy - cur.y) * k) / cur.k }, 260);
      },
      fit() {
        if (!size || !graph.current) return;
        const ft = fitFor(graph.current.nodes, size.w, size.h);
        setFitK(ft.k);
        animateTo(ft, 600);
      },
      fitTheme(theme) {
        if (!size || !graph.current) return;
        const ft = fitFor(graph.current.nodes.filter((n) => n.g === theme), size.w, size.h);
        const k = Math.min(ft.k, fitK.current * 2);
        const b = bounds(graph.current.nodes.filter((n) => n.g === theme));
        animateTo({ k, x: size.w / 2 - ((b.x0 + b.x1) / 2) * k, y: size.h / 2 - ((b.y0 + b.y1) / 2) * k }, 600);
      },
      focus(id) {
        const n = graph.current?.byId.get(id);
        if (!n || !size) return;
        onSelect(id);
        const k = Math.max(tRef.current.k, Math.min(K_MAX, fitK.current * 2.1));
        animateTo({ k, x: size.w / 2 - n.x * k, y: size.h / 2 - n.y * k }, 650);
      },
      rebuild() {
        return new Promise<void>((resolve) => {
          const g = graph.current;
          if (!g || !size) return resolve();
          g.sim.stop();
          seed.current = (seed.current * 48271) % 2147483647;
          const target = settle(seed.current, g.aspect).byId;
          const from = new Map(g.nodes.map((n) => [n.id, { x: n.x, y: n.y }]));
          const ft = fitFor([...target.values()], size.w, size.h);
          setFitK(ft.k);
          animateTo(ft, 1100);
          const t0 = performance.now();
          const D = 1100;
          const step = (now: number) => {
            let done = true;
            g.nodes.forEach((n, i) => {
              const delay = (i % 17) * 14;
              const p = Math.max(0, Math.min(1, (now - t0 - delay) / D));
              if (p < 1) done = false;
              const a = from.get(n.id)!;
              const b = target.get(n.id)!;
              const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
              n.x = a.x + (b.x - a.x) * e;
              n.y = a.y + (b.y - a.y) * e;
              n.vx = 0;
              n.vy = 0;
            });
            setTick((x) => x + 1);
            if (!done) requestAnimationFrame(step);
            else resolve();
          };
          requestAnimationFrame(step);
        });
      },
    }),
    [size, animateTo, fitFor, onSelect, setFitK],
  );

  /* derived highlight state */
  const nb = useMemo(() => (selected ? new Set([selected, ...neighbours(selected)]) : null), [selected]);
  const isOn = (n: SimNode) => (nb ? nb.has(n.id) : group !== null ? n.g === group : true);
  const linkOn = (l: SimLink) =>
    nb ? l.source.id === selected || l.target.id === selected : group !== null ? l.source.g === group && l.target.g === group : true;
  const showLabel = (n: SimNode) => {
    if (n.id === hover) return true;
    if (nb) return nb.has(n.id);
    if (group !== null) return n.g === group && (n.important || n.deg >= 3);
    if (t.k > baseK * 1.7) return true;
    return n.important && (n.god || t.k > baseK * 0.75);
  };
  const dim = nb !== null || group !== null;

  /* greedy label placement: core ideas first, then by degree; skip a label that would collide */
  const visibleLabels = new Set<string>();
  if (g) {
    const placed: { x0: number; y0: number; x1: number; y1: number }[] = [];
    const order = [...g.nodes].sort((a, b) => Number(b.id === hover) - Number(a.id === hover) || Number(b.id === selected) - Number(a.id === selected) || Number(b.god) - Number(a.god) || b.deg - a.deg);
    for (const n of order) {
      if (!showLabel(n)) continue;
      const fs = n.god ? 13 : 11.5;
      const w = n.id.length * fs * 0.56 + 6;
      const cx = n.x * t.k + t.x;
      const cy = n.y * t.k + t.y + n.r * t.k + (n.god ? 17 : 14);
      const box = { x0: cx - w / 2, y0: cy - fs, x1: cx + w / 2, y1: cy + 3 };
      const force = n.id === hover || n.id === selected;
      if (!force && placed.some((p) => box.x0 < p.x1 && box.x1 > p.x0 && box.y0 < p.y1 && box.y1 > p.y0)) continue;
      placed.push(box);
      visibleLabels.add(n.id);
    }
  }

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0"
      style={{
        backgroundImage: "radial-gradient(circle, rgb(20 20 20 / 0.075) 1px, transparent 1.2px)",
        backgroundSize: `${22 * (t.k / baseK)}px ${22 * (t.k / baseK)}px`,
        backgroundPosition: `${t.x}px ${t.y}px`,
      }}
    >
      {size && g && (
        <svg
          ref={svgRef}
          width={size.w}
          height={size.h}
          className={dragging === "pan" ? "cursor-grabbing select-none" : "cursor-grab select-none"}
          onPointerDown={(e) => onPointerDown(e)}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          role="img"
          aria-label="Knowledge graph of your ideas"
        >
          <g transform={`translate(${t.x},${t.y}) scale(${t.k})`}>
            <g>
              {g.links.map((l, i) => {
                const on = linkOn(l);
                const hot = nb !== null && on;
                return (
                  <line
                    key={i}
                    x1={l.source.x}
                    y1={l.source.y}
                    x2={l.target.x}
                    y2={l.target.y}
                    stroke={hot ? BRAIN_COLORS[(selected ? g.byId.get(selected)?.g : 0) ?? 0] : l.same ? BRAIN_COLORS[l.source.g] : "#BDBCB7"}
                    strokeOpacity={dim ? (on ? (hot ? 0.75 : 0.45) : 0.05) : l.same ? 0.3 : 0.45}
                    strokeWidth={hot ? 1.6 : 1}
                    vectorEffect="non-scaling-stroke"
                    style={{ transition: "stroke-opacity .25s" }}
                  />
                );
              })}
            </g>
            <g>
              {g.nodes.map((n) => {
                const on = isOn(n);
                const sel = n.id === selected;
                return (
                  <g
                    key={n.id}
                    transform={`translate(${n.x},${n.y})`}
                    style={{ opacity: on ? 1 : 0.13, transition: "opacity .25s", cursor: dragging === "node" ? "grabbing" : "pointer" }}
                    onPointerDown={(e) => onPointerDown(e, n.id)}
                    onPointerEnter={() => setHover(n.id)}
                    onPointerLeave={() => setHover((h) => (h === n.id ? null : h))}
                  >
                    {(sel || n.id === hover) && <circle r={n.r + (sel ? 6 : 4)} fill={BRAIN_COLORS[n.g]} fillOpacity={sel ? 0.18 : 0.12} />}
                    <circle
                      r={n.r}
                      fill={BRAIN_COLORS[n.g]}
                      stroke="#fff"
                      strokeWidth={n.god ? 3.5 : 1.5}
                      vectorEffect="non-scaling-stroke"
                      style={n.god ? { filter: "drop-shadow(0 1px 3px rgb(0 0 0 / 0.22))" } : undefined}
                    />
                  </g>
                );
              })}
            </g>
          </g>
          {/* labels live in screen space so they stay crisp and readable at every zoom */}
          <g pointerEvents="none">
            {g.nodes.map((n) => {
              const v = visibleLabels.has(n.id);
              const big = n.god;
              return (
                <text
                  key={n.id}
                  x={n.x * t.k + t.x}
                  y={n.y * t.k + t.y + n.r * t.k + (big ? 17 : 14)}
                  textAnchor="middle"
                  fontSize={big ? 13 : 11.5}
                  fontWeight={big || n.id === selected ? 650 : 500}
                  fill="#141414"
                  stroke="#fff"
                  strokeWidth={4}
                  strokeLinejoin="round"
                  paintOrder="stroke"
                  className={big ? "font-display" : undefined}
                  style={{ opacity: v ? 1 : 0, transition: "opacity .2s", letterSpacing: big ? "-0.01em" : undefined }}
                >
                  {n.id}
                </text>
              );
            })}
          </g>
        </svg>
      )}
    </div>
  );
}
