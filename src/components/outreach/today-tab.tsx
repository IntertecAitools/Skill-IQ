"use client";
/* Today: what you have today and the possible next moves. */
import { ArrowRight, ChevronRight, Clock, PenLine, Reply, ScanSearch, Send } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button, SectionTitle } from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { creator, sendingProvider } from "@/lib/mock";
import { inboxHealth, replies } from "@/lib/outreach";
import { BizAvatar, ChannelTag, Meter } from "./draft-card";
import type { Store, Tab } from "./outreach-view";

export function TodayTab({ o, go, onScan }: { o: Store; go: (t: Tab, extra?: string) => void; onScan: () => void }) {
  const ready = o.open.length;
  const left = Math.max(0, o.remaining);
  const top = [...o.open].sort((a, b) => b.match - a.match).slice(0, 3);
  const r = replies["Bluebird Coffee Co."];

  const stats: { label: string; value: string; note: string; icon: LucideIcon; onClick: () => void }[] = [
    { label: "Drafts ready to send", value: String(ready), note: `${o.open.filter((d) => d.channel === "dm").length} are Instagram DMs`, icon: PenLine, onClick: () => go("drafts") },
    { label: "Follow-ups due", value: "2", note: "Lakeshore · Juniper", icon: Clock, onClick: () => go("tracker") },
    { label: "New replies", value: "1", note: `Bluebird · ${r.when}`, icon: Reply, onClick: () => go("tracker", "&open=bluebird") },
    { label: "Sends left today", value: String(left), note: `of ${inboxHealth.cap} · resets at midnight`, icon: Send, onClick: () => go("drafts") },
  ];

  const moves: { title: string; sub: string; icon: LucideIcon | null; brand?: "instagram" | "places"; cta: string; onClick: () => void; primary?: boolean }[] = [
    { title: `Review ${ready} drafts ready to send`, sub: "AI review checks hooks, length and spam words first", icon: PenLine, cta: "Open drafts", onClick: () => go("drafts"), primary: true },
    { title: "Reply to Bluebird Coffee Co.", sub: "They asked for your rates for 2 reels", icon: null, cta: "Reply", onClick: () => go("tracker", "&open=bluebird") },
    { title: "2 follow-ups due today", sub: "Lakeshore Bagel Works and Juniper Brunch House", icon: Clock, cta: "See tracker", onClick: () => go("tracker") },
    { title: "Scan 18 new leads near Temescal", sub: "Check them against your brain and write drafts", icon: ScanSearch, brand: "places", cta: "Scan & draft", onClick: onScan },
  ];

  return (
    <>
      <p className="font-display text-[22px] font-bold tracking-[-0.015em]">
        Good morning, {creator.first}. <span className="text-sub">Here&apos;s what you have today.</span>
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <button key={s.label} onClick={s.onClick} className="card group p-4 text-left transition-shadow hover:shadow-[var(--shadow-raise)]">
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-sub">{s.label}</span>
              <s.icon size={16} className="text-faint transition-colors group-hover:text-ink" />
            </div>
            <div className="num mt-1 font-display text-[30px] font-bold leading-[1.15] tracking-[-0.02em]">{s.value}</div>
            <div className="text-[12px] text-sub">{s.note}</div>
          </button>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <section>
          <SectionTitle>Possible next moves</SectionTitle>
          <ul className="mt-3 space-y-3">
            {moves.map((m) => (
              <li key={m.title}>
                <button onClick={m.onClick} className="card group flex w-full items-center gap-3.5 p-4 text-left transition-[box-shadow,transform] hover:-translate-y-px hover:shadow-[var(--shadow-raise)]">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-well shadow-[inset_0_0_0_1px_var(--color-hair)]">
                    {m.icon ? <m.icon size={17} /> : <BrandIcon brand={sendingProvider} size={20} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-semibold">{m.title}</span>
                    <span className="block truncate text-[13px] text-sub">{m.sub}</span>
                  </span>
                  <span className={m.primary ? "inline-flex h-8 items-center gap-1.5 rounded-[10px] bg-ink px-3 text-[13px] font-medium text-white" : "inline-flex items-center gap-1 text-[13px] font-medium text-sub group-hover:text-ink"}>
                    {m.cta}
                    <ChevronRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <SectionTitle
            action={
              <Button variant="ghost" size="sm" onClick={() => go("drafts")}>
                See all drafts <ArrowRight size={14} />
              </Button>
            }
          >
            Top drafts
          </SectionTitle>
          <ul className="mt-3 space-y-3">
            {top.map((d) => (
              <li key={d.id}>
                <button onClick={() => go("drafts")} className="card group flex w-full items-center gap-3.5 p-4 text-left transition-[box-shadow,transform] hover:-translate-y-px hover:shadow-[var(--shadow-raise)]">
                  <BizAvatar d={d} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[14.5px] font-semibold">{d.name}</span>
                      <span className="truncate text-[12.5px] text-sub">{d.ig}</span>
                    </span>
                    <span className="mt-1 flex items-center gap-2">
                      <ChannelTag channel={d.channel} />
                      <span className="truncate text-[13px] text-sub">{d.channel === "email" ? d.subject : d.body}</span>
                    </span>
                  </span>
                  <span className="hidden gap-3 sm:flex">
                    <Meter label="Match" value={d.match} />
                    <Meter label="Reach" value={d.reach} note={d.reachNote} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
