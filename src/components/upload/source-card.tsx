"use client";
import { motion } from "motion/react";
import { Check, Clock } from "lucide-react";
import { BRANDS, BrandIcon, type BrandKey } from "@/lib/brands";
import type { SourceStatus } from "@/lib/mock";

export type UploadSource = {
  id: string;
  brand: BrandKey;
  kind: "profile" | "file" | "reference";
  label: string;
  method: string;
  meta: string;
  status: SourceStatus;
  pct?: number;
  /** Simulated job: animates queued → running → done. */
  sim?: boolean;
};

export function SourceCard({ s, onSignIn }: { s: UploadSource; onSignIn: (id: string) => void }) {
  const color = BRANDS[s.brand].color;
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
      className="card flex min-h-[78px] items-center gap-3 p-3.5"
    >
      <BrandIcon brand={s.brand} size={38} radius={11} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[14px] font-semibold">{s.label}</div>
        <div className="truncate text-[12.5px] text-sub">
          {s.method} · {s.meta}
        </div>
        {s.status === "running" && (
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-hair">
            <div className="h-full rounded-full transition-[width] duration-500 ease-out" style={{ width: `${s.pct ?? 0}%`, background: color }} />
          </div>
        )}
      </div>
      <div className="flex shrink-0 items-center pl-1">
        {s.status === "done" && (
          <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-go">
            <Check size={14} strokeWidth={2.6} />
            Read
          </span>
        )}
        {s.status === "running" && <span className="num w-9 text-right text-[12.5px] font-semibold text-ink-2">{s.pct ?? 0}%</span>}
        {s.status === "queued" && (
          <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-faint">
            <Clock size={13} strokeWidth={2.2} />
            Queued
          </span>
        )}
        {s.status === "action" && (
          <button onClick={() => onSignIn(s.id)} className="inline-flex h-7 items-center rounded-full bg-ink px-3 text-[12px] font-semibold text-white transition-colors hover:bg-ink-2">
            Sign in
          </button>
        )}
      </div>
    </motion.li>
  );
}
