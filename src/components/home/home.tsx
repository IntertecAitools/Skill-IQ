"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import clsx from "clsx";
import { ArrowRight, ArrowUp, Check, ChevronRight } from "lucide-react";
import { BRANDS, BrandIcon } from "@/lib/brands";
import { creator, periodStats, platformStats, running, todo, type Period } from "@/lib/mock";
import { Card, Kbd, SectionTitle, Segmented } from "@/components/ui";
import { Donut, TrendChart } from "./charts";

const PERIODS: { value: Period; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
];
const RUN_HREF = ["/upload", "/leads", "/outreach"];

function useToday() {
  const [d, setD] = useState("");
  useEffect(() => {
    const now = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- format on the client so it matches the user's clock
    setD(`${now.toLocaleDateString("en-GB", { weekday: "long" })}, ${now.getDate()} ${now.toLocaleDateString("en-GB", { month: "long" })}`);
  }, []);
  return d;
}

export function Home() {
  const [period, setPeriod] = useState<Period>("today");
  const today = useToday();

  return (
    <div className="flex min-h-full flex-col">
      <div className="mx-auto w-full max-w-[1240px] flex-1 px-8 pt-8 animate-fade-up">
        {/* header */}
        <header className="flex items-end justify-between gap-6">
          <div>
            <div className="h-5 text-[13px] text-sub">{today}</div>
            <h1 className="font-display text-[38px] font-bold leading-[1.1] tracking-[-0.025em]">Good morning, {creator.first}</h1>
          </div>
          <Segmented value={period} onChange={setPeriod} options={PERIODS} />
        </header>

        <div className="mt-8 grid grid-cols-[minmax(0,1fr)_300px] gap-8">
          {/* ── main column ── */}
          <div className="min-w-0 space-y-3">
            <SectionTitle
              action={
                <Link href="/upload" className="group inline-flex h-7 items-center gap-1 rounded-full pl-3 pr-2 text-[13px] text-ink-2 shadow-[0_0_0_1px_var(--color-line)] transition-shadow hover:shadow-[0_0_0_1px_var(--color-ink)]">
                  Upload context <ChevronRight size={14} className="text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                </Link>
              }
            >
              In progress
            </SectionTitle>

            <div className="grid grid-cols-3 gap-3">
              {running.map((r, i) => (
                <Link key={r.label} href={RUN_HREF[i]} className="well group flex items-center gap-3 px-3.5 py-3 transition-shadow hover:shadow-[inset_0_0_0_1px_var(--color-ink)]">
                  <BrandIcon brand={r.brand} size={32} radius={10} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium" title={r.label}>{r.label}</div>
                    <div className="mt-0.5 flex items-baseline justify-between gap-2">
                      <span className="truncate text-[11.5px] text-sub">{r.meta}</span>
                      <span className="text-[12px] font-semibold text-ink num">{r.pct}%</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#e9e8e4]">
                      <motion.div className="h-full rounded-full" style={{ background: BRANDS[r.brand].color }} initial={{ width: 0 }} animate={{ width: `${r.pct}%` }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1], delay: 0.1 + i * 0.08 }} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* stat cards */}
            <div className="grid grid-cols-4 gap-3 pt-1">
              {periodStats[period].map((s, i) => (
                <Card key={s.label + i} className="flex items-center gap-3.5 p-4">
                  <BrandIcon brand={s.brand} size={38} radius={12} />
                  <div className="min-w-0">
                    <div className="text-[12.5px] text-sub">{s.label}</div>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div key={period} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.16 }}>
                        <div className="font-display text-[24px] font-bold leading-tight tracking-[-0.02em] num">{s.value}</div>
                        <div className="truncate text-[11.5px] text-sub">{s.note}</div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </Card>
              ))}
            </div>

            {/* charts */}
            <div className="grid grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] gap-3">
              <Card className="p-5">
                <SectionTitle
                  action={
                    <div className="flex items-center gap-3.5 text-[12.5px] text-sub">
                      <span className="flex items-center gap-1.5"><span className="h-[3px] w-3.5 rounded-full bg-gradient-to-r from-[#FA7E1E] to-[#D62976]" />Views</span>
                      <span className="flex items-center gap-1.5"><span className="h-0 w-3.5 border-t-2 border-dashed border-[#A8A7A2]" />Saves</span>
                      <span className="text-faint">Last 12 weeks</span>
                    </div>
                  }
                >
                  Views & saves
                </SectionTitle>
                <div className="mt-4"><TrendChart /></div>
              </Card>

              <Card className="flex flex-col p-5">
                <SectionTitle action={<span className="text-[12.5px] text-faint">This month</span>}>Replies vs sent</SectionTitle>
                <div className="relative mt-4 grid flex-1 place-items-center">
                  <Donut value={0.18} />
                  <div className="absolute text-center">
                    <div className="font-display text-[32px] font-bold leading-none tracking-[-0.02em] num">18%</div>
                    <div className="mt-1 text-[12px] text-sub">reply rate</div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-[12px] bg-well px-3 py-2"><div className="flex items-center gap-1.5 text-[12px] text-sub"><span className="h-2 w-2 rounded-full bg-ink" />Replied</div><div className="font-display text-[17px] font-bold num">7</div></div>
                  <div className="rounded-[12px] bg-well px-3 py-2"><div className="flex items-center gap-1.5 text-[12px] text-sub"><span className="h-2 w-2 rounded-full bg-[#dcdbd6]" />Sent</div><div className="font-display text-[17px] font-bold num">38</div></div>
                </div>
              </Card>
            </div>
          </div>

          {/* ── right rail ── */}
          <aside className="space-y-8">
            <TodoList />
            <Platforms />
          </aside>
        </div>
        <div className="h-8" />
      </div>

      <AskBar />
    </div>
  );
}

function TodoList() {
  const [done, setDone] = useState<Record<number, boolean>>({});
  const left = todo.length - Object.values(done).filter(Boolean).length;
  return (
    <section>
      <SectionTitle action={<span className="text-[12.5px] text-faint num">{left} left</span>}>Left to do</SectionTitle>
      <p className="text-[13px] text-sub">Today and this week</p>
      <ul className="mt-3 space-y-2">
        {todo.map((t, i) => {
          const d = !!done[i];
          return (
            <li key={t.t} className="card group relative flex items-start gap-3 p-3.5 transition-shadow hover:shadow-[0_0_0_1.5px_#141414]">
              <button
                type="button"
                role="checkbox"
                aria-checked={d}
                aria-label={d ? `Mark “${t.t}” as not done` : `Mark “${t.t}” as done`}
                onClick={() => setDone((c) => ({ ...c, [i]: !c[i] }))}
                className={clsx(
                  "relative z-10 mt-px grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full transition-colors",
                  d ? "bg-ink text-white" : "shadow-[inset_0_0_0_1.5px_#cfcec9] hover:shadow-[inset_0_0_0_1.5px_#141414]",
                )}
              >
                <AnimatePresence>{d && <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.14 }}><Check size={12} strokeWidth={3} /></motion.span>}</AnimatePresence>
              </button>
              <Link href={t.href} className="min-w-0 flex-1 after:absolute after:inset-0 after:rounded-[18px] after:content-['']">
                <div className={clsx("text-[14px] font-medium leading-snug transition-colors", d && "text-faint line-through decoration-[#cfcec9]")}>{t.t}</div>
                <div className={clsx("mt-1 text-[12px]", t.due === "Today" && !d ? "font-semibold text-warn" : "text-sub")}>{t.due}</div>
              </Link>
              <ArrowRight size={15} className="mt-0.5 shrink-0 text-faint opacity-0 transition-opacity group-hover:opacity-100" />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Platforms() {
  return (
    <section>
      <SectionTitle action={<Link href="/settings#connections" className="text-[12.5px] text-sub hover:text-ink">Manage</Link>}>Platforms</SectionTitle>
      <ul className="mt-3 space-y-2">
        {platformStats.map((p) => (
          <li key={p.brand}>
            <Link href={p.connected ? "/upload" : "/settings#connections"} className="card flex items-center gap-3 p-2.5 pr-3.5 transition-shadow hover:shadow-[0_0_0_1.5px_#141414]">
              <BrandIcon brand={p.brand} size={34} radius={11} />
              <span className="flex-1 text-[14px] font-medium">{BRANDS[p.brand].name}</span>
              {p.connected ? (
                <span className="text-right leading-tight">
                  <span className="block font-semibold num">{p.followers}</span>
                  <span className="text-[11.5px] font-medium text-go num">{p.delta}</span>
                </span>
              ) : (
                <span className="inline-flex h-7 items-center rounded-full bg-ink px-3 text-[12px] font-medium text-white">Connect</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function AskBar() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = q.trim() || "What should I do today?";
    router.push(`/session?q=${encodeURIComponent(text)}`);
  };
  return (
    <div className="sticky bottom-0 z-20 bg-gradient-to-t from-white via-white to-white/0 px-8 pb-6 pt-12">
      <form onSubmit={submit} className="mx-auto flex max-w-[720px] items-center gap-2 rounded-[22px] bg-white p-2 pl-2.5 shadow-[var(--shadow-float)]">
        <BrandIcon brand="ai" size={32} radius={10} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="What are you thinking today?"
          aria-label="Ask SkillIQ"
          className="h-10 min-w-0 flex-1 bg-transparent px-1.5 text-[15.5px] outline-none placeholder:text-faint"
        />
        <Kbd>Enter ↵</Kbd>
        <button type="submit" aria-label="Start a session" className="ml-1 grid h-10 w-10 place-items-center rounded-[14px] bg-ink text-white transition-colors hover:bg-ink-2">
          <ArrowUp size={18} strokeWidth={2.3} />
        </button>
      </form>
    </div>
  );
}
