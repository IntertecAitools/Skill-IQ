"use client";
/* AI review: checks each selected draft (hook, reel, length, spam words, country, contacted before), suggests fixes, sends the ones that pass. */
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, CircleExclamationPoint, LoaderCircle, Send, Sparkles, WandSparkles } from "lucide-react";
import { Button, Progress, cx } from "@/components/ui";
import { applyFixes, reviewDraft, type Draft } from "@/lib/drafts";
import { Drawer, DrawerHead } from "./drawer";
import { BizAvatar } from "./draft-card";

export function AiReview({ open, drafts, onClose, onApply, onSend, capLeft }: { open: boolean; drafts: Draft[]; onClose: () => void; onApply: (fixed: Draft[]) => void; onSend: (ids: string[]) => void; capLeft: number }) {
  return (
    <Drawer open={open} onClose={onClose} label="AI review" width={520}>
      {open && <ReviewBody key={drafts.map((d) => d.id).join()} drafts={drafts} onClose={onClose} onApply={onApply} onSend={onSend} capLeft={capLeft} />}
    </Drawer>
  );
}

function ReviewBody({ drafts, onClose, onApply, onSend, capLeft }: { drafts: Draft[]; onClose: () => void; onApply: (fixed: Draft[]) => void; onSend: (ids: string[]) => void; capLeft: number }) {
  // Mock "streaming": reveal one draft's verdict at a time.
  const [done, setDone] = useState(0);
  useEffect(() => {
    if (done >= drafts.length) return;
    const t = setTimeout(() => setDone((n) => n + 1), done === 0 ? 650 : 420);
    return () => clearTimeout(t);
  }, [done, drafts.length]);

  const finished = done >= drafts.length;
  const results = drafts.map((d) => ({ d, checks: reviewDraft(d) }));
  const warnings = results.filter((r) => r.checks.some((c) => !c.ok));
  const passing = results.filter((r) => r.checks.every((c) => c.ok));
  const passEmails = passing.filter((r) => r.d.channel === "email").slice(0, Math.max(0, capLeft));
  const passDms = passing.filter((r) => r.d.channel === "dm").length;

  return (
    <>
      <DrawerHead
        onClose={onClose}
        icon={
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-well shadow-[inset_0_0_0_1px_var(--color-hair)]">
            <Sparkles size={18} />
          </span>
        }
        title="AI review"
        sub={finished ? `${passing.length} pass · ${warnings.length} need a fix` : `Checking ${Math.min(done + 1, drafts.length)} of ${drafts.length} drafts…`}
      />
      <div className="px-6">
        <Progress value={drafts.length ? (done / drafts.length) * 100 : 100} />
        <div className="mt-2 text-[12px] text-faint">Personal hook · reel attached · length · spam words · country · contacted before</div>
      </div>

      <ul className="mt-4 flex-1 space-y-2 overflow-y-auto px-6 pb-4">
        {results.map(({ d, checks }, i) => {
          const ready = i < done;
          const bad = checks.filter((c) => !c.ok);
          return (
            <li key={d.id} className="card p-3.5">
              <div className="flex items-center gap-3">
                <BizAvatar d={d} size={34} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] font-semibold">{d.name}</div>
                  <div className="truncate text-[12.5px] text-sub">{d.channel === "email" ? d.subject : "Instagram DM"}</div>
                </div>
                {!ready ? (
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] text-sub">
                    <LoaderCircle size={14} className="animate-spin" /> Checking
                  </span>
                ) : bad.length ? (
                  <span className="inline-flex h-6 items-center rounded-full bg-warn-soft px-2.5 text-[12px] font-semibold text-warn">
                    {bad.length} to fix
                  </span>
                ) : (
                  <span className="inline-flex h-6 items-center gap-1 rounded-full bg-go-soft px-2.5 text-[12px] font-semibold text-go">
                    <Check size={13} strokeWidth={2.5} /> Pass
                  </span>
                )}
              </div>
              <AnimatePresence initial={false}>
                {ready && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.22 }} className="overflow-hidden">
                    <div className="mt-3 flex flex-wrap gap-1.5 pl-[46px]">
                      {checks.map((c) =>
                        c.ok ? (
                          <span key={c.id} className="inline-flex h-6 items-center gap-1 rounded-full bg-well px-2 text-[11.5px] text-sub shadow-[inset_0_0_0_1px_var(--color-hair)]">
                            <Check size={12} className="text-go" strokeWidth={2.5} />
                            {c.label}
                          </span>
                        ) : null,
                      )}
                    </div>
                    {bad.length > 0 && (
                      <ul className="mt-2 space-y-1.5 pl-[46px]">
                        {bad.map((c) => (
                          <li key={c.id} className="flex items-start gap-2 rounded-[10px] bg-warn-soft/60 px-2.5 py-2 text-[12.5px]">
                            <CircleExclamationPoint size={14} className="mt-px shrink-0 text-warn" />
                            <span>
                              <span className="font-semibold">{c.bad}.</span> <span className="text-ink-2">{c.fix}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>

      <div className="space-y-2 px-6 pb-6 pt-3 shadow-[0_-1px_0_var(--color-hair)]">
        {finished && passDms > 0 && <div className="text-[12px] text-sub">{passDms} DM{passDms > 1 ? "s" : ""} pass. Send those from the card with Copy & open Instagram.</div>}
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" icon={WandSparkles} disabled={!finished || warnings.length === 0} onClick={() => onApply(warnings.map((w) => applyFixes(w.d)))}>
            Apply fixes{warnings.length ? ` (${warnings.length})` : ""}
          </Button>
          <Button
            className={cx("flex-1")}
            icon={Send}
            disabled={!finished || passEmails.length === 0}
            onClick={() => {
              onSend(passEmails.map((r) => r.d.id));
              onClose();
            }}
          >
            Send all that pass ({passEmails.length})
          </Button>
        </div>
      </div>
    </>
  );
}
