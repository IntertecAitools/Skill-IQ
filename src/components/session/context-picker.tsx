"use client";
import { useImperativeHandle, useMemo, useRef, useState, type Ref, type RefObject } from "react";
import clsx from "clsx";
import { Check, Search } from "lucide-react";
import { BrandIcon } from "@/lib/brands";
import { contextGroups, type ContextItem } from "@/lib/session";
import { Popover } from "./popover";

export type ContextPickerHandle = { handleKey: (e: React.KeyboardEvent) => boolean };

/** "Use from context": sources, folders, brain themes and leads, with search. */
export function ContextPicker({
  open, onClose, onPick, selected, query, onQueryChange, typed, anchorRef, ref,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (item: ContextItem) => void;
  selected: string[];
  query: string;
  onQueryChange: (q: string) => void;
  /** Opened by typing "@" in the textbox: focus stays in the textbox. */
  typed: boolean;
  anchorRef?: RefObject<HTMLElement | null>;
  ref?: Ref<ContextPickerHandle>;
}) {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contextGroups
      .map((g) => ({ ...g, items: g.items.filter((i) => !q || i.label.toLowerCase().includes(q) || i.meta.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length);
  }, [query]);
  const flat = groups.flatMap((g) => g.items);
  const cur = Math.min(active, Math.max(flat.length - 1, 0));

  const move = (d: number) => {
    if (!flat.length) return;
    const n = (cur + d + flat.length) % flat.length;
    setActive(n);
    list.current?.querySelector(`[data-idx="${n}"]`)?.scrollIntoView({ block: "nearest" });
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (!open) return false;
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); return true; }
    if (e.key === "ArrowUp") { e.preventDefault(); move(-1); return true; }
    if ((e.key === "Enter" || e.key === "Tab") && flat[cur]) { e.preventDefault(); onPick(flat[cur]); return true; }
    if (e.key === "Escape") { e.preventDefault(); onClose(); return true; }
    return false;
  };
  useImperativeHandle(ref, () => ({ handleKey }));

  const indexOf = new Map(flat.map((it, n) => [it.id, n]));
  return (
    <Popover open={open} onClose={onClose} anchorRef={anchorRef} className="w-[380px]">
      <label className="flex h-10 items-center gap-2 rounded-[12px] bg-well px-3 text-sub shadow-[inset_0_0_0_1px_var(--color-hair)]">
        <Search size={15} />
        <input
          autoFocus={!typed}
          value={query}
          onChange={(e) => { onQueryChange(e.target.value); setActive(0); }}
          onKeyDown={(e) => handleKey(e)}
          placeholder="Search sources, folders, themes, leads…"
          aria-label="Search context"
          className="h-full flex-1 bg-transparent text-[13.5px] text-ink outline-none placeholder:text-faint"
        />
      </label>
      <div ref={list} role="listbox" aria-label="Context" className="mt-1 max-h-[340px] overflow-y-auto pb-1">
        {groups.length === 0 && <p className="px-3 py-6 text-center text-[13px] text-sub">Nothing matches “{query}”.</p>}
        {groups.map((g) => (
          <div key={g.kind} className="pt-1.5">
            <div className="px-2.5 pb-1 pt-1.5 font-display text-[12px] font-bold text-faint">{g.title}</div>
            {g.items.map((it) => {
              const i = indexOf.get(it.id) ?? 0;
              const on = selected.includes(it.id);
              return (
                <button
                  key={it.id}
                  type="button"
                  role="option"
                  aria-selected={i === cur}
                  data-idx={i}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => onPick(it)}
                  className={clsx("flex w-full items-center gap-2.5 rounded-[11px] px-2.5 py-1.5 text-left transition-colors", i === cur && "bg-well")}
                >
                  <BrandIcon brand={it.brand} size={26} radius={8} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium text-ink">{it.label}</span>
                    <span className="block truncate text-[12px] text-sub">{it.meta}</span>
                  </span>
                  {on && <Check size={15} strokeWidth={2.4} className="shrink-0 text-ink" />}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-1 flex items-center gap-3 rounded-[10px] bg-well px-2.5 py-1.5 text-[11.5px] text-faint">
        <span>↑↓ to move</span><span>Enter to add</span><span>Esc to close</span>
      </div>
    </Popover>
  );
}
