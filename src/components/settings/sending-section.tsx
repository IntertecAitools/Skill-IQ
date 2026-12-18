"use client";
import { useState } from "react";
import { Scale } from "lucide-react";
import { BrandIcon } from "@/lib/brands";
import { creator } from "@/lib/mock";
import { Segmented } from "@/components/ui";
import { Group, Row, SectionHead, Select, Slider, Textarea, Toggle } from "./controls";

const REGIONS = [
  { id: "us", name: "United States", law: "CAN-SPAM · cold email allowed with an opt-out", on: true },
  { id: "eu", name: "European Union", law: "GDPR · needs a lawful basis", on: false },
  { id: "uk", name: "United Kingdom", law: "PECR · business addresses only", on: false },
  { id: "ca", name: "Canada", law: "CASL · needs consent first", on: false },
];

export function SendingSection() {
  const [cap, setCap] = useState(30);
  const [onePer, setOnePer] = useState(true);
  const [delay, setDelay] = useState<"2" | "3" | "5" | "7">("3");
  const [maxFollow, setMaxFollow] = useState("2");
  const [unsub, setUnsub] = useState(true);
  const [window_, setWindow] = useState(true);
  const [sig, setSig] = useState(`${creator.first}\nFood creator · ${creator.handle}\nmayaeats.co`);
  const [regions, setRegions] = useState(REGIONS);

  return (
    <div>
      <SectionHead title="Sending" sub="Limits that keep your inbox healthy and your pitches personal." />
      <div className="space-y-3">
        <Group title="Pace">
          <Row label="Daily cap" hint="Up to 40 a day keeps a personal inbox out of spam">
            <div className="w-[280px]">
              <Slider label="Daily cap" value={cap} min={5} max={40} onChange={setCap} format={(n) => `${n} / day`} />
            </div>
          </Row>
          <Row label="One email per business" hint="Never pitch two people at the same place">
            <Toggle label="One email per business" checked={onePer} onChange={setOnePer} />
          </Row>
          <Row label="Send in business hours" hint="9 am – 5 pm in the business's timezone, weekdays">
            <Toggle label="Send in business hours" checked={window_} onChange={setWindow} />
          </Row>
        </Group>

        <Group title="Follow-ups" sub="Sent through Resend in the same thread, and only if there's no reply.">
          <Row label="Wait before following up">
            <Segmented
              size="sm"
              value={delay}
              onChange={setDelay}
              options={[
                { value: "2", label: "2 days" },
                { value: "3", label: "3 days" },
                { value: "5", label: "5 days" },
                { value: "7", label: "7 days" },
              ]}
            />
          </Row>
          <Row label="Follow-ups per business">
            <Select className="w-[150px]" value={maxFollow} onChange={(e) => setMaxFollow(e.target.value)} aria-label="Follow-ups per business">
              <option value="0">None</option>
              <option value="1">1 follow-up</option>
              <option value="2">2 follow-ups</option>
              <option value="3">3 follow-ups</option>
            </Select>
          </Row>
        </Group>

        <Group title="Signature" sub="Added to the end of every pitch.">
          <div className="grid grid-cols-2 gap-3 px-4 pb-4 pt-1">
            <Textarea rows={5} value={sig} onChange={(e) => setSig(e.target.value)} aria-label="Signature" />
            <div className="rounded-[12px] bg-well p-4 shadow-[inset_0_0_0_1px_var(--color-hair)]">
              <div className="mb-2 flex items-center gap-2 text-[11.5px] font-medium text-faint">
                <BrandIcon brand="gmail" size={18} radius={5} />
                Preview
              </div>
              <div className="whitespace-pre-line text-[13.5px] leading-relaxed text-ink-2">{sig || "—"}</div>
              {unsub && <div className="mt-3 text-[11.5px] text-faint">Not a fit? Reply “no thanks” and I won&apos;t write again.</div>}
            </div>
          </div>
          <Row label="Unsubscribe footer" hint="A one-line opt-out. Required by CAN-SPAM.">
            <Toggle label="Unsubscribe footer" checked={unsub} onChange={setUnsub} />
          </Row>
        </Group>

        <Group title="Where you can send" sub="We only pitch businesses in regions you turn on.">
          {regions.map((r) => (
            <Row
              key={r.id}
              label={
                <span className="flex items-center gap-2.5">
                  <span className="grid h-7 w-9 place-items-center rounded-[8px] bg-well text-[11px] font-bold uppercase tracking-wide text-ink-2 shadow-[inset_0_0_0_1px_var(--color-hair)]">{r.id}</span>
                  {r.name}
                </span>
              }
              hint={r.law}
            >
              <Toggle label={r.name} checked={r.on} onChange={(v) => setRegions((cur) => cur.map((x) => (x.id === r.id ? { ...x, on: v } : x)))} />
            </Row>
          ))}
          <div className="m-1.5 mt-2 flex gap-3 rounded-[14px] bg-warn-soft px-4 py-3 text-[12.5px] leading-relaxed text-warn">
            <Scale size={16} className="mt-0.5 shrink-0" />
            <span>
              The EU, UK and Canada have stricter rules for cold email. Turn a region on only if you have a lawful basis, such as a public business address and a clear, relevant offer. This isn&apos;t legal advice.
            </span>
          </div>
        </Group>
      </div>
    </div>
  );
}
