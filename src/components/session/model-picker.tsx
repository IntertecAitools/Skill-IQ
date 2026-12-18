"use client";
import { useRef, useState } from "react";
import clsx from "clsx";
import { Check, ChevronDown, Sparkles } from "lucide-react";
import { BrandGlyph } from "@/lib/brands";
import { models } from "@/lib/mock";
import { Popover } from "./popover";

export const AUTO = "auto";

export function modelName(id: string) {
  if (id === AUTO) return "Auto";
  return models.find((m) => m.id === id)?.name ?? models[0].name;
}

/** "Claude Sonnet 5.5 ⌄" in the composer footer, opening a list of models. */
export function ModelPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const options = models.map((m) => ({ id: m.id, name: m.name, note: m.note }));
  const auto = value === AUTO;

  const pick = (id: string) => {
    onChange(id);
    setOpen(false);
    btn.current?.focus();
  };

  return (
    <div className="relative">
      <button
        ref={btn}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={clsx(
          "inline-flex h-8 items-center gap-1.5 rounded-full pl-2 pr-2.5 text-[13px] font-medium text-ink-2 transition-colors hover:bg-hover",
          open && "bg-hover",
        )}
      >
        {value === AUTO ? <Sparkles size={14} className="text-[#D97757]" /> : <BrandGlyph brand="anthropic" size={13} />}
        {modelName(value)}
        <ChevronDown size={14} className={clsx("text-faint transition-transform", open && "rotate-180")} />
      </button>

      <Popover open={open} onClose={() => setOpen(false)} anchorRef={btn} className="w-[300px]">
        <div className="px-2.5 pb-1.5 pt-2 font-display text-[12.5px] font-bold text-faint">Model</div>
        <ul role="listbox" aria-label="Model">
          {options.map((o) => {
            const on = o.id === value;
            return (
              <li key={o.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={on}
                  autoFocus={on}
                  onClick={() => pick(o.id)}
                  className="flex w-full items-center gap-3 rounded-[12px] px-2.5 py-2 text-left transition-colors hover:bg-well focus-visible:bg-well"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-[#FBF1EC]"><BrandGlyph brand="anthropic" size={14} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-[14px] font-medium text-ink">
                      {o.name}
                      {o.id === models.find((m) => m.default)?.id && <span className="rounded-full bg-well px-1.5 py-px text-[10.5px] font-semibold text-sub shadow-[inset_0_0_0_1px_var(--color-hair)]">Default</span>}
                    </span>
                    <span className="block truncate text-[12.5px] text-sub">{o.note}</span>
                  </span>
                  <Check size={16} strokeWidth={2.4} className={clsx("shrink-0", on ? "text-ink" : "text-transparent")} />
                </button>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          role="switch"
          aria-checked={auto}
          onClick={() => pick(auto ? (models.find((m) => m.default)?.id ?? models[0].id) : AUTO)}
          className="mt-1 flex w-full items-center gap-3 rounded-[12px] bg-well px-2.5 py-2 text-left transition-colors hover:bg-hover"
        >
          <Sparkles size={15} className="shrink-0 text-[#D97757]" />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block text-[13px] font-medium">Auto</span>
            <span className="block text-[11.5px] text-sub">Picks a model for each task</span>
          </span>
          <span className={clsx("relative h-5 w-9 shrink-0 rounded-full transition-colors", auto ? "bg-ink" : "bg-[#d9d8d3]")}>
            <span className={clsx("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-[left]", auto ? "left-[18px]" : "left-0.5")} />
          </span>
        </button>
      </Popover>
    </div>
  );
}
