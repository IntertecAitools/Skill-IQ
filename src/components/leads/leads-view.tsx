"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence } from "motion/react";
import { ArrowUpDown, Check, ChevronDown, CircleDashed, MailCheck, Plus, Search } from "lucide-react";
import { Button, PageHeader, StatusPill, Tag, cx } from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { leads, type Lead } from "@/lib/mock";
import { LeadDetail } from "./lead-detail";

const LeadMap = dynamic(() => import("./lead-map"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 animate-pulse bg-shell" />,
});

const CATS = [
  { label: "Cafés", cat: "Café" },
  { label: "Bakeries", cat: "Bakery" },
  { label: "Brunch", cat: "Brunch" },
] as const;

function LeadCard({ lead, active, onClick }: { lead: Lead; active: boolean; onClick: () => void }) {
  return (
    <li>
      <button
        onClick={onClick}
        aria-pressed={active}
        className={cx(
          "flex w-full items-center gap-3 rounded-[14px] bg-white p-3 text-left transition-shadow",
          active ? "shadow-[0_0_0_2px_var(--color-ink),0_6px_16px_-8px_rgb(20_20_20/0.3)]" : "shadow-[var(--shadow-card)] hover:shadow-[0_0_0_1px_rgb(20_20_20/0.2),0_4px_12px_-6px_rgb(20_20_20/0.15)]",
        )}
      >
        <span
          className={cx(
            "num grid h-10 w-10 shrink-0 place-items-center rounded-[12px] font-display text-[15px] font-semibold",
            lead.score >= 80 ? "bg-ink text-white" : "bg-well text-ink shadow-[inset_0_0_0_1px_var(--color-hair)]",
          )}
        >
          {lead.score}
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14.5px] font-semibold leading-tight">{lead.name}</div>
          <div className="mt-1 truncate text-[12.5px] text-sub">
            {lead.cat} · <span className="num">{lead.dist}</span> · ★ <span className="num">{lead.rating}</span>
          </div>
        </div>
        <StatusPill status={lead.status} />
      </button>
    </li>
  );
}

export function LeadsView() {
  const [active, setActive] = useState<number | null>(null);
  const [cats, setCats] = useState<Set<string>>(() => new Set(CATS.map((c) => c.cat)));
  const [emailOnly, setEmailOnly] = useState(false);
  const [query, setQuery] = useState("Cafés, bakeries and brunch spots near Temescal");
  const [searching, setSearching] = useState(false);

  const shown = useMemo(
    () =>
      leads.filter((l) => {
        const filterable = CATS.some((c) => c.cat === l.cat);
        if (filterable && !cats.has(l.cat)) return false;
        if (emailOnly && l.conf === "DM only") return false;
        return true;
      }),
    [cats, emailOnly],
  );
  const lead = shown.find((l) => l.id === active) ?? null;

  const close = useCallback(() => setActive(null), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const toggleCat = (c: string) =>
    setCats((s) => {
      const n = new Set(s);
      if (n.has(c)) n.delete(c);
      else n.add(c);
      return n;
    });

  const find = (e: React.FormEvent) => {
    e.preventDefault();
    setSearching(true);
    setTimeout(() => setSearching(false), 900);
  };

  return (
    <div className="flex h-full min-h-[680px] flex-col animate-fade-up">
      <div className="px-8 pb-5 pt-8">
        <PageHeader
          eyebrow="Leads"
          title="Places to pitch"
          actions={
            <div className="flex w-[640px] flex-col items-end gap-3">
              <form onSubmit={find} className="flex w-full items-center gap-2 rounded-[16px] bg-white p-1.5 pl-2 shadow-[0_0_0_1px_var(--color-line),0_1px_2px_rgb(20_20_20/0.04)] transition-shadow focus-within:shadow-[0_0_0_1px_var(--color-ink),0_0_0_5px_var(--color-well)]">
                <BrandIcon brand="places" size={28} radius={9} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Describe the places you want to pitch"
                  className="min-w-0 flex-1 bg-transparent px-1 text-[14.5px] outline-none placeholder:text-faint focus-visible:outline-none"
                  placeholder="What kind of places near you?"
                />
                <Button type="submit" size="sm" icon={Search} className="h-9 px-3.5" disabled={searching}>
                  {searching ? "Finding…" : "Find"}
                </Button>
              </form>
              <div className="flex flex-wrap justify-end gap-1.5">
                {CATS.map((c) => {
                  const on = cats.has(c.cat);
                  return (
                    <Tag key={c.cat} active={on} onClick={() => toggleCat(c.cat)} aria-pressed={on}>
                      {on && <Check size={13} strokeWidth={2.5} />}
                      {c.label}
                    </Tag>
                  );
                })}
                <Tag>
                  <CircleDashed size={13} />
                  3 km radius
                  <ChevronDown size={13} className="-mr-1 text-faint" />
                </Tag>
                <Tag active={emailOnly} onClick={() => setEmailOnly((v) => !v)} aria-pressed={emailOnly}>
                  <MailCheck size={13} />
                  Email found
                </Tag>
                <Tag className="text-sub">
                  <Plus size={13} />
                  Filter
                </Tag>
              </div>
            </div>
          }
        />
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[400px_1fr] gap-3 px-8 pb-8">
        <div className="well flex min-h-0 flex-col p-2">
          <div className="flex items-center justify-between px-2 pb-2 pt-1.5 text-[12.5px] text-sub">
            <span>
              <span className="num font-semibold text-ink">64</span> places · best fit first
            </span>
            <button className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 transition-colors hover:bg-hover hover:text-ink">
              <ArrowUpDown size={12} /> Fit score
            </button>
          </div>
          <ul className={cx("min-h-0 flex-1 space-y-2 overflow-y-auto p-0.5 transition-opacity", searching && "opacity-50")}>
            {shown.map((l) => (
              <LeadCard key={l.id} lead={l} active={l.id === active} onClick={() => setActive(l.id === active ? null : l.id)} />
            ))}
            <li className="pt-1">
              <button className="h-10 w-full rounded-[14px] text-[13px] font-medium text-sub transition-colors hover:bg-hover hover:text-ink">
                Show <span className="num">54</span> more places
              </button>
            </li>
          </ul>
        </div>

        <div className="relative isolate min-h-0 overflow-hidden rounded-[18px] bg-shell shadow-[var(--shadow-card)]">
          <LeadMap leads={shown} activeId={active} onSelect={setActive} />
          <AnimatePresence>{lead && <LeadDetail key="detail" lead={lead} onClose={close} />}</AnimatePresence>
        </div>
      </div>
    </div>
  );
}
