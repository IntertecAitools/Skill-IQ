"use client";
import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import clsx from "clsx";
import { ArrowUpRight, Check, Copy, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { BrandIcon } from "@/lib/brands";
import { formatSize, tokenize, type ChatMessage } from "@/lib/session";

/** Renders **bold**. An unclosed ** (mid-stream) bolds the rest, so nothing flickers. */
function Rich({ text }: { text: string }) {
  const parts = text.split("**");
  return <>{parts.map((p, i) => (i % 2 ? <strong key={i} className="font-semibold text-ink">{p}</strong> : <span key={i}>{p}</span>))}</>;
}

function IconAction({ label, onClick, active, children }: { label: string; onClick: () => void; active?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={clsx("grid h-8 w-8 place-items-center rounded-[10px] transition-colors hover:bg-hover hover:text-ink", active ? "text-ink" : "text-faint")}
    >
      {children}
    </button>
  );
}

export function UserMessage({ m }: { m: ChatMessage }) {
  const chips = [...(m.attachments ?? []).map((a) => ({ id: a.id, brand: a.brand, label: a.name, meta: formatSize(a.size) })), ...(m.context ?? []).map((c) => ({ id: c.id, brand: c.brand, label: c.label, meta: "" }))];
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }} className="flex flex-col items-end gap-2 pl-16">
      {chips.length > 0 && (
        <div className="flex flex-wrap justify-end gap-1.5">
          {chips.map((c) => (
            <span key={c.id} className="inline-flex h-8 max-w-[240px] items-center gap-2 rounded-full bg-white pl-1 pr-3 text-[12.5px] shadow-[0_0_0_1px_var(--color-line)]">
              <BrandIcon brand={c.brand} size={24} radius={12} />
              <span className="truncate font-medium">{c.label}</span>
              {c.meta && <span className="shrink-0 text-faint num">{c.meta}</span>}
            </span>
          ))}
        </div>
      )}
      {m.text && <div className="whitespace-pre-wrap rounded-[20px] rounded-br-[6px] bg-well px-4 py-2.5 text-[15px] leading-relaxed text-ink shadow-[inset_0_0_0_1px_var(--color-hair)]">{m.text}</div>}
    </motion.div>
  );
}

export function AssistantMessage({ m, isLast, onRegenerate }: { m: ChatMessage; isLast: boolean; onRegenerate: () => void }) {
  const [copied, setCopied] = useState(false);
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const tokens = tokenize(m.text);
  const visible = m.phase === "streaming" ? tokens.slice(0, m.shown ?? 0).join("") : m.text;
  const done = m.phase === "done";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(m.text.replace(/\*\*/g, ""));
    } catch {
      /* clipboard may be blocked; still show feedback */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }} className="group flex gap-3.5">
      <BrandIcon brand="ai" size={30} radius={10} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <div className="flex h-[30px] items-center gap-2 text-[13px]">
          <span className="font-display font-bold">SkillIQ</span>
          {m.model && <span className="text-faint">{m.model}</span>}
        </div>

        {m.phase === "thinking" ? (
          <div className="mt-1 flex items-center gap-2 text-[14.5px] text-sub">
            <span className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-sub" animate={{ opacity: [0.25, 1, 0.25] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }} />
              ))}
            </span>
            Reading your brain and leads…
          </div>
        ) : (
          <p className="mt-0.5 text-[15px] leading-[1.7] text-ink-2">
            <Rich text={visible} />
            {m.phase === "streaming" && <span className="ml-0.5 inline-block h-[1.05em] w-[7px] translate-y-[3px] animate-pulse rounded-[2px] bg-ink" />}
          </p>
        )}

        {done && m.actions && m.actions.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.05 }} className="mt-3.5 flex flex-wrap gap-2">
            {m.actions.map((a) => (
              <Link key={a.href} href={a.href} className="group/a inline-flex h-9 items-center gap-2 rounded-full bg-white pl-1.5 pr-3.5 text-[13.5px] font-medium shadow-[0_0_0_1px_var(--color-line)] transition-shadow hover:shadow-[0_0_0_1px_var(--color-ink)]">
                <BrandIcon brand={a.brand} size={24} radius={12} />
                {a.label}
                <ArrowUpRight size={14} className="text-faint transition-transform group-hover/a:-translate-y-px group-hover/a:translate-x-px group-hover/a:text-ink" />
              </Link>
            ))}
          </motion.div>
        )}

        {done && (
          <div className={clsx("-ml-1.5 mt-2 flex items-center gap-0.5 transition-opacity", isLast ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100")}>
            <IconAction label={copied ? "Copied" : "Copy"} onClick={copy}>{copied ? <Check size={15} className="text-go" /> : <Copy size={15} />}</IconAction>
            {isLast && <IconAction label="Regenerate" onClick={onRegenerate}><RotateCcw size={15} /></IconAction>}
            <IconAction label="Good reply" active={vote === "up"} onClick={() => setVote((v) => (v === "up" ? null : "up"))}><ThumbsUp size={15} fill={vote === "up" ? "currentColor" : "none"} /></IconAction>
            <IconAction label="Bad reply" active={vote === "down"} onClick={() => setVote((v) => (v === "down" ? null : "down"))}><ThumbsDown size={15} fill={vote === "down" ? "currentColor" : "none"} /></IconAction>
          </div>
        )}
      </div>
    </motion.div>
  );
}
