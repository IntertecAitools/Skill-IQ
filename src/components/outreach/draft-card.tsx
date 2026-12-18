"use client";
/* One draft: checkbox, business, Match/Reach meters, message preview and a one-click send. Click to edit inline. */
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Copy, LoaderCircle, Paperclip, RefreshCw, Send, Sparkles } from "lucide-react";
import { Button, Tag, cx } from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { sendingProvider } from "@/lib/mock";
import { compose, maxWords, reelViews, tones, wordCount, type Draft, type Template } from "@/lib/drafts";

export function Checkbox({ checked, mixed, onChange, label }: { checked: boolean; mixed?: boolean; onChange: () => void; label: string }) {
  return (
    <button
      role="checkbox"
      aria-checked={mixed ? "mixed" : checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={cx(
        "grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[6px] transition-colors",
        checked || mixed ? "bg-ink text-white" : "bg-white shadow-[inset_0_0_0_1.5px_#c9c8c3] hover:shadow-[inset_0_0_0_1.5px_var(--color-ink)]",
      )}
    >
      {checked ? <Check size={12} strokeWidth={3} /> : mixed ? <span className="h-[2px] w-2 rounded bg-white" /> : null}
    </button>
  );
}

export function BizAvatar({ d, size = 44 }: { d: Pick<Draft, "initials" | "channel" | "name">; size?: number }) {
  const hue = [...d.name].reduce((a, c) => a + c.charCodeAt(0), 0) % 4;
  const bg = ["#f3ede4", "#eceee9", "#efeaf0", "#e9edf0"][hue];
  const b = Math.max(15, Math.round(size * 0.42));
  return (
    <span className="relative inline-grid shrink-0 place-items-center rounded-full font-semibold tracking-[-0.01em] text-ink" style={{ width: size, height: size, background: bg, fontSize: Math.round(size * 0.3) }}>
      {d.initials}
      <span className="absolute grid place-items-center rounded-full bg-white shadow-[0_0_0_1px_rgb(20_20_20/0.08)]" style={{ width: b, height: b, right: -Math.round(b * 0.28), bottom: -Math.round(b * 0.2) }}>
        <BrandIcon brand={d.channel === "dm" ? "instagram" : sendingProvider} size={Math.round(b * 0.74)} title={d.channel === "dm" ? "Instagram DM" : "Email"} />
      </span>
    </span>
  );
}

export function Meter({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="w-[82px]" title={note}>
      <div className="flex items-baseline justify-between text-[11.5px]">
        <span className="text-sub">{label}</span>
        <span className="num font-semibold text-ink">{value}</span>
      </div>
      <div className="mt-1 h-1 overflow-hidden rounded-full bg-hair">
        <motion.div className="h-full rounded-full bg-ink" initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }} />
      </div>
    </div>
  );
}

export function ChannelTag({ channel }: { channel: Draft["channel"] }) {
  return (
    <span className="inline-flex h-[22px] shrink-0 items-center rounded-full bg-well px-2 text-[11.5px] font-semibold text-ink-2 shadow-[inset_0_0_0_1px_var(--color-hair)]">
      {channel === "email" ? "Email" : "DM"}
    </span>
  );
}

const firstLine = (d: Draft) => (d.channel === "email" ? d.subject : d.body.split("\n")[0]);

type Props = {
  d: Draft;
  selected: boolean;
  onSelect: () => void;
  expanded: boolean;
  onExpand: () => void;
  onChange: (d: Draft) => void;
  onSend: () => void;
  onCopyOpen: () => void;
  onMarkSent: () => void;
  state?: "sending" | "done";
  dmOpened: boolean;
  capLeft: number;
  templates: Template[];
};

export function DraftCard({ d, selected, onSelect, expanded, onExpand, onChange, onSend, onCopyOpen, onMarkSent, state, dmOpened, capLeft, templates }: Props) {
  const isDm = d.channel === "dm";
  return (
    <div
      className={cx(
        "card group transition-[box-shadow,transform] duration-200",
        expanded ? "shadow-[var(--shadow-raise)]" : "hover:-translate-y-px hover:shadow-[var(--shadow-raise)]",
        selected && "bg-[#fbfbfa] shadow-[0_0_0_1px_rgb(20_20_20/0.55)] hover:shadow-[0_0_0_1px_rgb(20_20_20/0.7),0_8px_24px_-6px_rgb(20_20_20/0.12)]",
      )}
    >
      <div className="flex items-center gap-4 p-4 pr-4">
        <Checkbox checked={selected} onChange={onSelect} label={`Select ${d.name}`} />
        <BizAvatar d={d} />

        <button onClick={onExpand} aria-expanded={expanded} className="min-w-0 flex-1 rounded-[10px] text-left">
          <div className="flex items-center gap-2">
            <span className="truncate text-[15px] font-semibold">{d.name}</span>
            {d.fresh && <span className="rounded-full bg-ink px-1.5 py-px text-[10.5px] font-semibold text-white">New</span>}
            <span className="truncate text-[13px] text-sub">{d.ig}</span>
          </div>
          <div className="mt-0.5 truncate text-[13px] text-ink-2">{d.line}</div>
          <div className="mt-2 flex min-w-0 items-center gap-2">
            <ChannelTag channel={d.channel} />
            <span className="truncate text-[13px] text-sub">{firstLine(d)}</span>
            <ChevronDown size={15} className={cx("shrink-0 text-faint transition-transform group-hover:text-ink", expanded && "rotate-180")} />
          </div>
        </button>

        <div className="hidden shrink-0 flex-col items-end gap-2 lg:flex">
          <div className="flex gap-4">
            <Meter label="Match" value={d.match} note="How well they fit your niche and audience" />
            <Meter label="Reach" value={d.reach} note={d.reachNote} />
          </div>
          {d.reel ? (
            <span className="inline-flex max-w-[180px] items-center gap-1 truncate text-[12px] text-sub" title={`${d.reel} · ${reelViews(d.reel)} views`}>
              <Paperclip size={12} className="shrink-0" />
              <span className="truncate">{d.reel}</span>
            </span>
          ) : (
            <span className="text-[12px] text-warn">No reel attached</span>
          )}
        </div>

        <div className="flex w-[200px] shrink-0 justify-end">
          <SendButton isDm={isDm} state={state} dmOpened={dmOpened} capLeft={capLeft} onSend={onSend} onCopyOpen={onCopyOpen} onMarkSent={onMarkSent} />
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden"
          >
            <Editor d={d} onChange={onChange} templates={templates} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SendButton({ isDm, state, dmOpened, capLeft, onSend, onCopyOpen, onMarkSent }: { isDm: boolean; state?: "sending" | "done"; dmOpened: boolean; capLeft: number; onSend: () => void; onCopyOpen: () => void; onMarkSent: () => void }) {
  if (state === "done")
    return (
      <span className="inline-flex h-9 items-center gap-1.5 rounded-[12px] bg-go-soft px-3.5 text-[13.5px] font-semibold text-go">
        <Check size={15} strokeWidth={2.5} /> Sent
      </span>
    );
  if (state === "sending")
    return (
      <Button size="sm" className="h-9" disabled>
        <LoaderCircle size={14} className="animate-spin" /> Sending
      </Button>
    );
  if (isDm)
    return dmOpened ? (
      <Button size="sm" className="h-9" icon={Check} onClick={onMarkSent}>
        Mark as sent
      </Button>
    ) : (
      <Button size="sm" variant="secondary" className="h-9" onClick={onCopyOpen} title="Instagram doesn't allow automated DMs. We copy the message and open their profile.">
        <BrandIcon brand="instagram" size={16} />
        Copy & open Instagram
      </Button>
    );
  return (
    <Button size="sm" className="h-9" icon={Send} onClick={onSend} disabled={capLeft <= 0} title={capLeft <= 0 ? "Daily cap reached · resets at midnight" : undefined}>
      Send
    </Button>
  );
}

function Editor({ d, onChange, templates }: { d: Draft; onChange: (d: Draft) => void; templates: Template[] }) {
  const [regen, setRegen] = useState(false);
  const words = wordCount(d.body);
  const own = templates.filter((t) => t.channel === d.channel);

  const rebuild = (template: string, tone: Draft["tone"]) => {
    onChange({ ...d, ...compose(d, template, tone, templates), template, tone });
  };
  const regenerate = () => {
    setRegen(true);
    setTimeout(() => {
      rebuild(d.template, d.tone);
      setRegen(false);
    }, 700);
  };

  return (
    <div className="mx-4 mb-4 rounded-[14px] bg-well p-4 shadow-[inset_0_0_0_1px_var(--color-hair)]">
      <div className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-x-3 gap-y-2 text-[13px]">
        <span className="text-sub">To</span>
        <span className="flex items-center gap-1.5 font-medium">
          <BrandIcon brand={d.channel === "dm" ? "instagram" : sendingProvider} size={16} />
          {d.to}
        </span>
        {d.channel === "email" && (
          <>
            <label htmlFor={`sub-${d.id}`} className="text-sub">
              Subject
            </label>
            <input
              id={`sub-${d.id}`}
              value={d.subject}
              onChange={(e) => onChange({ ...d, subject: e.target.value })}
              className="h-9 rounded-[10px] bg-white px-3 text-[13.5px] font-medium shadow-[0_0_0_1px_var(--color-line)] outline-none focus:shadow-[0_0_0_1.5px_var(--color-ink)]"
            />
          </>
        )}
      </div>

      <div className="relative mt-3">
        <textarea
          aria-label={`Message to ${d.name}`}
          value={d.body}
          onChange={(e) => onChange({ ...d, body: e.target.value })}
          rows={d.channel === "email" ? 10 : 4}
          className={cx(
            "w-full resize-y rounded-[12px] bg-white p-3.5 text-[13.5px] leading-[1.6] text-ink shadow-[0_0_0_1px_var(--color-line)] outline-none transition-opacity focus:shadow-[0_0_0_1.5px_var(--color-ink)]",
            regen && "opacity-40",
          )}
        />
        {regen && (
          <div className="absolute inset-0 grid place-items-center text-[13px] font-medium text-ink-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-[var(--shadow-raise)]">
              <Sparkles size={14} /> Rewriting with your brain…
            </span>
          </div>
        )}
      </div>

      <div className="mt-1.5 flex items-center justify-between text-[12px] text-faint">
        <span>{d.channel === "email" ? "Unsubscribe line added when sent" : "Instagram doesn't allow automated DMs. You paste and send it yourself."}</span>
        <span className={cx("num", words > maxWords(d.channel) && "font-semibold text-warn")}>
          {words} / {maxWords(d.channel)} words
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor={`tpl-${d.id}`}>
          Template
        </label>
        <select
          id={`tpl-${d.id}`}
          value={d.template}
          onChange={(e) => rebuild(e.target.value, d.tone)}
          className="h-8 cursor-pointer rounded-[10px] bg-white px-2.5 text-[13px] font-medium shadow-[0_0_0_1px_var(--color-line)] outline-none hover:shadow-[0_0_0_1px_var(--color-ink)]"
        >
          {own.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <div role="radiogroup" aria-label="Tone" className="flex gap-1">
          {tones.map((t) => (
            <Tag key={t} role="radio" aria-checked={d.tone === t} active={d.tone === t} onClick={() => rebuild(d.template, t)}>
              {t}
            </Tag>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            icon={Copy}
            onClick={() => {
              void navigator.clipboard?.writeText(d.body).catch(() => {});
            }}
          >
            Copy
          </Button>
          <Button size="sm" variant="secondary" onClick={regenerate} disabled={regen}>
            <RefreshCw size={14} className={cx(regen && "animate-spin")} /> Regenerate
          </Button>
        </div>
      </div>
    </div>
  );
}
