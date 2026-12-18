"use client";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Clock, Mail, MailOpen, Reply, Handshake, X, MailX } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button, StatusPill, cx } from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { sendingProvider } from "@/lib/mock";
import type { Thread } from "@/lib/mock";
import { replies, timelineFor, type Step } from "@/lib/outreach";

const stepIcon: Record<string, LucideIcon> = { "Pitch sent": Mail, Opened: MailOpen, Replied: Reply, Deal: Handshake, Bounced: MailX };

export function ThreadDrawer({ thread, onClose }: { thread: Thread | null; onClose: () => void }) {
  useEffect(() => {
    if (!thread) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [thread, onClose]);

  return (
    <AnimatePresence>
      {thread && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 z-[700] bg-[rgb(20_20_20/0.16)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.aside
            key="panel"
            role="dialog"
            aria-label={`${thread.lead} thread`}
            className="fixed bottom-2.5 right-2.5 top-2.5 z-[701] flex w-[440px] max-w-[calc(100vw-20px)] flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_0_0_1px_rgb(20_20_20/0.06),0_24px_64px_-12px_rgb(20_20_20/0.28)]"
            initial={{ x: 32, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 24, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <DrawerBody key={thread.lead} thread={thread} onClose={onClose} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function DrawerBody({ thread: t, onClose }: { thread: Thread; onClose: () => void }) {
  const steps = timelineFor(t);
  const reply = replies[t.lead];
  const [done, setDone] = useState(false);
  const hasNext = t.next && t.next !== "—";

  return (
    <>
      <div className="flex items-start gap-3 px-6 pb-5 pt-6">
        <BrandIcon brand={sendingProvider} size={40} radius={12} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-[20px] font-bold leading-tight tracking-[-0.015em]">{t.lead}</div>
          <div className="mt-0.5 truncate text-[13px] text-sub">{t.subject}</div>
        </div>
        <button onClick={onClose} aria-label="Close" className="-mr-2 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-[12px] text-sub hover:bg-hover hover:text-ink">
          <X size={18} />
        </button>
      </div>

      <div className="flex items-center gap-2 px-6 text-[12.5px] text-sub">
        <StatusPill status={t.status} />
        <span>Sent {t.sent} via Gmail</span>
      </div>

      <div className="mt-6 flex-1 overflow-y-auto px-6 pb-6">
        <div className="text-[13px] font-medium text-sub">Timeline</div>
        <ol className="mt-3">
          {steps.map((s, i) => (
            <TimelineRow key={s.label} step={s} last={i === steps.length - 1}>
              {s.label === "Replied" && reply && s.state === "done" && (
                <figure className="mt-2.5 rounded-[14px] bg-well p-3.5 shadow-[inset_0_0_0_1px_var(--color-hair)]">
                  <blockquote className="text-[13.5px] leading-[1.55] text-ink">“{reply.quote}”</blockquote>
                  <figcaption className="mt-1.5 text-[12px] text-sub">— {reply.from}, {reply.when}</figcaption>
                </figure>
              )}
            </TimelineRow>
          ))}
        </ol>

        {hasNext && (
          <div className="card mt-6 p-4">
            <div className="text-[12.5px] font-medium text-sub">Next step</div>
            <div className={cx("mt-0.5 font-display text-[16px] font-semibold tracking-[-0.01em]", /due/.test(t.next) && "text-warn")}>{t.next}</div>
            <Button className="mt-3 w-full" icon={done ? Check : ArrowRight} onClick={() => setDone(true)} disabled={done}>
              {done ? "Done" : actionLabel(t)}
            </Button>
          </div>
        )}
      </div>
    </>
  );
}

function actionLabel(t: Thread) {
  if (t.status === "replied") return "Draft rate card reply";
  if (t.status === "won") return "Add shoot to calendar";
  if (t.status === "bounced") return "Find a new contact";
  if (t.status === "planned" || t.status === "drafted") return "Review pitch";
  return "Schedule follow-up";
}

function TimelineRow({ step, last, children }: { step: Step; last: boolean; children?: ReactNode }) {
  const Icon = stepIcon[step.label] ?? Clock;
  const tone =
    step.state === "done" ? "bg-ink text-white" : step.state === "bad" ? "bg-bad-soft text-bad" : step.state === "now" ? "bg-white text-ink shadow-[0_0_0_1.5px_var(--color-ink)]" : "bg-well text-faint shadow-[inset_0_0_0_1px_var(--color-hair)]";
  return (
    <li className="relative flex gap-3.5 pb-5 last:pb-0">
      {!last && <span className={cx("absolute left-[15px] top-9 bottom-1 w-[2px] rounded-full", step.state === "done" ? "bg-ink/80" : "bg-hair")} />}
      <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-full", tone)}>
        <Icon size={15} strokeWidth={2} />
      </span>
      <div className="min-w-0 flex-1 pt-1">
        <div className={cx("text-[14px] font-semibold", step.state === "todo" && "text-faint")}>{step.label}</div>
        <div className={cx("text-[12.5px]", step.state === "bad" ? "text-bad" : "text-sub")}>{step.when}</div>
        {children}
      </div>
    </li>
  );
}
