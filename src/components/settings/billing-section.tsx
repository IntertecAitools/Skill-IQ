"use client";
import { ArrowUpRight, CreditCard, Download } from "lucide-react";
import { BRANDS } from "@/lib/brands";
import { creator } from "@/lib/mock";
import { invoices } from "@/lib/settings";
import { ButtonLink } from "@/components/ui";
import { Group, PillBtn, SectionHead, useToast } from "./controls";

const usage = [
  { label: "Lead searches", used: creator.searchesUsed, cap: creator.searchesCap, color: BRANDS.places.color, up: "Pro has 200 a month" },
  { label: "Emails sent", used: 38, cap: 300, color: BRANDS.gmail.color, up: "" },
  { label: "Brain files", used: 487, cap: 2000, color: BRANDS.brain.color, up: "" },
  { label: "Connected profiles", used: 4, cap: 5, color: BRANDS.instagram.color, up: "Pro has unlimited profiles" },
];

export function BillingSection() {
  const toast = useToast();
  return (
    <div>
      <SectionHead title="Plan & billing" sub="Usage resets on the 14th of each month." />
      <div className="space-y-3">
        <section className="card overflow-hidden">
          <div className="flex items-center gap-5 p-5">
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-medium text-sub">Current plan</div>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="font-display text-[28px] font-bold tracking-[-0.02em]">{creator.plan}</span>
                <span className="num text-[14px] text-sub">$19 / month · renews Jan 14</span>
              </div>
            </div>
            <ButtonLink href="/plans" variant="secondary" icon={ArrowUpRight}>
              See plans
            </ButtonLink>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-5 bg-well px-5 py-5 shadow-[inset_0_1px_0_var(--color-hair)]">
            {usage.map((u) => {
              const pct = Math.round((u.used / u.cap) * 100);
              return (
                <div key={u.label}>
                  <div className="flex items-baseline justify-between text-[13px]">
                    <span className="font-medium">{u.label}</span>
                    <span className="num text-sub">
                      <span className="font-semibold text-ink">{u.used.toLocaleString()}</span> / {u.cap.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-hair">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: u.color }} />
                  </div>
                  {pct >= 65 && u.up && <div className="mt-1.5 text-[12px] text-warn">{pct}% used · {u.up}</div>}
                </div>
              );
            })}
          </div>
        </section>

        <Group title="Payment method">
          <div className="flex items-center gap-4 px-4 pb-4 pt-1">
            <span className="grid h-10 w-14 place-items-center rounded-[10px] bg-ink text-white">
              <CreditCard size={18} />
            </span>
            <div className="flex-1">
              <div className="num text-[14px] font-semibold">Visa ending 4242</div>
              <div className="text-[12.5px] text-sub">Expires 08 / 28 · billed to maya@mayaeats.co</div>
            </div>
            <PillBtn onClick={() => toast("Opening billing portal…")}>Update</PillBtn>
          </div>
        </Group>

        <Group title="Invoices">
          {invoices.map((i) => (
            <div key={i.id} className="flex items-center gap-4 rounded-[14px] px-4 py-2.5 transition-colors hover:bg-well">
              <span className="num w-[110px] text-[13.5px] font-medium">{i.date}</span>
              <span className="num flex-1 text-[13px] text-sub">
                {i.id} · {creator.plan} monthly
              </span>
              <span className="inline-flex h-6 items-center rounded-full bg-go-soft px-2.5 text-[12px] font-semibold text-go">Paid</span>
              <span className="num w-[64px] text-right text-[13.5px] font-semibold">{i.amount}</span>
              <button onClick={() => toast(`${i.id}.pdf downloaded`)} aria-label={`Download ${i.id}`} className="grid h-8 w-8 place-items-center rounded-[10px] text-sub hover:bg-white hover:text-ink">
                <Download size={15} />
              </button>
            </div>
          ))}
        </Group>
      </div>
    </div>
  );
}
