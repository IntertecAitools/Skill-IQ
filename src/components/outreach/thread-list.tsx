"use client";
import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronRight, Inbox, Send, ShieldCheck } from "lucide-react";
import { Button, Card, Progress, StatusPill, Tag, Well, cx } from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { threads, type Thread, sendingProvider } from "@/lib/mock";
import { filters, inboxHealth, replies, suggestedReply, type Filter } from "@/lib/outreach";

export function ThreadList({ onOpen }: { onOpen: (t: Thread) => void }) {
  const [filter, setFilter] = useState<Filter>("all");
  const statuses = filters.find((f) => f.value === filter)?.statuses;
  const shown = statuses ? threads.filter((t) => statuses.includes(t.status)) : threads;
  const count = (f: (typeof filters)[number]) => (f.statuses ? threads.filter((t) => f.statuses!.includes(t.status)).length : threads.length);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
      <Well className="p-2">
        <div className="flex items-center gap-1.5 px-1.5 pb-2 pt-1.5">
          {filters.map((f) => (
            <Tag key={f.value} active={filter === f.value} onClick={() => setFilter(f.value)} aria-pressed={filter === f.value}>
              {f.label}
              <span className={cx("num text-[12px]", filter === f.value ? "text-white/60" : "text-faint")}>{count(f)}</span>
            </Tag>
          ))}
          <span className="ml-auto pr-2 text-[12.5px] text-sub">Sorted by last activity</span>
        </div>

        <ul className="space-y-2">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((t) => (
              <motion.li
                key={t.lead}
                layout
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <button
                  onClick={() => onOpen(t)}
                  className="card group flex w-full items-center gap-3.5 p-3.5 pr-4 text-left transition-shadow hover:shadow-[var(--shadow-raise)]"
                >
                  <BrandIcon brand={sendingProvider} size={36} radius={11} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14.5px] font-semibold">{t.lead}</div>
                    <div className="truncate text-[13px] text-sub">{t.subject}</div>
                  </div>
                  <div className="hidden w-44 shrink-0 text-right text-[12.5px] leading-[1.45] sm:block">
                    <div className="text-sub">{t.last}</div>
                    {t.next !== "—" && <div className={cx(/due/.test(t.next) ? "font-semibold text-warn" : "text-ink-2")}>{t.next}</div>}
                  </div>
                  <StatusPill status={t.status} className="w-[76px] justify-center" />
                  <ChevronRight size={16} className="-mr-1 shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
          {shown.length === 0 && (
            <li className="grid place-items-center py-12 text-center text-[13px] text-sub">
              <Inbox size={20} className="mb-2 text-faint" />
              Nothing here yet
            </li>
          )}
        </ul>
      </Well>

      <aside className="space-y-3">
        <NewReplyCard onOpen={() => onOpen(threads[0])} />
        <InboxHealthCard />
      </aside>
    </div>
  );
}

function NewReplyCard({ onOpen }: { onOpen: () => void }) {
  const [sent, setSent] = useState(false);
  const r = replies["Bluebird Coffee Co."];
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2 text-[12.5px] font-semibold text-go">
        <span className="h-1.5 w-1.5 rounded-full bg-go" />
        New reply · {r.when}
      </div>
      <button onClick={onOpen} className="mt-2 text-left font-display text-[16px] font-bold tracking-[-0.01em] hover:underline">
        Bluebird Coffee Co.
      </button>
      <p className="mt-1 text-[13px] leading-[1.5] text-ink-2">“{r.quote}”</p>
      <div className="mt-4 rounded-[12px] bg-well p-3 shadow-[inset_0_0_0_1px_var(--color-hair)]">
        <div className="text-[12px] font-medium text-sub">Suggested reply</div>
        <p className="mt-1 text-[12.5px] leading-[1.5] text-ink-2">{suggestedReply}</p>
      </div>
      <Button className="mt-3 w-full" icon={sent ? Check : Send} onClick={() => setSent(true)} disabled={sent}>
        {sent ? "Reply sent" : "Send suggested reply"}
      </Button>
    </Card>
  );
}

function InboxHealthCard() {
  const h = inboxHealth;
  const rows: [string, ReactNode][] = [
    ["SPF · DKIM · DMARC", <span key="a" className="inline-flex items-center gap-1 font-semibold text-go"><ShieldCheck size={14} />{h.auth}</span>],
    ["Spam complaints", <span key="b" className="num">{h.spam}</span>],
    ["Bounces", <span key="c" className="num">{h.bounces}</span>],
  ];
  return (
    <Card className="p-5">
      <div className="font-display text-[16px] font-bold tracking-[-0.01em]">Inbox health</div>
      <ul className="mt-3 space-y-2.5 text-[13px]">
        {rows.map(([k, v]) => (
          <li key={k} className="flex items-center justify-between">
            <span className="text-sub">{k}</span>
            {v}
          </li>
        ))}
      </ul>
      <div className="mt-4">
        <div className="flex items-center justify-between text-[13px]">
          <span className="text-sub">Daily cap</span>
          <span className="num font-semibold">
            {h.sent}/{h.cap}
          </span>
        </div>
        <Progress value={(h.sent / h.cap) * 100} color="#EA4335" className="mt-2" />
        <div className="mt-2 text-[12px] text-faint">Resets at midnight · 1 email per business</div>
      </div>
    </Card>
  );
}
