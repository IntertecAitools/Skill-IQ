"use client";
import { useState } from "react";
import { Check, Download, LoaderCircle, ShieldCheck, UserX } from "lucide-react";
import { Group, Input, PillBtn, Row, SectionHead, Toggle, useToast } from "./controls";

export function PrivacySection() {
  const toast = useToast();
  const [exp, setExp] = useState<"idle" | "busy" | "ready">("idle");
  const [train, setTrain] = useState(false);
  const [del, setDel] = useState(false);
  const [confirm, setConfirm] = useState("");

  return (
    <div>
      <SectionHead title="Data & privacy" sub="Your data is yours. Export it or delete it at any time." />
      <div className="space-y-3">
        <Group title="Your data">
          <Row label="Export everything" hint="Brain, leads, pitches, threads and settings as JSON and CSV">
            {exp === "ready" ? (
              <PillBtn tone="dark" onClick={() => toast("skilliq-export.zip downloaded")}>
                <Download size={14} />
                Download · 18 MB
              </PillBtn>
            ) : (
              <PillBtn
                disabled={exp === "busy"}
                onClick={() => {
                  setExp("busy");
                  setTimeout(() => setExp("ready"), 1600);
                }}
              >
                {exp === "busy" ? <LoaderCircle size={14} className="animate-spin" /> : <Download size={14} />}
                {exp === "busy" ? "Preparing…" : "Export data"}
              </PillBtn>
            )}
          </Row>
          <Row label="Help improve SkillIQ" hint="Share anonymous usage. Your content is never used to train models.">
            <Toggle label="Share anonymous usage" checked={train} onChange={setTrain} />
          </Row>
        </Group>

        <Group title="Removal requests" sub="When a business asks not to be contacted, we stop for good.">
          <div className="m-1.5 mt-1 flex gap-3 rounded-[14px] bg-well px-4 py-3.5 shadow-[inset_0_0_0_1px_var(--color-hair)]">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-go-soft text-go">
              <ShieldCheck size={16} />
            </span>
            <div className="text-[13px] leading-relaxed text-sub">
              <div className="font-semibold text-ink">2 businesses are on your do-not-contact list</div>
              Replies like “unsubscribe” or “please remove me” add a business automatically, across every inbox. We only keep business names, public websites and work emails, never home or street addresses.
            </div>
          </div>
          <Row label="Do-not-contact list" hint="Cask & Crumb · Uptown Juice Bar">
            <PillBtn onClick={() => toast("Opening list…")}>View list</PillBtn>
          </Row>
        </Group>

        <section className="card p-1.5 shadow-[0_0_0_1px_rgb(220_38_38/0.18)]">
          <Row
            label={
              <span className="flex items-center gap-2 text-bad">
                <UserX size={15} />
                Delete account
              </span>
            }
            hint="Deletes your brain, leads, pitches and connections within 30 days. This can't be undone."
          >
            {!del && (
              <PillBtn tone="danger" className="shadow-[0_0_0_1px_rgb(220_38_38/0.3)]" onClick={() => setDel(true)}>
                Delete account
              </PillBtn>
            )}
          </Row>
          {del && (
            <div className="flex items-center gap-2 px-4 pb-3.5">
              <Input className="flex-1" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder='Type "delete" to confirm' autoFocus />
              <PillBtn tone="ghost" onClick={() => { setDel(false); setConfirm(""); }}>
                Cancel
              </PillBtn>
              <button
                disabled={confirm !== "delete"}
                onClick={() => { toast("Deletion scheduled · we've emailed you a link to undo"); setDel(false); setConfirm(""); }}
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-bad px-3.5 text-[12.5px] font-semibold text-white transition-opacity disabled:opacity-40"
              >
                <Check size={13} strokeWidth={2.6} />
                Delete forever
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
