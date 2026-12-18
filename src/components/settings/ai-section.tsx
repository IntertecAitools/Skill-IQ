"use client";
import { useRef, useState } from "react";
import { Check, FileUp } from "lucide-react";
import { BrandIcon } from "@/lib/brands";
import { models } from "@/lib/mock";
import { tones } from "@/lib/settings";
import { Segmented, cx } from "@/components/ui";
import { Group, PillBtn, Row, SectionHead, Toggle, useToast } from "./controls";

export function AiSection() {
  const toast = useToast();
  const [model, setModel] = useState(models.find((m) => m.default)?.id ?? models[0].id);
  const [tone, setTone] = useState<string[]>(["Warm", "Short", "Specific"]);
  const [length, setLength] = useState<"short" | "medium" | "long">("short");
  const [reel, setReel] = useState(true);
  const [review, setReview] = useState(true);
  const [card, setCard] = useState<{ name: string; meta: string } | null>({ name: "Rate card 2025.pdf", meta: "Uploaded Mar 2 · 2 pages" });
  const file = useRef<HTMLInputElement>(null);

  return (
    <div>
      <SectionHead title="AI & pitches" sub="How Claude writes for you. Every pitch is a draft until you approve it." />
      <div className="space-y-3">
        <Group title="Default model">
          <div className="grid grid-cols-3 gap-2.5 px-4 pb-4 pt-1">
            {models.map((m) => {
              const on = m.id === model;
              return (
                <button
                  key={m.id}
                  onClick={() => setModel(m.id)}
                  className={cx(
                    "relative flex flex-col items-start gap-2.5 rounded-[14px] p-3.5 text-left transition-shadow",
                    on ? "bg-white shadow-[0_0_0_1.5px_var(--color-ink)]" : "bg-well shadow-[inset_0_0_0_1px_var(--color-hair)] hover:shadow-[inset_0_0_0_1px_#cfcec9]",
                  )}
                >
                  <BrandIcon brand="anthropic" size={28} radius={8} />
                  <div>
                    <div className="text-[13.5px] font-semibold">{m.name}</div>
                    <div className="text-[12px] text-sub">{m.note}</div>
                  </div>
                  {on && (
                    <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-ink text-white">
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </Group>

        <Group title="Pitch style" sub="Pick up to three. Your brain adds the details from your best content.">
          <div className="flex flex-wrap gap-2 px-4 pb-2 pt-1">
            {tones.map((t) => {
              const on = tone.includes(t);
              return (
                <button
                  key={t}
                  onClick={() => setTone((cur) => (on ? cur.filter((x) => x !== t) : cur.length < 3 ? [...cur, t] : cur))}
                  className={cx(
                    "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-all",
                    on ? "bg-ink text-white" : "bg-white text-ink-2 shadow-[0_0_0_1px_var(--color-line)] hover:shadow-[0_0_0_1px_var(--color-ink)]",
                  )}
                >
                  {on && <Check size={13} strokeWidth={2.6} />}
                  {t}
                </button>
              );
            })}
          </div>
          <Row label="Length">
            <Segmented
              size="sm"
              value={length}
              onChange={setLength}
              options={[
                { value: "short", label: "Short · 80 words" },
                { value: "medium", label: "Medium" },
                { value: "long", label: "Detailed" },
              ]}
            />
          </Row>
          <Row label="Always attach best-matching reel" hint="Links the reel whose audience best matches the business">
            <Toggle label="Always attach best-matching reel" checked={reel} onChange={setReel} />
          </Row>
          <Row label="Review before sending" hint="Nothing is sent until you approve it">
            <Toggle label="Review before sending" checked={review} onChange={setReview} />
          </Row>
        </Group>

        <Group title="Rate card" sub="Claude uses it to suggest prices. It is never attached unless you ask.">
          <div className="flex items-center gap-4 px-4 pb-4 pt-1">
            {card ? (
              <div className="flex flex-1 items-center gap-3 rounded-[14px] bg-well p-3 shadow-[inset_0_0_0_1px_var(--color-hair)]">
                <BrandIcon brand="pdf" size={36} radius={10} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] font-semibold">{card.name}</div>
                  <div className="text-[12.5px] text-sub">{card.meta}</div>
                </div>
                <PillBtn tone="danger" onClick={() => setCard(null)}>
                  Remove
                </PillBtn>
              </div>
            ) : (
              <div className="flex-1 text-[13px] text-sub">No rate card yet.</div>
            )}
            <input
              ref={file}
              type="file"
              accept=".pdf,.docx,.xlsx,.csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setCard({ name: f.name, meta: "Uploaded just now" });
                  toast("Rate card uploaded");
                }
                e.target.value = "";
              }}
            />
            <PillBtn tone="dark" onClick={() => file.current?.click()}>
              <FileUp size={14} />
              {card ? "Replace" : "Upload rate card"}
            </PillBtn>
          </div>
        </Group>
      </div>
    </div>
  );
}
