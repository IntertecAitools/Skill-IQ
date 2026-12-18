"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { AtSign, BadgeCheck, CalendarPlus, Check, Clock, MapPin, Paperclip, Send, Star, X } from "lucide-react";
import { Button, cx } from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { pitchFor, reels, type Lead } from "@/lib/mock";

function Label({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <h3 className="font-display text-[14.5px] font-bold tracking-[-0.01em]">{children}</h3>
      {aside && <span className="text-[12px] text-sub">{aside}</span>}
    </div>
  );
}

const chip = "inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-2.5 text-[12.5px] text-ink-2 shadow-[0_0_0_1px_var(--color-line)]";

export function LeadDetail({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  return (
    <motion.aside
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
      className="absolute bottom-3 right-3 top-3 z-[500] flex w-[370px] flex-col overflow-hidden rounded-[18px] bg-white shadow-[0_0_0_1px_rgb(20_20_20/0.06),0_18px_48px_-12px_rgb(20_20_20/0.28)]"
      aria-label={`${lead.name} details`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <DetailBody key={lead.id} lead={lead} onClose={onClose} />
      </AnimatePresence>
    </motion.aside>
  );
}

function DetailBody({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const p = pitchFor(lead);
  const reel = reels.find((r) => r.title === lead.reel);
  const [planned, setPlanned] = useState(lead.status === "planned");
  const [sent, setSent] = useState(["sent", "opened", "replied", "won"].includes(lead.status));
  const dm = lead.conf === "DM only";

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="flex min-h-0 flex-1 flex-col"
    >
      {/* header */}
      <div className="flex items-center gap-3 px-5 pb-4 pt-5">
        <span
          className={cx("num grid h-12 w-12 shrink-0 place-items-center rounded-[14px] font-display text-[18px] font-semibold", lead.score >= 80 ? "bg-ink text-white" : "bg-well text-ink shadow-[inset_0_0_0_1px_var(--color-hair)]")}
        >
          {lead.score}
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate font-display text-[18px] font-bold tracking-[-0.015em]">{lead.name}</div>
          <div className="mt-0.5 text-[13px] text-sub">
            {lead.cat} · {lead.dist} away
          </div>
        </div>
        <button
          onClick={onClose}
          aria-label="Close"
          title="Close (Esc)"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] text-sub transition-colors hover:bg-hover hover:text-ink"
        >
          <X size={17} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
        <div className="flex flex-wrap gap-1.5">
          <span className={chip}>{lead.cat}</span>
          <span className={chip}>
            <Star size={12} className="text-[#F5A623]" fill="currentColor" />
            <span className="num">{lead.rating}</span>
            <span className="num text-sub">({lead.reviews.toLocaleString()})</span>
          </span>
          <span className={chip}>
            <MapPin size={12} className="text-sub" />
            {lead.dist}
          </span>
          <span className={chip}>
            <Clock size={12} className="text-go" />
            {lead.hours}
          </span>
        </div>

        <section className="mt-6">
          <Label>Why it fits</Label>
          <ul className="space-y-1.5 text-[13.5px] leading-snug">
            {lead.reasons.map((r) => (
              <li key={r} className="flex gap-2">
                <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-go-soft text-go">
                  <Check size={11} strokeWidth={3} />
                </span>
                {r}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6">
          <Label>Matches your brain</Label>
          <div className="flex flex-wrap gap-1.5">
            {lead.matches.map((m) => (
              <Link key={m} href={`/brain?focus=${encodeURIComponent(m)}`} className={cx(chip, "pl-1 transition-shadow hover:shadow-[0_0_0_1px_var(--color-ink)]")}>
                <BrandIcon brand="brain" size={20} radius={10} />
                {m}
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <Label aside={lead.ig}>What they post</Label>
          <ul className="space-y-2 text-[13px] text-ink-2">
            {lead.recent.map((r, i) => (
              <li key={r} className="flex items-center gap-2.5">
                <BrandIcon brand={i === 0 ? "instagram" : "facebook"} size={22} radius={7} />
                <span className="min-w-0 flex-1 leading-snug">{r}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6 grid grid-cols-2 gap-2">
          <div className="well rounded-[14px] p-3">
            <div className="flex items-center gap-1 text-[11.5px] text-sub">
              {dm ? <AtSign size={12} /> : <BadgeCheck size={12} className={lead.conf === "Verified" ? "text-go" : ""} />}
              Contact · {lead.conf}
            </div>
            <div className="mt-1 truncate text-[13px] font-semibold" title={lead.contact}>
              {lead.contact}
            </div>
          </div>
          <div className="well rounded-[14px] p-3">
            <div className="text-[11.5px] text-sub">Likely offer</div>
            <div className="mt-1 truncate text-[13px] font-semibold">{lead.offer}</div>
          </div>
        </section>

        <section className="mt-6">
          <Label aside={dm ? "Instagram DM" : "From your Gmail"}>Pitch draft</Label>
          <div className="well rounded-[14px] p-3.5">
            <div className="text-[13.5px] font-semibold leading-snug">{p.subject}</div>
            <div className="mt-1.5 max-h-40 overflow-y-auto whitespace-pre-line pr-1 text-[13px] leading-relaxed text-sub">{p.body}</div>
            <div className="mt-3 flex items-center gap-2.5 rounded-[12px] bg-white p-2 shadow-[var(--shadow-card)]">
              <BrandIcon brand={reel?.brand ?? "instagram"} size={30} radius={9} />
              <div className="min-w-0 flex-1 leading-tight">
                <div className="truncate text-[13px] font-semibold">{lead.reel}</div>
                <div className="num text-[11.5px] text-sub">
                  {reel?.views ?? "30K"} views · {reel?.saves ?? "2K"} saves
                </div>
              </div>
              <Paperclip size={14} className="mr-1 text-faint" />
            </div>
          </div>
        </section>
      </div>

      <div className="flex gap-2 px-5 pb-5 pt-3 shadow-[0_-12px_16px_-12px_rgb(20_20_20/0.12)]">
        <Button variant="secondary" className="flex-1" icon={planned ? Check : CalendarPlus} onClick={() => setPlanned((v) => !v)}>
          {planned ? "In your plan" : "Add to plan"}
        </Button>
        {sent ? (
          <span className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[12px] bg-go-soft text-[14px] font-medium text-go">
            <Check size={16} strokeWidth={2.5} />
            Sent
          </span>
        ) : (
          <Button className="flex-1" icon={Send} onClick={() => setSent(true)}>
            {dm ? "Send DM" : "Send"}
          </Button>
        )}
      </div>
    </motion.div>
  );
}
