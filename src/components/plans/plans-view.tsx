"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Sparkles } from "lucide-react";
import { Button, Page, Segmented, cx } from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { plans } from "@/lib/mock";

type Billing = "monthly" | "annual";
type Plan = (typeof plans)[number];

const faqs = [
  { q: "What counts as a lead search?", a: "One search is one run of the map finder for a place and a niche, for example “brunch spots within 3 km of Temescal”. Opening a lead, drafting a pitch or sending an email doesn't use a search." },
  { q: "Do emails go out from my own inbox?", a: "Yes. SkillIQ sends from the Gmail or Outlook account you connect, with a daily cap to protect your sender reputation. Replies land in your inbox and in Outreach." },
  { q: "What are AI pitches?", a: "SkillIQ writes each pitch from your brain: your best-performing reels, your audience and what the business posts. You review every draft before it's sent." },
  { q: "Can I change or cancel my plan later?", a: "Any time. Upgrades apply straight away; downgrades and cancellations take effect at the end of the billing period. Your brain and leads stay yours." },
];

export function PlansView() {
  const [billing, setBilling] = useState<Billing>("monthly");

  return (
    <Page width="max-w-[1200px]">
      <header className="flex flex-col items-center pt-4 text-center">
        <div className="text-[13px] text-sub">Plans</div>
        <h1 className="mt-1 font-display text-[48px] font-bold leading-[1.05] tracking-[-0.03em]">Plans that grow with you</h1>
        <p className="mt-3 max-w-[480px] text-[15px] text-sub">Start free on your own content. Upgrade when you&apos;re pitching every week.</p>
        <div className="mt-7">
          <Segmented
            value={billing}
            onChange={setBilling}
            options={[
              { value: "monthly", label: "Monthly" },
              {
                value: "annual",
                label: (
                  <>
                    Annual
                    <span className="ml-1 inline-flex h-5 items-center rounded-full bg-go-soft px-2 text-[11.5px] font-semibold text-go">Save up to 30%</span>
                  </>
                ),
              },
            ]}
          />
        </div>
      </header>

      <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {plans.map((p) => (
          <PlanCard key={p.name} plan={p} billing={billing} />
        ))}
      </div>
      <p className="mt-5 text-center text-[12.5px] text-faint">Prices are placeholders until pricing is decided.</p>

      <section className="mx-auto mt-20 max-w-[720px]">
        <h2 className="text-center font-display text-[26px] font-bold tracking-[-0.02em]">Questions</h2>
        <Faq />
      </section>
    </Page>
  );
}

function PlanCard({ plan: p, billing }: { plan: Plan; billing: Billing }) {
  const price = billing === "monthly" ? p.m : p.y;
  const note = !p.m ? "Free forever" : billing === "monthly" ? `Or $${p.y}/mo billed annually` : `$${p.y * 12} billed yearly`;

  return (
    <div className="relative pt-0">
      {p.ai && (
        <div className="absolute inset-x-4 -top-8 flex h-14 items-start justify-center rounded-t-[16px] bg-[#FCE7F3] pt-[7px] text-[12px] font-semibold text-pink">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles size={13} strokeWidth={2.2} />
            AI pitches
          </span>
        </div>
      )}
      <div
        className={cx(
          "card relative flex h-full flex-col p-6 transition-shadow",
          p.pop ? "shadow-[0_0_0_2px_var(--color-ink),0_12px_32px_-12px_rgb(20_20_20/0.2)]" : "hover:shadow-[var(--shadow-raise)]",
        )}
      >
        <div className="flex items-center justify-between">
          <div className="font-display text-[20px] font-bold tracking-[-0.015em]">{p.name}</div>
          {p.pop && <span className="inline-flex h-6 items-center rounded-full bg-ink px-2.5 text-[12px] font-semibold text-white">Popular</span>}
        </div>
        <div className="mt-1 min-h-[40px] text-[13.5px] leading-[1.45] text-sub">{p.who}</div>

        <div className="mt-5 flex h-[46px] items-end overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={price}
              className="num font-display text-[44px] font-bold leading-none tracking-[-0.03em]"
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            >
              ${price}
            </motion.span>
          </AnimatePresence>
          <span className="mb-1 ml-1 text-[15px] font-medium text-sub">/mo</span>
        </div>
        <div className="mt-1.5 text-[12.5px] text-sub">{note}</div>

        <div className="mt-5 text-[14px] font-semibold">{p.unit}</div>
        <Button size="lg" className="mt-4 w-full">
          {p.cta}
        </Button>

        <ul className="mt-6 space-y-3 text-[13.5px]">
          {p.feats.map((f, i) => (
            <li key={f} className="flex items-start gap-2.5">
              <span className="mt-[1px] grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-go-soft text-go">
                <Check size={12} strokeWidth={3} />
              </span>
              <span className="flex min-w-0 flex-1 items-center gap-2 leading-[1.4]">
                <span className="min-w-0">{f}</span>
                {i === 0 && (
                  <span className="ml-auto flex shrink-0 items-center -space-x-0.5" aria-label="Instagram, TikTok, YouTube">
                    {(["instagram", "tiktok", "youtube"] as const).map((b) => (
                      <span key={b} className="rounded-[6px] ring-2 ring-white">
                        <BrandIcon brand={b} size={16} radius={5} className="align-top" />
                      </span>
                    ))}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mt-6 space-y-2">
      {faqs.map((f, i) => {
        const on = open === i;
        return (
          <div key={f.q} className={cx("rounded-[18px] transition-colors", on ? "bg-well shadow-[inset_0_0_0_1px_var(--color-hair)]" : "hover:bg-well")}>
            <button onClick={() => setOpen(on ? null : i)} aria-expanded={on} className="flex w-full items-center gap-4 px-5 py-4 text-left">
              <span className="flex-1 text-[15px] font-semibold">{f.q}</span>
              <ChevronDown size={18} className={cx("shrink-0 text-sub transition-transform duration-200", on && "rotate-180 text-ink")} />
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 text-[14px] leading-[1.6] text-ink-2">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
