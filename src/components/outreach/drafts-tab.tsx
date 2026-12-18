"use client";
/* Drafts: scan & draft pipeline, toolbar (select, filter, sort, send, AI review) and the draft cards. */
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Brain, Check, ChevronDown, LoaderCircle, PenLine, ScanSearch, Send, ShieldCheck, Sparkles, Target } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button, Segmented, cx } from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { inboxHealth } from "@/lib/outreach";
import type { Draft } from "@/lib/drafts";
import { AiReview } from "./ai-review";
import { BizAvatar, ChannelTag, Checkbox, DraftCard } from "./draft-card";
import { SCAN_STEPS, type Store } from "./outreach-view";

type ChannelFilter = "all" | "email" | "dm";
type Sort = "match" | "reach";

export function DraftsTab({ o, onScan }: { o: Store; onScan: () => void }) {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [channel, setChannel] = useState<ChannelFilter>("all");
  const [sort, setSort] = useState<Sort>("match");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [review, setReview] = useState(false);
  const [showSent, setShowSent] = useState(false);

  const sendingIds = Object.keys(o.sending);
  // Cards stay in the list while "Sending → Sent ✓" plays, then move to the Sent group.
  const list = o.drafts
    .filter((d) => !d.sent)
    .filter((d) => channel === "all" || d.channel === channel)
    .sort((a, b) => (a.fresh === b.fresh ? (sort === "match" ? b.match - a.match : b.reach - a.reach) : a.fresh ? -1 : 1));
  const sent = o.drafts.filter((d) => d.sent);
  const selected = list.filter((d) => sel.has(d.id) && !sendingIds.includes(d.id));
  const selEmails = selected.filter((d) => d.channel === "email");
  const selDms = selected.length - selEmails.length;
  const sendable = Math.min(selEmails.length, Math.max(0, o.remaining));
  const allOn = list.length > 0 && list.every((d) => sel.has(d.id));
  const someOn = list.some((d) => sel.has(d.id));

  const toggle = (id: string) => setSel((s) => {
    const n = new Set(s);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    return n;
  });
  const clear = () => setSel(new Set());
  const sendSelected = () => {
    const ids = selEmails.slice(0, sendable).map((d) => d.id);
    o.send(ids);
    setSel((s) => new Set([...s].filter((id) => !ids.includes(id))));
  };
  const reviewList = selected.length ? selected : list;

  return (
    <>
      <ScanPanel step={o.scanStep} added={o.scanAdded} onScan={onScan} total={o.open.length} />

      <div className="sticky top-0 z-20 -mx-2 mt-6 bg-white px-2 pb-2.5 pt-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 items-center gap-2.5 rounded-[12px] pl-2 pr-1">
            <Checkbox checked={allOn} mixed={!allOn && someOn} onChange={() => (allOn ? clear() : setSel(new Set(list.map((d) => d.id))))} label="Select all drafts" />
            <span className="num w-[84px] text-[13px] text-sub">{someOn ? `${[...sel].filter((id) => list.some((d) => d.id === id)).length} selected` : "Select all"}</span>
          </div>
          <Segmented
            size="sm"
            value={channel}
            onChange={setChannel}
            options={[
              { value: "all", label: "All" },
              { value: "email", label: "Email" },
              { value: "dm", label: "Instagram DM" },
            ]}
          />
          <Segmented
            size="sm"
            value={sort}
            onChange={setSort}
            options={[
              { value: "match", label: "Best match" },
              { value: "reach", label: "Easiest to reach" },
            ]}
          />
          <div className="ml-auto flex items-center gap-2">
            {someOn && (
              <Button variant="ghost" size="sm" className="h-9" onClick={clear}>
                Clear
              </Button>
            )}
            <Button variant="secondary" size="sm" className="h-9" icon={Sparkles} onClick={() => setReview(true)} disabled={list.length === 0}>
              AI review{selected.length ? ` (${selected.length})` : ""}
            </Button>
            <Button size="sm" className="h-9" icon={Send} onClick={sendSelected} disabled={sendable === 0}>
              Send selected ({sendable})
            </Button>
          </div>
        </div>
        <div className="mt-1.5 flex items-center gap-1.5 pl-2 text-[12px] text-faint">
          <ShieldCheck size={13} />
          Max {inboxHealth.cap} a day · 1 email per business · unsubscribe line added
          <span className="num ml-1 text-sub">· {Math.max(0, o.remaining)} left today</span>
          {selDms > 0 && <span className="text-sub">· {selDms} DM{selDms > 1 ? "s" : ""} selected, send those from the card</span>}
          {selEmails.length > sendable && <span className="font-medium text-warn">· {selEmails.length - sendable} over today&apos;s cap</span>}
        </div>
      </div>

      <ul className="mt-3 space-y-3">
        <AnimatePresence initial={false} mode="popLayout">
          {list.map((d, i) => (
            <motion.li
              key={d.id}
              layout="position"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.32, delay: d.fresh ? i * 0.08 : 0, ease: [0.2, 0.8, 0.2, 1] } }}
              exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.2 } }}
            >
              <DraftCard
                d={d}
                selected={sel.has(d.id) && !o.sending[d.id]}
                onSelect={() => toggle(d.id)}
                expanded={expanded === d.id}
                onExpand={() => setExpanded((x) => (x === d.id ? null : d.id))}
                onChange={o.update}
                onSend={() => {
                  o.send([d.id]);
                  setSel((s) => {
                    const n = new Set(s);
                    n.delete(d.id);
                    return n;
                  });
                }}
                onCopyOpen={() => o.copyOpen(d)}
                onMarkSent={() => o.markDmSent(d)}
                state={o.sending[d.id]}
                dmOpened={o.dmOpened.has(d.id)}
                capLeft={o.remaining}
                templates={o.tpls}
              />
            </motion.li>
          ))}
        </AnimatePresence>
        {list.length === 0 && (
          <li className="well grid place-items-center px-6 py-14 text-center">
            <Check size={20} className="text-go" />
            <div className="mt-2 font-display text-[16px] font-bold">All caught up</div>
            <p className="mt-1 text-[13px] text-sub">Scan again to find new leads and draft pitches.</p>
            <Button className="mt-4" size="sm" icon={ScanSearch} onClick={onScan}>
              Scan & draft
            </Button>
          </li>
        )}
      </ul>

      {sent.length > 0 && <SentGroup sent={sent} open={showSent} onToggle={() => setShowSent((v) => !v)} />}

      <AiReview
        open={review}
        drafts={reviewList}
        capLeft={o.remaining}
        onClose={() => setReview(false)}
        onApply={(fixed) => fixed.forEach(o.update)}
        onSend={(ids) => {
          o.send(ids);
          setSel((s) => new Set([...s].filter((id) => !ids.includes(id))));
        }}
      />
    </>
  );
}

function SentGroup({ sent, open, onToggle }: { sent: Draft[]; open: boolean; onToggle: () => void }) {
  return (
    <section className="mt-8">
      <button onClick={onToggle} aria-expanded={open} className="flex items-center gap-2 rounded-[10px] py-1 pr-2 text-[14px] font-semibold hover:text-ink-2">
        <ChevronDown size={16} className={cx("transition-transform", !open && "-rotate-90")} />
        Sent today
        <span className="num text-[13px] font-normal text-sub">{sent.length}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.24 }} className="overflow-hidden">
            <div className="well mt-2 space-y-1 p-2">
              {sent.map((d) => (
                <li key={d.id} className="flex items-center gap-3 rounded-[12px] px-2.5 py-2">
                  <BizAvatar d={d} size={30} />
                  <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium">{d.name}</span>
                  <ChannelTag channel={d.channel} />
                  <span className="hidden w-[280px] truncate text-[13px] text-sub md:block">{d.channel === "email" ? d.subject : d.body}</span>
                  <span className={cx("inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[12px] font-semibold", d.sent === "opened" ? "bg-info-soft text-info" : "bg-go-soft text-go")}>
                    <Check size={12} strokeWidth={2.5} />
                    {d.sent === "opened" ? "Opened" : "Sent"}
                  </span>
                </li>
              ))}
            </div>
          </motion.ul>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ── Scan & draft pipeline ───────────────────────────── */
const steps: { icon: LucideIcon; label: string; detail: string; idle: string; brand?: "places" | "brain" }[] = [
  { icon: ScanSearch, label: "Scanning leads", detail: "64 places from Leads · 18 new near Temescal", idle: "Pull new places from Leads", brand: "places" },
  { icon: Brain, label: "Checking your brain & context", detail: "214 ideas · 7 themes · 6 sources", idle: "Match them to your niche", brand: "brain" },
  { icon: Target, label: "Aligning best reel + hook", detail: "Matched 3 leads to your top reels", idle: "Pick the reel and hook for each" },
  { icon: PenLine, label: "Writing drafts", detail: "2 emails · 1 Instagram DM", idle: "Email or DM, in your voice" },
];

function ScanPanel({ step, added, onScan, total }: { step: number; added: number; onScan: () => void; total: number }) {
  const running = step >= 0 && step < SCAN_STEPS;
  const finished = step >= SCAN_STEPS;
  return (
    <section aria-live="polite" className="well p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-[17px] font-bold tracking-[-0.012em]">{running ? "Scanning & drafting…" : finished ? `Scan complete · ${added ? `${added} new drafts` : "nothing new"}` : "Ready to send after scanning"}</h2>
          <p className="mt-0.5 text-[13px] text-sub">
            {running ? "Finding leads, checking them against your brain and writing pitches." : finished ? `${total} drafts ready to review and send.` : `Last scan 6:40 am · ${total} drafts waiting. Scan again for fresh leads.`}
          </p>
        </div>
        {!running && (
          <Button variant={finished ? "secondary" : "primary"} size="sm" className="h-9" icon={ScanSearch} onClick={onScan}>
            {finished ? "Scan again" : "Scan & draft"}
          </Button>
        )}
      </div>
      <ol className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-4">
        {steps.map((s, i) => {
          const state = step > i ? "done" : step === i ? "now" : "todo";
          const Icon = s.icon;
          return (
            <li key={s.label} className={cx("relative overflow-hidden rounded-[14px] bg-white p-3.5 transition-shadow duration-300", state === "now" ? "shadow-[0_0_0_1.5px_var(--color-ink)]" : "shadow-[var(--shadow-card)]")}>
              <div className="flex items-center gap-2.5">
                <span className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors duration-300", state === "done" ? "bg-ink text-white" : state === "now" ? "bg-well text-ink" : "bg-well text-faint")}>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={state} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="grid place-items-center">
                      {state === "done" ? <Check size={14} strokeWidth={2.6} /> : state === "now" ? <LoaderCircle size={14} className="animate-spin" /> : <Icon size={14} />}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span className="num text-[11.5px] text-faint">Step {i + 1}</span>
                {s.brand && <BrandIcon brand={s.brand} size={16} className="ml-auto" />}
              </div>
              <div className={cx("mt-2 text-[13.5px] font-semibold", state === "todo" && !finished && step >= 0 && "text-sub")}>{s.label}</div>
              <div className="mt-0.5 text-[12px] text-sub">{state === "todo" ? (step < 0 ? s.idle : "Waiting") : s.detail}</div>
              {state === "now" && (
                <motion.span className="absolute bottom-0 left-0 h-[2px] bg-ink" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 1.1, ease: "linear" }} />
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
