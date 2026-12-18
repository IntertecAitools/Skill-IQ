"use client";
/* Right-side drawer used by AI review and the template editor. Escape closes, focus moves inside. */
import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

export function Drawer({ open, onClose, label, width = 480, children }: { open: boolean; onClose: () => void; label: string; width?: number; children: ReactNode }) {
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus], button")?.focus(), 30);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(t);
      prev?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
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
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            style={{ width }}
            className="fixed bottom-2.5 right-2.5 top-2.5 z-[701] flex max-w-[calc(100vw-20px)] flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_0_0_1px_rgb(20_20_20/0.06),0_24px_64px_-12px_rgb(20_20_20/0.28)]"
            initial={{ x: 32, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 24, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {children}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function DrawerHead({ title, sub, icon, onClose }: { title: ReactNode; sub?: ReactNode; icon?: ReactNode; onClose: () => void }) {
  return (
    <div className="flex items-start gap-3 px-6 pb-4 pt-6">
      {icon}
      <div className="min-w-0 flex-1">
        <div className="truncate font-display text-[20px] font-bold leading-tight tracking-[-0.015em]">{title}</div>
        {sub && <div className="mt-0.5 text-[13px] text-sub">{sub}</div>}
      </div>
      <button onClick={onClose} aria-label="Close" className="-mr-2 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-[12px] text-sub hover:bg-hover hover:text-ink">
        <X size={18} />
      </button>
    </div>
  );
}
