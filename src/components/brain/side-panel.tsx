"use client";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, MousePointerClick, Star } from "lucide-react";
import { ButtonLink, Card, cx } from "@/components/ui";
import { BRAIN_COLORS, importantNodes, neighbours, nodeById, themes } from "@/lib/brain";

export function Inspector({ selected, onFocus }: { selected: string | null; onFocus: (id: string) => void }) {
  const n = selected ? nodeById.get(selected) : null;
  const nb = n ? [...neighbours(n.id)].map((id) => nodeById.get(id)!).sort((a, b) => b.deg - a.deg) : [];
  return (
    <Card className="overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        {n ? (
          <motion.div key={n.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="p-4">
            <span
              className="inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold"
              style={{ color: BRAIN_COLORS[n.g], background: `${BRAIN_COLORS[n.g]}14` }}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: BRAIN_COLORS[n.g] }} />
              {themes[n.g].name}
              {n.god && " · core"}
            </span>
            <div className="mt-2.5 font-display text-[21px] font-bold leading-tight tracking-[-0.015em]">{n.id}</div>
            <div className="mt-1 text-[13px] text-sub">
              <span className="num font-semibold text-ink">{n.mentions}</span> mentions · <span className="num font-semibold text-ink">{nb.length}</span> connections
            </div>
            <div className="mt-3.5 text-[12px] font-medium text-sub">Connected ideas</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {nb.slice(0, 14).map((m) => (
                <button
                  key={m.id}
                  onClick={() => onFocus(m.id)}
                  className="inline-flex h-7 items-center gap-1.5 rounded-full bg-white px-2.5 text-[12.5px] text-ink-2 shadow-[0_0_0_1px_var(--color-line)] transition-shadow hover:shadow-[0_0_0_1px_var(--color-ink)]"
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: BRAIN_COLORS[m.g] }} />
                  {m.id}
                </button>
              ))}
            </div>
            <ButtonLink href="/leads" className="mt-4 w-full" icon={ArrowRight}>
              Find places for this
            </ButtonLink>
          </motion.div>
        ) : (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="flex items-start gap-3 p-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-well text-sub shadow-[inset_0_0_0_1px_var(--color-hair)]">
              <MousePointerClick size={17} />
            </span>
            <div>
              <div className="font-semibold">Pick an idea</div>
              <p className="mt-0.5 text-[13px] leading-snug text-sub">Click any node to see what it connects to and find places that match.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

export function ThemeLegend({ active, onPick }: { active: number | null; onPick: (g: number) => void }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-[15px] font-bold tracking-[-0.01em]">Themes</h3>
        <span className="text-[12px] text-sub">ideas</span>
      </div>
      <ul className="-mx-1.5 mt-2 space-y-0.5">
        {themes.map((t, i) => {
          const on = active === i;
          return (
            <li key={t.name}>
              <button
                onClick={() => onPick(i)}
                aria-pressed={on}
                className={cx(
                  "flex h-8 w-full items-center gap-2.5 rounded-full px-2.5 text-left text-[13.5px] transition-colors",
                  on ? "bg-ink text-white" : "hover:bg-well",
                  active !== null && !on && "text-sub",
                )}
              >
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: t.color, boxShadow: on ? "0 0 0 2px #fff" : undefined }} />
                <span className="flex-1 truncate">{t.name}</span>
                <span className={cx("num text-[12px]", on ? "text-white/70" : "text-sub")}>{t.count}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export function ImportantNodes({ selected, onFocus }: { selected: string | null; onFocus: (id: string) => void }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-[15px] font-bold tracking-[-0.01em]">Important nodes</h3>
        <span className="text-[12px] text-sub">links</span>
      </div>
      <ul className="-mx-1.5 mt-2 space-y-0.5">
        {importantNodes.slice(0, 16).map((n) => {
          const on = selected === n.id;
          return (
            <li key={n.id}>
              <button
                onClick={() => onFocus(n.id)}
                className={cx("flex h-8 w-full items-center gap-2.5 rounded-full px-2.5 text-left text-[13.5px] transition-colors", on ? "bg-well shadow-[inset_0_0_0_1px_var(--color-line)]" : "hover:bg-well")}
              >
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: BRAIN_COLORS[n.g] }} />
                <span className={cx("flex-1 truncate", n.god && "font-semibold")}>{n.id}</span>
                {n.god && <Star size={12} className="text-faint" fill="currentColor" aria-label="core idea" />}
                <span className="num w-5 text-right text-[12px] text-sub">{n.deg}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
