"use client";
import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Check, Info, Sparkles, WandSparkles } from "lucide-react";
import { Button, Segmented, cx } from "@/components/ui";
import {
  addonLabel,
  giftCategories,
  guidance,
  money,
  position,
  rateInputs,
  ratesDefault,
  ratesSuggested,
  usageLabel,
  type AddonId,
  type GiftMode,
  type RatesState,
  type Tier,
  type Usage,
} from "@/lib/rates";
import { Group, Row, SectionHead, Select, Slider, Toggle, fieldCls, useToast } from "./controls";

const AI_PROMPT = "Plan my creator rates and packages from my stats and past deals";

/* ── Small field helpers ────────────────────────────────── */
function Label({ children }: { children: ReactNode }) {
  return <span className="mb-1.5 block text-[12px] font-medium text-sub">{children}</span>;
}

function NumField({ value, onChange, label, prefix, suffix, className, size = "md" }: { value: number; onChange: (v: number) => void; label: string; prefix?: string; suffix?: string; className?: string; size?: "sm" | "md" | "lg" }) {
  return (
    <div className={cx("relative", className)}>
      {prefix && <span className={cx("pointer-events-none absolute top-1/2 -translate-y-1/2 text-sub", size === "lg" ? "left-3.5 text-[18px] font-semibold" : size === "sm" ? "left-2.5 text-[12.5px]" : "left-3 text-[13px]")}>{prefix}</span>}
      <input
        aria-label={label}
        inputMode="numeric"
        value={Number.isFinite(value) ? value.toLocaleString("en-US") : ""}
        onChange={(e) => {
          const n = Number(e.target.value.replace(/[^\d]/g, ""));
          onChange(Number.isFinite(n) ? n : 0);
        }}
        className={cx(
          fieldCls,
          "num",
          size === "sm" && "h-8 rounded-[10px] px-2.5 text-[13px]",
          size === "lg" && "h-12 font-display text-[22px] font-bold tracking-[-0.02em]",
          prefix && (size === "lg" ? "pl-8" : size === "sm" ? (prefix.length > 1 ? "pl-[30px]" : "pl-6") : "pl-7"),
          suffix && "pr-12",
        )}
      />
      {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12.5px] text-faint">{suffix}</span>}
    </div>
  );
}

function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

function retainerVsReel(perVideo: number, oneOff: number) {
  const d = Math.round((1 - perVideo / oneOff) * 100);
  if (d === 0) return "same as a one-off reel";
  return d > 0 ? `${d}% under a one-off reel` : `${-d}% over a one-off reel`;
}

/* ── Tier column ────────────────────────────────────────── */
function TierCard({ t, onChange, loading }: { t: Tier; onChange: (t: Tier) => void; loading: boolean }) {
  const popular = t.id === "standard";
  const set = <K extends keyof Tier>(k: K, v: Tier[K]) => onChange({ ...t, [k]: v });
  const setAddon = (id: AddonId, patch: Partial<Tier["addons"][AddonId]>) => onChange({ ...t, addons: { ...t.addons, [id]: { ...t.addons[id], ...patch } } });
  const extras = (Object.keys(t.addons) as AddonId[]).filter((k) => t.addons[k].on);

  return (
    <div
      className={cx(
        "relative flex flex-col overflow-hidden rounded-[16px] bg-white p-4",
        popular ? "shadow-[0_0_0_1.5px_var(--color-ink),0_8px_24px_-12px_rgb(20_20_20/0.18)]" : "shadow-[0_0_0_1px_var(--color-line)]",
      )}
    >
      <div className="mb-3 flex h-7 items-center justify-between gap-2">
        <input
          aria-label={`${t.id} tier name`}
          value={t.name}
          onChange={(e) => set("name", e.target.value)}
          className="-ml-1.5 min-w-0 flex-1 rounded-[8px] px-1.5 py-0.5 font-display text-[16px] font-bold tracking-[-0.01em] outline-none transition-colors hover:bg-hover focus:bg-well"
        />
        {popular && <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-ink px-2.5 text-[11.5px] font-semibold text-white">Most picked</span>}
      </div>

      <div className={cx("space-y-3 transition-opacity duration-300", loading && "opacity-40")}>
        <NumField size="lg" label={`${t.name} price`} prefix="$" value={t.price} onChange={(v) => set("price", v)} />
        <label className="block">
          <Label>Deliverables</Label>
          <input value={t.deliverables} onChange={(e) => set("deliverables", e.target.value)} className={fieldCls} />
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <Label>Turnaround</Label>
            <NumField label={`${t.name} turnaround days`} value={t.days} onChange={(v) => set("days", v)} suffix="days" />
          </div>
          <div>
            <Label>Revisions</Label>
            <NumField label={`${t.name} revisions`} value={t.revisions} onChange={(v) => set("revisions", v)} />
          </div>
        </div>
        <label className="block">
          <Label>Usage rights</Label>
          <Select value={t.usage} onChange={(e) => set("usage", e.target.value as Usage)}>
            {(Object.keys(usageLabel) as Usage[]).map((u) => (
              <option key={u} value={u}>
                {usageLabel[u]}
              </option>
            ))}
          </Select>
        </label>

        <div>
          <Label>Add-ons</Label>
          <div className="space-y-1 rounded-[12px] bg-well p-1.5 shadow-[inset_0_0_0_1px_var(--color-hair)]">
            {(Object.keys(addonLabel) as AddonId[]).map((id) => {
              const a = t.addons[id];
              return (
                <div key={id} className="flex h-10 items-center gap-2 rounded-[10px] pl-2 pr-1">
                  <span className={cx("min-w-0 flex-1 truncate text-[13px] font-medium", a.on ? "text-ink" : "text-faint")}>{addonLabel[id]}</span>
                  <NumField size="sm" className={cx("w-[68px] transition-opacity", !a.on && "opacity-40")} label={`${addonLabel[id]} price`} prefix="+$" value={a.price} onChange={(v) => setAddon(id, { price: v })} />
                  <Toggle label={`${t.name}: ${addonLabel[id]}`} checked={a.on} onChange={(v) => setAddon(id, { on: v })} />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 flex-1 rounded-[12px] bg-well px-3.5 py-3 shadow-[inset_0_0_0_1px_var(--color-hair)]">
        <div className="mb-1 text-[11.5px] font-medium text-faint">What a business sees</div>
        <p className="text-[13px] leading-relaxed text-ink-2">
          <span className="font-semibold text-ink">
            {t.name || "Untitled"} · <span className="num">{money(t.price)}</span>
          </span>{" "}
          — {t.deliverables || "No deliverables yet"}, delivered in {plural(t.days, "day")}, {plural(t.revisions, "revision")}, {usageLabel[t.usage].toLowerCase()}.
          {extras.length > 0 && (
            <span className="text-sub">
              {" "}
              Add {extras.map((k) => `${addonLabel[k].toLowerCase()} (+${money(t.addons[k].price)})`).join(", ")}.
            </span>
          )}
        </p>
      </div>

      <AnimatePresence>
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-none absolute inset-0 overflow-hidden">
            <motion.div
              className="absolute inset-y-0 w-2/3 bg-[linear-gradient(100deg,transparent,rgb(255_255_255/0.85),transparent)]"
              initial={{ x: "-120%" }}
              animate={{ x: "220%" }}
              transition={{ duration: 1.1, ease: "easeInOut", repeat: Infinity }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Benchmark bar ──────────────────────────────────────── */
function Benchmark({ label, low, high, price, onPrice }: { label: string; low: number; high: number; price: number; onPrice: (v: number) => void }) {
  const { pct, band, verdict } = position(price, low, high);
  return (
    <div className="grid grid-cols-[150px_minmax(0,1fr)_96px_64px] items-center gap-5 rounded-[14px] px-4 py-3">
      <div>
        <div className="text-[14px] font-medium">{label}</div>
        <div className="num text-[12.5px] text-sub">
          {money(low)}–{money(high)}
        </div>
      </div>
      <div className="relative h-8">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-hair" />
        <div className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#cfcec9]" style={{ left: `${band[0]}%`, width: `${band[1] - band[0]}%` }} />
        <div className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink shadow-[0_0_0_3px_white,0_2px_6px_rgb(0_0_0/0.2)] transition-[left] duration-300" style={{ left: `${pct}%` }} />
        {(
          [
            ["Low", band[0] / 2],
            ["Fair", (band[0] + band[1]) / 2],
            ["High", (band[1] + 100) / 2],
          ] as const
        ).map(([k, at]) => (
          <span key={k} className={cx("absolute -bottom-1.5 -translate-x-1/2 text-[10.5px]", k === verdict ? "font-semibold text-ink-2" : "text-faint")} style={{ left: `${at}%` }}>
            {k}
          </span>
        ))}
      </div>
      <NumField label={`Your ${label} price`} prefix="$" value={price} onChange={onPrice} />
      <span
        className={cx(
          "inline-flex h-6 items-center justify-center rounded-full px-2.5 text-[12px] font-semibold",
          verdict === "Fair" ? "bg-go-soft text-go" : verdict === "Low" ? "bg-warn-soft text-warn" : "bg-well text-ink-2 shadow-[inset_0_0_0_1px_var(--color-hair)]",
        )}
      >
        {verdict}
      </span>
    </div>
  );
}

/* ── Section ────────────────────────────────────────────── */
export function RatesSection() {
  const toast = useToast();
  const router = useRouter();
  const [v, setV] = useState<RatesState>(ratesDefault);
  const [saved, setSaved] = useState<RatesState>(ratesDefault);
  const [loading, setLoading] = useState(false);
  const [suggested, setSuggested] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);

  const setPart = <K extends keyof RatesState>(k: K, patch: Partial<RatesState[K]>) => setV((s) => ({ ...s, [k]: { ...s[k], ...patch } }));
  const setTier = (t: Tier) => setV((s) => ({ ...s, tiers: s.tiers.map((x) => (x.id === t.id ? t : x)) }));

  function autoSuggest() {
    if (loading) return;
    setLoading(true);
    setSuggested(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setV((s) => ({ ...s, tiers: ratesSuggested.tiers, unit: ratesSuggested.unit, retainer: ratesSuggested.retainer }));
      setLoading(false);
      setSuggested(true);
      toast("Packages suggested. Review, then save.");
    }, 1300);
  }

  const g = v.gift;
  const perVideo = v.retainer.videos > 0 ? Math.round(v.retainer.price / v.retainer.videos) : 0;
  const reelFair = guidance[0];

  return (
    <div>
      <SectionHead
        title="Rates & packages"
        sub="Used when SkillIQ writes pitches, answers rate requests and decides which leads to show."
        action={
          <div className="flex items-center gap-2">
            {dirty && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setV(saved);
                  setSuggested(false);
                }}
              >
                Discard
              </Button>
            )}
            <Button
              size="sm"
              disabled={!dirty}
              onClick={() => {
                setSaved(v);
                toast("Rates saved");
              }}
            >
              Save changes
            </Button>
          </div>
        }
      />

      <div className="space-y-3">
        {/* Plan with AI */}
        <section className="card flex items-center gap-4 p-4 pl-5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-well text-ink shadow-[inset_0_0_0_1px_var(--color-hair)]">
            <Sparkles size={18} strokeWidth={1.9} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-semibold">Let SkillIQ plan it</div>
            <AnimatePresence mode="wait" initial={false}>
              {suggested ? (
                <motion.div key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-1.5 text-[12.5px] text-go">
                  <Check size={13} strokeWidth={2.6} />
                  Suggested from {rateInputs.followersLabel} followers · {rateInputs.engagement}% engagement · {plural(rateInputs.pastDeals, "past deal")}
                </motion.div>
              ) : (
                <motion.div key="d" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[12.5px] text-sub">
                  {loading ? "Reading your stats and past deals…" : "Fill the packages from your stats, or open a session to plan them together."}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Button variant="secondary" size="sm" icon={WandSparkles} onClick={autoSuggest} disabled={loading}>
            {loading ? "Suggesting…" : "Auto-suggest"}
          </Button>
          <Button size="sm" icon={Sparkles} onClick={() => router.push(`/session?q=${encodeURIComponent(AI_PROMPT)}`)}>
            Fill with AI
          </Button>
        </section>

        {/* Packages */}
        <Group title="Packages" sub="Three tiers, like a storefront. Businesses usually pick the middle one.">
          <div className="grid grid-cols-3 gap-3 px-2.5 pb-2.5 pt-1">
            {v.tiers.map((t) => (
              <TierCard key={t.id} t={t} onChange={setTier} loading={loading} />
            ))}
          </div>
        </Group>

        {/* Paid vs gifted */}
        <Group title="Paid or gifted" sub="Which offers you'll take, and which leads to show you.">
          <Row label="What you accept">
            <Segmented<GiftMode>
              size="sm"
              value={g.mode}
              onChange={(m) => setPart("gift", { mode: m })}
              options={[
                { value: "paid", label: "Paid only" },
                { value: "either", label: "Paid or gifted" },
                { value: "gifted", label: "Open to gifted" },
              ]}
            />
          </Row>
          <div className={cx("space-y-0.5 transition-opacity duration-200", g.mode === "paid" && "pointer-events-none opacity-40")} aria-disabled={g.mode === "paid"}>
            <Row label="Minimum gifted value" hint="Product or meal value. Below this, SkillIQ asks for a fee instead.">
              <NumField className="w-[120px]" label="Minimum gifted value" prefix="$" value={g.minValue} onChange={(n) => setPart("gift", { minValue: n })} />
            </Row>
            <Row label="Gifting is OK for" hint="Other categories are pitched as paid only" align="start">
              <div className="flex max-w-[400px] flex-wrap justify-end gap-1.5">
                {giftCategories.map((c) => {
                  const on = g.cats.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setPart("gift", { cats: on ? g.cats.filter((x) => x !== c) : [...g.cats, c] })}
                      className={cx(
                        "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-all",
                        on ? "bg-ink text-white" : "bg-white text-ink-2 shadow-[0_0_0_1px_var(--color-line)] hover:shadow-[0_0_0_1px_var(--color-ink)]",
                      )}
                    >
                      {on && <Check size={13} strokeWidth={2.6} />}
                      {c}
                    </button>
                  );
                })}
              </div>
            </Row>
          </div>
          <Row label="Hide leads that only do gifted collabs" hint="Based on their past creator posts and replies">
            <Toggle label="Hide leads that only do gifted collabs" checked={g.hideGiftedOnly} onChange={(b) => setPart("gift", { hideGiftedOnly: b })} />
          </Row>
          <Row label="Offer a swap to first-time local businesses" hint="A trial video or swap first tends to win more paid deals later">
            <Toggle label="Offer a swap to first-time local businesses" checked={g.offerSwap} onChange={(b) => setPart("gift", { offerSwap: b })} />
          </Row>
        </Group>

        {/* Rate guidance */}
        <Group title="Rate guidance" sub="A fair range for each deliverable. Set your own price to see where it sits.">
          <div className="mx-4 mb-1 mt-1 flex flex-wrap gap-2">
            {[
              ["Followers", rateInputs.followersLabel],
              ["Engagement", `${rateInputs.engagement}%`],
              ["Avg views", rateInputs.avgViews],
              ["Niche", rateInputs.niche],
            ].map(([k, val]) => (
              <span key={k} className="inline-flex h-7 items-center gap-1.5 rounded-full bg-well px-3 text-[12.5px] shadow-[inset_0_0_0_1px_var(--color-hair)]">
                <span className="text-sub">{k}</span>
                <span className="num font-semibold">{val}</span>
              </span>
            ))}
          </div>
          {guidance.map((d) => (
            <Benchmark key={d.id} label={d.label} low={d.low} high={d.high} price={v.unit[d.id]} onPrice={(n) => setPart("unit", { [d.id]: n })} />
          ))}
          <div className="m-1.5 mt-1 flex gap-2.5 rounded-[14px] bg-well px-4 py-3 text-[12.5px] leading-relaxed text-sub shadow-[inset_0_0_0_1px_var(--color-hair)]">
            <Info size={15} className="mt-0.5 shrink-0" />
            <span>Guidance only — based on public creator-rate benchmarks; adjust to your market.</span>
          </div>
        </Group>

        {/* Retainers */}
        <Group title="Retainers" sub="A monthly package for businesses that want regular content.">
          <Row label="Videos per month">
            <div className="w-[280px]">
              <Slider label="Videos per month" value={v.retainer.videos} min={1} max={12} onChange={(n) => setPart("retainer", { videos: n })} format={(n) => `${n} / mo`} />
            </div>
          </Row>
          <Row label="Monthly price" hint={<span className="num">{perVideo ? `${money(perVideo)} a video · ${retainerVsReel(perVideo, (reelFair.low + reelFair.high) / 2)}` : "—"}</span>}>
            <NumField className="w-[140px]" label="Monthly price" prefix="$" suffix="/ mo" value={v.retainer.price} onChange={(n) => setPart("retainer", { price: n })} />
          </Row>
          <Row label="Minimum term">
            <Select className="w-[150px]" value={String(v.retainer.minMonths)} onChange={(e) => setPart("retainer", { minMonths: Number(e.target.value) })} aria-label="Minimum term">
              <option value="1">1 month</option>
              <option value="2">2 months</option>
              <option value="3">3 months</option>
              <option value="6">6 months</option>
            </Select>
          </Row>
          <div className="mx-1.5 rounded-[14px] bg-well px-4 py-3 text-[13px] leading-relaxed text-ink-2 shadow-[inset_0_0_0_1px_var(--color-hair)]">
            <span className="mb-0.5 block text-[11.5px] font-medium text-faint">What a business sees</span>
            <span className="font-semibold text-ink">Monthly · <span className="num">{money(v.retainer.price)}</span></span> — {plural(v.retainer.videos, "video")} a month, minimum {plural(v.retainer.minMonths, "month")} (<span className="num">{money(v.retainer.price * v.retainer.minMonths)}</span> total).
          </div>
          <Row label="Suggest retainers to businesses that reply positively" hint="Added to the reply draft after a yes or a won deal">
            <Toggle label="Suggest retainers to businesses that reply positively" checked={v.retainer.suggest} onChange={(b) => setPart("retainer", { suggest: b })} />
          </Row>
        </Group>

        {/* Where rates appear */}
        <Group title="Where rates appear">
          <Row label="Include rate card in first pitches" hint="Off is better. Lead with the idea, talk price after they reply.">
            <Toggle label="Include rate card in first pitches" checked={v.appear.inPitch} onChange={(b) => setPart("appear", { inPitch: b })} />
          </Row>
          <Row label="Share rate card only after a reply" hint="SkillIQ adds your packages to the reply draft">
            <Toggle label="Share rate card only after a reply" checked={v.appear.afterReply} onChange={(b) => setPart("appear", { afterReply: b })} />
          </Row>
          <Row label="Attach media kit PDF" hint="Sent with your packages, with your latest stats">
            <Toggle label="Attach media kit PDF" checked={v.appear.mediaKit} onChange={(b) => setPart("appear", { mediaKit: b })} />
          </Row>
        </Group>
      </div>
    </div>
  );
}
