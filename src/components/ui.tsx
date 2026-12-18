"use client";
/* Shared primitives. Every section builds from these so spacing, radii and type stay consistent.
   Spacing scale: 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40. Radii: card 18, control 12, pill full. */
import Link from "next/link";
import clsx from "clsx";
import type { ComponentProps, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { statusLabel, type LeadStatus, type SourceStatus } from "@/lib/mock";

export { clsx as cx };

/* ── Page frame ─────────────────────────────────────────── */
export function Page({ children, className, width = "max-w-[1200px]" }: { children: ReactNode; className?: string; width?: string }) {
  return <div className={clsx("mx-auto w-full px-8 pt-8 pb-16 animate-fade-up", width, className)}>{children}</div>;
}

export function PageHeader({ eyebrow, title, sub, actions }: { eyebrow?: string; title: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex items-end justify-between gap-6">
      <div className="min-w-0">
        {eyebrow && <div className="text-[13px] text-sub">{eyebrow}</div>}
        <h1 className="font-display text-[36px] font-bold leading-[1.12] tracking-[-0.022em]">{title}</h1>
        {sub && <p className="mt-1.5 max-w-[640px] text-[14px] text-sub">{sub}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}

export function SectionTitle({ children, action, className }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={clsx("flex items-center justify-between gap-4", className)}>
      <h2 className="font-display text-[17px] font-bold tracking-[-0.012em]">{children}</h2>
      {action}
    </div>
  );
}

/* ── Surfaces ───────────────────────────────────────────── */
export function Card({ className, interactive, ...p }: ComponentProps<"div"> & { interactive?: boolean }) {
  return <div {...p} className={clsx("card", interactive && "transition-shadow hover:shadow-[0_0_0_1.5px_#141414]", className)} />;
}
export function Well({ className, ...p }: ComponentProps<"div">) {
  return <div {...p} className={clsx("well", className)} />;
}

/* ── Buttons ────────────────────────────────────────────── */
type BtnVariant = "primary" | "secondary" | "ghost";
const btnBase = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[12px] font-medium transition-colors disabled:opacity-40";
const btnVar: Record<BtnVariant, string> = {
  primary: "bg-ink text-white hover:bg-ink-2",
  secondary: "bg-white text-ink shadow-[0_0_0_1px_var(--color-line)] hover:shadow-[0_0_0_1px_var(--color-ink)]",
  ghost: "text-ink hover:bg-hover",
};
const btnSize = { sm: "h-8 px-3 text-[13px]", md: "h-10 px-4 text-[14px]", lg: "h-11 px-5 text-[14.5px]", icon: "h-9 w-9 text-[14px]" };
export function Button({ variant = "primary", size = "md", icon: Icon, className, children, ...p }: ComponentProps<"button"> & { variant?: BtnVariant; size?: keyof typeof btnSize; icon?: LucideIcon }) {
  return (
    <button {...p} className={clsx(btnBase, btnVar[variant], btnSize[size], className)}>
      {Icon && <Icon size={size === "sm" ? 14 : 16} strokeWidth={2} />}
      {children}
    </button>
  );
}
export function ButtonLink({ href, variant = "primary", size = "md", icon: Icon, className, children }: { href: string; variant?: BtnVariant; size?: keyof typeof btnSize; icon?: LucideIcon; className?: string; children?: ReactNode }) {
  return (
    <Link href={href} className={clsx(btnBase, btnVar[variant], btnSize[size], className)}>
      {Icon && <Icon size={size === "sm" ? 14 : 16} strokeWidth={2} />}
      {children}
    </Link>
  );
}

/* ── Tag / chip ─────────────────────────────────────────── */
export function Tag({ className, active, ...p }: ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      {...p}
      className={clsx(
        "inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] transition-shadow",
        active ? "bg-ink text-white" : "bg-white text-ink-2 shadow-[0_0_0_1px_var(--color-line)] hover:shadow-[0_0_0_1px_var(--color-ink)]",
        className,
      )}
    />
  );
}

/* ── Segmented control ─────────────────────────────────── */
export function Segmented<T extends string>({ value, onChange, options, size = "md" }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode; icon?: LucideIcon }[]; size?: "sm" | "md" }) {
  return (
    <div role="tablist" className="inline-flex gap-0.5 rounded-[14px] bg-[#efeeea] p-1">
      {options.map((o) => {
        const on = o.value === value;
        const I = o.icon;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.value)}
            className={clsx(
              "inline-flex items-center gap-1.5 rounded-[10px] font-medium transition-all",
              size === "sm" ? "h-7 px-2.5 text-[13px]" : "h-8 px-3.5 text-[13.5px]",
              on ? "bg-white text-ink shadow-[0_1px_3px_rgb(0_0_0/0.08)]" : "text-sub hover:text-ink",
            )}
          >
            {I && <I size={15} strokeWidth={2} />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ── Status pill ───────────────────────────────────────── */
const tone: Record<string, string> = {
  replied: "bg-go-soft text-go", won: "bg-go text-white", opened: "bg-info-soft text-info", sent: "bg-well text-sub shadow-[inset_0_0_0_1px_var(--color-hair)]",
  lost: "bg-well text-faint shadow-[inset_0_0_0_1px_var(--color-hair)]", bounced: "bg-bad-soft text-bad", new: "bg-well text-sub shadow-[inset_0_0_0_1px_var(--color-hair)]",
  planned: "bg-warn-soft text-warn", drafted: "bg-violet-soft text-violet",
  done: "bg-go-soft text-go", running: "bg-info-soft text-info", queued: "bg-well text-sub", action: "bg-warn-soft text-warn",
};
export function StatusPill({ status, className }: { status: LeadStatus | SourceStatus; className?: string }) {
  return <span className={clsx("inline-flex h-6 items-center whitespace-nowrap rounded-full px-2.5 text-[12px] font-semibold", tone[status], className)}>{statusLabel[status]}</span>;
}

/* ── Progress ──────────────────────────────────────────── */
export function Progress({ value, color = "#141414", className }: { value: number; color?: string; className?: string }) {
  return (
    <div className={clsx("h-1.5 overflow-hidden rounded-full bg-hair", className)}>
      <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${value}%`, background: color }} />
    </div>
  );
}

/* ── Keyboard hint ─────────────────────────────────────── */
export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="inline-flex h-5 items-center rounded-md bg-well px-1.5 font-sans text-[11px] font-medium text-sub shadow-[inset_0_0_0_1px_var(--color-hair)]">{children}</kbd>;
}

/* ── Avatar ────────────────────────────────────────────── */
export function Avatar({ initials, size = 32 }: { initials: string; size?: number }) {
  return (
    <span className="inline-grid shrink-0 place-items-center rounded-full bg-[#fde1cf] font-semibold text-ink" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {initials}
    </span>
  );
}
