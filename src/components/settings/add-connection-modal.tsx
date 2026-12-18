"use client";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Check, LoaderCircle, Search, X } from "lucide-react";
import { BrandIcon, type BrandKey } from "@/lib/brands";
import { catalog, categories, type Category } from "@/lib/settings";
import { cx } from "@/components/ui";

export function AddConnectionModal({ open, onClose, isConnected, onConnect }: { open: boolean; onClose: () => void; isConnected: (b: BrandKey) => boolean; onConnect: (b: BrandKey) => void }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "All">("All");
  const [pending, setPending] = useState<BrandKey | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => search.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return catalog.filter((i) => (cat === "All" || i.cat === cat) && (!s || i.name.toLowerCase().includes(s) || i.desc.toLowerCase().includes(s)));
  }, [q, cat]);

  function connect(b: BrandKey) {
    setPending(b);
    setTimeout(() => {
      onConnect(b);
      setPending(null);
    }, 900);
  }

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[800] grid place-items-center p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <div className="absolute inset-0 bg-[rgb(20_20_20/0.28)] backdrop-blur-[3px]" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Add a connection"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative flex h-[min(620px,86vh)] w-[min(860px,100%)] flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_0_0_1px_rgb(20_20_20/0.06),0_32px_80px_-16px_rgb(20_20_20/0.35)]"
          >
            <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-5">
              <div>
                <h2 className="font-display text-[22px] font-bold tracking-[-0.02em]">Add a connection</h2>
                <p className="mt-0.5 text-[13.5px] text-sub">Bring more of your work into SkillIQ. You can remove any connection later.</p>
              </div>
              <button onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-sub transition-colors hover:bg-hover hover:text-ink">
                <X size={18} />
              </button>
            </div>

            <div className="px-6 pb-4">
              <div className="relative">
                <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
                <input
                  ref={search}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search integrations"
                  className="h-11 w-full rounded-[14px] bg-well pl-10 pr-4 text-[14.5px] outline-none shadow-[inset_0_0_0_1px_var(--color-hair)] transition-shadow placeholder:text-faint focus:bg-white focus:shadow-[0_0_0_1.5px_var(--color-ink)]"
                />
              </div>
            </div>

            <div className="flex min-h-0 flex-1 gap-2 px-3 pb-3">
              <nav className="w-[172px] shrink-0 space-y-0.5 overflow-y-auto px-3">
                {(["All", ...categories] as const).map((c) => {
                  const n = c === "All" ? catalog.length : catalog.filter((i) => i.cat === c).length;
                  return (
                    <button
                      key={c}
                      onClick={() => setCat(c)}
                      className={cx(
                        "flex h-9 w-full items-center justify-between rounded-full px-3.5 text-[13.5px] font-medium transition-colors",
                        cat === c ? "bg-ink text-white" : "text-ink-2 hover:bg-hover",
                      )}
                    >
                      {c}
                      <span className={cx("num text-[12px]", cat === c ? "text-white/60" : "text-faint")}>{n}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="min-h-0 flex-1 overflow-y-auto rounded-[18px] bg-well p-3 shadow-[inset_0_0_0_1px_var(--color-hair)]">
                {list.length === 0 ? (
                  <div className="grid h-full place-items-center text-center text-[13.5px] text-sub">
                    <div>
                      No integration matches “{q}”.
                      <div className="mt-1 text-faint">Add it as a custom API under API keys.</div>
                    </div>
                  </div>
                ) : (
                  <ul className="grid grid-cols-2 gap-2.5">
                    {list.map((i) => {
                      const on = isConnected(i.brand);
                      const busy = pending === i.brand;
                      return (
                        <li key={i.brand} className="card flex items-center gap-3 p-3 transition-shadow hover:shadow-[var(--shadow-raise)]">
                          <BrandIcon brand={i.brand} size={38} radius={11} />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[14px] font-semibold">{i.name}</div>
                            <div className="truncate text-[12.5px] text-sub">{i.desc}</div>
                          </div>
                          {on ? (
                            <span className="inline-flex h-8 items-center gap-1 rounded-full bg-go-soft px-2.5 text-[12px] font-semibold text-go">
                              <Check size={13} strokeWidth={2.6} />
                              Added
                            </span>
                          ) : (
                            <button
                              disabled={busy}
                              onClick={() => connect(i.brand)}
                              className="inline-flex h-8 min-w-[78px] items-center justify-center gap-1.5 rounded-full bg-ink px-3 text-[12.5px] font-semibold text-white transition-colors hover:bg-ink-2 disabled:opacity-70"
                            >
                              {busy ? <LoaderCircle size={14} className="animate-spin" /> : "Connect"}
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

const noop = () => () => {};
