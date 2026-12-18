"use client";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { trend } from "@/lib/mock";

/* ── Views & saves: smooth lines, hover tooltip ── */
const H = 252;
const PAD = { t: 14, r: 10, b: 30, l: 34 };

function smooth(pts: [number, number][]) {
  return pts
    .map(([x, y], i) => {
      if (!i) return `M${x},${y}`;
      const [px, py] = pts[i - 1];
      const m = (x - px) / 2;
      return `C${px + m},${py} ${x - m},${y} ${x},${y}`;
    })
    .join(" ");
}

/** "13" → "Oct 13": borrow the month from the last label that has one. */
function fullLabel(i: number) {
  const l = trend.labels[i];
  if (/[a-z]/i.test(l)) return l;
  const month = trend.labels.slice(0, i).reverse().find((x) => /[a-z]/i.test(x))?.split(" ")[0];
  return `${month} ${l}`;
}

export function TrendChart() {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(600);
  const [hover, setHover] = useState<number | null>(null);
  const gid = useId().replace(/:/g, "");

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { labels, views, saves } = trend;
  const max = Math.ceil((Math.max(...views, ...saves) * 1.12) / 10) * 10;
  const X = (i: number) => PAD.l + (i * (w - PAD.l - PAD.r)) / (labels.length - 1);
  const Y = (v: number) => PAD.t + (1 - v / max) * (H - PAD.t - PAD.b);
  const vPts = views.map((v, i) => [X(i), Y(v)] as [number, number]);
  const sPts = saves.map((v, i) => [X(i), Y(v)] as [number, number]);
  const vPath = smooth(vPts);
  const base = H - PAD.b;
  const ticks = [0, max / 2, max];

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const step = (w - PAD.l - PAD.r) / (labels.length - 1);
    setHover(Math.max(0, Math.min(labels.length - 1, Math.round((x - PAD.l) / step))));
  };

  return (
    <div ref={box} className="relative">
      <svg width={w} height={H} className="block" onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label="Views and saves over the last 12 weeks">
        <defs>
          <linearGradient id={`f${gid}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#D62976" stopOpacity="0.16" />
            <stop offset="1" stopColor="#FA7E1E" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`s${gid}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#FA7E1E" />
            <stop offset="0.6" stopColor="#D62976" />
            <stop offset="1" stopColor="#962FBF" />
          </linearGradient>
        </defs>

        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={w - PAD.r} y1={Y(t)} y2={Y(t)} stroke="#EFEEEA" strokeDasharray={t ? "2 4" : undefined} />
            <text x={PAD.l - 10} y={Y(t) + 4} textAnchor="end" className="fill-faint text-[11px] num">{t ? `${t}K` : "0"}</text>
          </g>
        ))}

        <motion.path d={`${vPath} L${X(labels.length - 1)},${base} L${X(0)},${base} Z`} fill={`url(#f${gid})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 }} />
        <motion.path d={smooth(sPts)} fill="none" stroke="#A8A7A2" strokeWidth={1.75} strokeDasharray="4 5" strokeLinecap="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.2 }} />
        <motion.path d={vPath} fill="none" stroke={`url(#s${gid})`} strokeWidth={2.5} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }} />

        {labels.map((l, i) => (
          <text key={i} x={X(i)} y={H - 8} textAnchor="middle" className={hover === i ? "fill-ink text-[11px] font-medium" : "fill-faint text-[11px]"}>{l}</text>
        ))}

        {hover !== null && (
          <g pointerEvents="none">
            <line x1={X(hover)} x2={X(hover)} y1={PAD.t} y2={base} stroke="#141414" strokeOpacity={0.12} />
            <circle cx={X(hover)} cy={Y(saves[hover])} r={4} fill="#fff" stroke="#A8A7A2" strokeWidth={2} />
            <circle cx={X(hover)} cy={Y(views[hover])} r={5} fill="#fff" stroke="#D62976" strokeWidth={2.5} />
          </g>
        )}
        {hover === null && <circle cx={X(labels.length - 1)} cy={Y(views[views.length - 1])} r={4.5} fill="#fff" stroke="#962FBF" strokeWidth={2.5} />}
      </svg>

      <AnimatePresence>
        {hover !== null && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="pointer-events-none absolute z-10 w-[148px] rounded-[12px] bg-ink px-3 py-2.5 text-white shadow-[0_12px_30px_-8px_rgb(20_20_20/0.45)]"
            style={{ left: Math.min(Math.max(X(hover) - 74, 0), w - 148), top: Math.max(Y(views[hover]) - 92, -8) }}
          >
            <div className="text-[11.5px] text-white/60">Week of {fullLabel(hover)}</div>
            <div className="mt-1 flex items-center justify-between text-[13px]"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#D62976]" />Views</span><b className="font-semibold num">{views[hover]}K</b></div>
            <div className="flex items-center justify-between text-[13px]"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#A8A7A2]" />Saves</span><b className="font-semibold num">{saves[hover]}K</b></div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Replies vs sent donut ── */
export function Donut({ value, size = 164, stroke = 18 }: { value: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#EFEEEA" strokeWidth={stroke} />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="#141414"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c * (1 - value) }}
        transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1], delay: 0.2 }}
      />
    </svg>
  );
}
