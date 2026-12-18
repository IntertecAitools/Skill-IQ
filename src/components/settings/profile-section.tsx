"use client";
import { useState, type FormEvent } from "react";
import { AtSign, BrainCircuit, Camera, MapPin, X } from "lucide-react";
import { creator } from "@/lib/mock";
import { timezones } from "@/lib/settings";
import { Avatar, Button } from "@/components/ui";
import { Group, Input, Row, SectionHead, Select, Slider, useToast } from "./controls";

const START = { name: creator.name, handle: creator.handle, email: "maya@mayaeats.co", studio: creator.studio, home: "Temescal, Oakland", radius: 3, tz: timezones[0], tags: ["Coffee", "Brunch", "Oakland", "Bakeries", "Wellness"] };

export function ProfileSection() {
  const toast = useToast();
  const [v, setV] = useState(START);
  const [saved, setSaved] = useState(START);
  const [tag, setTag] = useState("");
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);
  const set = <K extends keyof typeof START>(k: K, val: (typeof START)[K]) => setV((s) => ({ ...s, [k]: val }));

  function addTag(e: FormEvent) {
    e.preventDefault();
    const t = tag.trim();
    if (t && !v.tags.includes(t)) set("tags", [...v.tags, t]);
    setTag("");
  }

  return (
    <div>
      <SectionHead
        title="Profile"
        sub="How you appear in pitches, and where SkillIQ looks for businesses."
        action={
          <div className="flex items-center gap-2">
            {dirty && (
              <Button variant="ghost" size="sm" onClick={() => setV(saved)}>
                Discard
              </Button>
            )}
            <Button
              size="sm"
              disabled={!dirty}
              onClick={() => {
                setSaved(v);
                toast("Profile saved");
              }}
            >
              Save changes
            </Button>
          </div>
        }
      />

      <div className="space-y-3">
        <section className="card flex items-center gap-5 p-5">
          <div className="relative">
            <Avatar initials={creator.initials} size={68} />
            <button className="absolute -bottom-0.5 -right-0.5 grid h-7 w-7 place-items-center rounded-full bg-white text-ink shadow-[var(--shadow-raise)] hover:bg-well" aria-label="Change photo">
              <Camera size={14} />
            </button>
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-display text-[19px] font-bold tracking-[-0.015em]">{v.name}</div>
            <div className="text-[13.5px] text-sub">
              {v.handle} · {v.studio}
            </div>
          </div>
          <Button variant="secondary" size="sm">
            Upload photo
          </Button>
        </section>

        <Group title="About you">
          <div className="grid grid-cols-2 gap-x-4 gap-y-4 px-4 pb-4 pt-1">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-ink-2">Full name</span>
              <Input value={v.name} onChange={(e) => set("name", e.target.value)} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-ink-2">Handle</span>
              <Input value={v.handle} onChange={(e) => set("handle", e.target.value)} icon={<AtSign size={15} />} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-ink-2">Email</span>
              <Input type="email" value={v.email} onChange={(e) => set("email", e.target.value)} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-ink-2">Studio name</span>
              <Input value={v.studio} onChange={(e) => set("studio", e.target.value)} />
            </label>
          </div>
        </Group>

        <Group title="Where you work" sub="Lead searches start here. Businesses are shown by distance, never by street address.">
          <Row label="Home location" hint="Neighbourhood or city">
            <Input className="w-[260px]" value={v.home} onChange={(e) => set("home", e.target.value)} icon={<MapPin size={15} />} />
          </Row>
          <Row label="Default radius" hint="How far to look for businesses">
            <div className="w-[260px]">
              <Slider label="Default radius" value={v.radius} min={1} max={15} onChange={(n) => set("radius", n)} format={(n) => `${n} km`} />
            </div>
          </Row>
          <Row label="Timezone" hint="Emails are scheduled for business hours here">
            <Select className="w-[260px]" value={v.tz} onChange={(e) => set("tz", e.target.value)} aria-label="Timezone">
              {timezones.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </Row>
        </Group>

        <Group title="Your niche" sub="Used to score how well a business fits you. Your brain suggests more as it learns.">
          <div className="flex flex-wrap items-center gap-2 px-4 pb-4 pt-1">
            {v.tags.map((t) => (
              <span key={t} className="group inline-flex h-8 items-center gap-1 rounded-full bg-well pl-3 pr-1.5 text-[13px] font-medium shadow-[inset_0_0_0_1px_var(--color-hair)]">
                {t}
                <button onClick={() => set("tags", v.tags.filter((x) => x !== t))} aria-label={`Remove ${t}`} className="grid h-5 w-5 place-items-center rounded-full text-faint transition-colors hover:bg-white hover:text-ink">
                  <X size={12} strokeWidth={2.4} />
                </button>
              </span>
            ))}
            <form onSubmit={addTag}>
              <input
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="+ Add a tag"
                aria-label="Add a niche tag"
                className="h-8 w-[120px] rounded-full bg-white px-3 text-[13px] shadow-[0_0_0_1px_var(--color-line)] outline-none placeholder:text-sub focus:w-[160px] focus:shadow-[0_0_0_1.5px_var(--color-ink)] transition-all"
              />
            </form>
          </div>
          <div className="mx-1.5 mb-1.5 flex items-center gap-2 rounded-[14px] bg-well px-3.5 py-2.5 text-[12.5px] text-sub">
            <BrainCircuit size={14} />
            Suggested from your brain:
            {["Matcha", "Café crawls", "Small business"].map((s) => (
              <button key={s} onClick={() => !v.tags.includes(s) && set("tags", [...v.tags, s])} className="rounded-full px-2 py-0.5 font-medium text-ink hover:bg-white">
                + {s}
              </button>
            ))}
          </div>
        </Group>
      </div>
    </div>
  );
}
