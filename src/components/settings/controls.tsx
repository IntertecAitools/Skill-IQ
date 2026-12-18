"use client";
/* Settings form controls: toggle, inputs, slider, rows, badges and a tiny toast. */
import { createContext, useCallback, useContext, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { cx } from "@/components/ui";
import type { ConnStatus, Method } from "@/lib/settings";

/* ── Toggle ─────────────────────────────────────────────── */
export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative inline-flex h-6 w-[42px] shrink-0 items-center rounded-full p-[3px] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40",
        checked ? "bg-ink" : "bg-[#dddcd7] hover:bg-[#d2d1cc]",
      )}
    >
      <span
        className={cx(
          "h-[18px] w-[18px] rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-transform duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
          checked ? "translate-x-[18px]" : "translate-x-0",
        )}
      />
    </button>
  );
}

/* ── Inputs ─────────────────────────────────────────────── */
export const fieldCls =
  "h-10 w-full rounded-[12px] bg-white px-3.5 text-[14px] text-ink shadow-[0_0_0_1px_var(--color-line)] outline-none transition-shadow placeholder:text-faint hover:shadow-[0_0_0_1px_#cfcec9] focus:shadow-[0_0_0_1.5px_var(--color-ink),0_0_0_5px_rgb(20_20_20/0.06)]";

export function Input({ className, icon, ...p }: ComponentProps<"input"> & { icon?: ReactNode }) {
  if (!icon) return <input {...p} className={cx(fieldCls, className)} />;
  return (
    <div className={cx("relative", className)}>
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint">{icon}</span>
      <input {...p} className={cx(fieldCls, "pl-9")} />
    </div>
  );
}

export function Textarea({ className, ...p }: ComponentProps<"textarea">) {
  return <textarea {...p} className={cx(fieldCls, "h-auto resize-none py-2.5 leading-relaxed", className)} />;
}

export function Select({ className, children, ...p }: ComponentProps<"select">) {
  return (
    <div className={cx("relative", className)}>
      <select {...p} className={cx(fieldCls, "cursor-pointer appearance-none pr-9")}>
        {children}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sub" />
    </div>
  );
}

/* ── Slider ─────────────────────────────────────────────── */
export function Slider({ value, min, max, step = 1, onChange, label, format }: { value: number; min: number; max: number; step?: number; onChange: (v: number) => void; label: string; format?: (v: number) => string }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex items-center gap-4">
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ background: `linear-gradient(to right, var(--color-ink) ${pct}%, #e4e3df ${pct}%)` }}
        className={cx(
          "h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none",
          "[&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_0_0_1.5px_var(--color-ink),0_2px_6px_rgb(0_0_0/0.15)] [&::-webkit-slider-thumb]:transition-transform hover:[&::-webkit-slider-thumb]:scale-110",
          "[&::-moz-range-thumb]:h-[18px] [&::-moz-range-thumb]:w-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-[0_0_0_1.5px_var(--color-ink)]",
        )}
      />
      <span className="num min-w-[56px] whitespace-nowrap rounded-[10px] bg-well px-2.5 py-1 text-center text-[13px] font-semibold shadow-[inset_0_0_0_1px_var(--color-hair)]">{format ? format(value) : value}</span>
    </div>
  );
}

/* ── Layout helpers ─────────────────────────────────────── */
export function SectionHead({ title, sub, action }: { title: string; sub?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-6">
      <div>
        <h2 className="font-display text-[24px] font-bold leading-tight tracking-[-0.02em]">{title}</h2>
        {sub && <p className="mt-1 max-w-[560px] text-[13.5px] text-sub">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

/** A titled group inside a section. */
export function Group({ title, sub, action, children, className }: { title?: ReactNode; sub?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx("card p-1.5", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-4 px-4 pb-2 pt-3.5">
          <div className="min-w-0">
            {title && <h3 className="font-display text-[16px] font-bold tracking-[-0.01em]">{title}</h3>}
            {sub && <p className="mt-0.5 text-[13px] text-sub">{sub}</p>}
          </div>
          {action}
        </div>
      )}
      <div className="space-y-0.5">{children}</div>
    </section>
  );
}

/** Label on the left, control on the right. */
export function Row({ label, hint, children, className, align = "center" }: { label: ReactNode; hint?: ReactNode; children: ReactNode; className?: string; align?: "center" | "start" }) {
  return (
    <div className={cx("flex gap-8 rounded-[14px] px-4 py-3.5", align === "center" ? "items-center" : "items-start", className)}>
      <div className="min-w-0 flex-1">
        <div className="text-[14px] font-medium">{label}</div>
        {hint && <div className="mt-0.5 text-[12.5px] text-sub">{hint}</div>}
      </div>
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  );
}

/* ── Badges ─────────────────────────────────────────────── */
export function MethodBadge({ method }: { method: Method }) {
  return <span className="inline-flex h-[22px] items-center whitespace-nowrap rounded-full bg-well px-2 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_var(--color-hair)]">{method}</span>;
}

const statusTone: Record<ConnStatus, [string, string, string]> = {
  connected: ["Connected", "text-go", "bg-go"],
  signin: ["Needs sign-in", "text-warn", "bg-warn"],
  off: ["Not connected", "text-faint", "bg-[#cfcec9]"],
};
export function StatusDot({ status, label }: { status: ConnStatus; label?: string }) {
  const [text, color, dot] = statusTone[status];
  return (
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px] font-medium", color)}>
      <span className={cx("h-1.5 w-1.5 rounded-full", dot)} />
      {label ?? text}
    </span>
  );
}

/* ── Small pill buttons for rows ────────────────────────── */
export function PillBtn({ tone = "outline", className, ...p }: ComponentProps<"button"> & { tone?: "outline" | "dark" | "ghost" | "danger" }) {
  return (
    <button
      type="button"
      {...p}
      className={cx(
        "inline-flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[12.5px] font-semibold transition-all disabled:opacity-50",
        tone === "outline" && "bg-white text-ink shadow-[0_0_0_1px_var(--color-line)] hover:shadow-[0_0_0_1px_var(--color-ink)]",
        tone === "dark" && "bg-ink text-white hover:bg-ink-2",
        tone === "ghost" && "text-sub hover:bg-hover hover:text-ink",
        tone === "danger" && "text-bad hover:bg-bad-soft",
        className,
      )}
    />
  );
}

/* ── Toast ──────────────────────────────────────────────── */
type ToastCtx = (msg: string) => void;
const Ctx = createContext<ToastCtx>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<{ id: number; msg: string }[]>([]);
  const n = useRef(0);
  const push = useCallback((msg: string) => {
    const id = n.current++;
    setItems((cur) => [...cur.slice(-2), { id, msg }]);
    setTimeout(() => setItems((cur) => cur.filter((t) => t.id !== id)), 2600);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-6 left-1/2 z-[900] flex -translate-x-1/2 flex-col items-center gap-2">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
              className="flex items-center gap-2 rounded-full bg-ink py-2.5 pl-3 pr-4 text-[13px] font-medium text-white shadow-[0_12px_32px_-8px_rgb(0_0_0/0.35)]"
            >
              <span className="grid h-5 w-5 place-items-center rounded-full bg-white/15">
                <Check size={12} strokeWidth={3} />
              </span>
              {t.msg}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
