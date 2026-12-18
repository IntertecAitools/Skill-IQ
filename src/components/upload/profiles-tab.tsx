"use client";
import { useState, type FormEvent } from "react";
import { Check, Link as LinkIcon, ArrowRight } from "lucide-react";
import { BRANDS, BrandIcon, type BrandKey } from "@/lib/brands";
import { detectBrand, profileConnectors } from "@/lib/mock";
import { cx } from "@/components/ui";

type ConnState = "connected" | "signin" | "idle" | "connecting";

export function ProfilesTab({ states, onConnect, onAddLink }: { states: Partial<Record<BrandKey, ConnState>>; onConnect: (b: BrandKey) => void; onAddLink: (url: string) => void }) {
  const [url, setUrl] = useState("");
  const guess = url.trim() ? detectBrand(url) : null;

  function submit(e: FormEvent) {
    e.preventDefault();
    const v = url.trim();
    if (!v) return;
    onAddLink(v);
    setUrl("");
  }

  return (
    <div className="animate-fade-up">
      <ul className="grid grid-cols-3 gap-3">
        {profileConnectors.map((p) => {
          const st = states[p.brand] ?? "idle";
          return (
            <li key={p.brand} className="card flex items-center gap-3 p-3.5 transition-shadow hover:shadow-[var(--shadow-raise)]">
              <BrandIcon brand={p.brand} size={40} radius={12} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14.5px] font-semibold">{BRANDS[p.brand].name}</div>
                <div className="truncate text-[12.5px] text-sub">{p.via}</div>
              </div>
              {st === "connected" ? (
                <span className="inline-flex h-7 items-center gap-1 rounded-full bg-go-soft px-2.5 text-[12px] font-semibold text-go">
                  <Check size={13} strokeWidth={2.6} />
                  Linked
                </span>
              ) : st === "signin" ? (
                <button onClick={() => onConnect(p.brand)} className="inline-flex h-7 items-center rounded-full bg-ink px-3 text-[12px] font-semibold text-white hover:bg-ink-2">
                  Sign in
                </button>
              ) : (
                <button
                  disabled={st === "connecting"}
                  onClick={() => onConnect(p.brand)}
                  className={cx(
                    "inline-flex h-7 items-center rounded-full px-3 text-[12px] font-semibold transition-shadow",
                    "bg-white text-ink shadow-[0_0_0_1px_var(--color-line)] hover:shadow-[0_0_0_1px_var(--color-ink)] disabled:opacity-50",
                  )}
                >
                  {st === "connecting" ? "Connecting…" : "Connect"}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <form onSubmit={submit} className="card mt-3 flex items-center gap-2 p-2 pl-3.5 transition-shadow focus-within:shadow-[0_0_0_1.5px_var(--color-ink)]">
        {guess ? <BrandIcon brand={guess} size={24} radius={7} /> : <LinkIcon size={17} className="text-faint" />}
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Or paste any profile link or website…"
          aria-label="Profile link or website"
          className="h-9 min-w-0 flex-1 bg-transparent text-[14.5px] outline-none placeholder:text-faint"
        />
        {guess && <span className="hidden text-[12.5px] text-sub sm:inline">{BRANDS[guess].name === "Website" ? "Website crawl" : BRANDS[guess].name}</span>}
        <button type="submit" disabled={!url.trim()} className="inline-flex h-9 items-center gap-1.5 rounded-[12px] bg-ink px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-ink-2 disabled:opacity-40">
          Add
          <ArrowRight size={15} />
        </button>
      </form>
    </div>
  );
}
