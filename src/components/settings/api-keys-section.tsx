"use client";
import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Eye, EyeOff, LoaderCircle, Lock, Plus, RotateCw, Trash, Webhook, X } from "lucide-react";
import { BrandIcon } from "@/lib/brands";
import { models } from "@/lib/mock";
import { apiKeys, type ApiKey } from "@/lib/settings";
import { Button, cx } from "@/components/ui";
import { Input, SectionHead, Select, useToast } from "./controls";

type Test = "idle" | "testing" | "ok" | "fail";

function mask(k: string) {
  if (!k) return "";
  const head = k.slice(0, Math.min(6, Math.floor(k.length / 3)));
  return `${head}${"•".repeat(8)}${k.slice(-4)}`;
}

function randomKey(prefix: string) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let s = "";
  for (let i = 0; i < 28; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return prefix + s;
}

const STATUS: Record<ApiKey["status"], [string, string]> = {
  ok: ["Active", "bg-go-soft text-go"],
  unset: ["No key", "bg-well text-sub shadow-[inset_0_0_0_1px_var(--color-hair)]"],
  error: ["Failing", "bg-bad-soft text-bad"],
};

function KeyCard({ k, onChange, onDelete, wide }: { k: ApiKey; onChange: (k: ApiKey) => void; onDelete: () => void; wide?: boolean }) {
  const toast = useToast();
  const [show, setShow] = useState(false);
  const [test, setTest] = useState<Test>("idle");
  const [confirm, setConfirm] = useState(false);
  const [pitchModel, setPitchModel] = useState("claude-sonnet-5-5");
  const [tagModel, setTagModel] = useState("claude-haiku-5-5");
  const [label, tone] = STATUS[k.status];

  function runTest() {
    setTest("testing");
    setTimeout(() => {
      const ok = k.key.length > 12 && !/bad|wrong/i.test(k.key);
      setTest(ok ? "ok" : "fail");
      onChange({ ...k, status: ok ? "ok" : k.key ? "error" : "unset" });
    }, 1300);
  }

  return (
    <motion.article layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} className={cx("card flex flex-col p-5", wide && "col-span-2")}>
      <header className="flex items-start gap-3">
        {k.brand === "custom" ? (
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-ink text-white">
            <Webhook size={19} />
          </span>
        ) : (
          <BrandIcon brand={k.brand} size={40} radius={12} />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-display text-[16px] font-bold tracking-[-0.01em]">{k.name}</h3>
            <span className={cx("inline-flex h-[22px] items-center rounded-full px-2 text-[11.5px] font-semibold", tone)}>{label}</span>
          </div>
          <p className="mt-0.5 text-[12.5px] text-sub">{k.baseUrl ?? k.purpose}</p>
        </div>
        <div className="flex shrink-0 gap-0.5">
          <button
            title="Rotate key"
            aria-label="Rotate key"
            disabled={!k.key}
            onClick={() => {
              onChange({ ...k, key: randomKey(k.key.slice(0, 4)), status: "ok" });
              setTest("idle");
              toast(`${k.name} key rotated`);
            }}
            className="grid h-8 w-8 place-items-center rounded-[10px] text-sub transition-colors hover:bg-hover hover:text-ink disabled:opacity-30"
          >
            <RotateCw size={15} />
          </button>
          <button title="Delete key" aria-label="Delete key" onClick={() => setConfirm(true)} className="grid h-8 w-8 place-items-center rounded-[10px] text-sub transition-colors hover:bg-bad-soft hover:text-bad">
            <Trash size={15} />
          </button>
        </div>
      </header>

      <div className="mt-4 flex items-center gap-2">
        <div className="relative flex-1">
          <input
            aria-label={`${k.name} key`}
            value={show ? k.key : mask(k.key)}
            readOnly={!show && !!k.key}
            onChange={(e) => {
              onChange({ ...k, key: e.target.value, status: e.target.value ? k.status : "unset" });
              setTest("idle");
            }}
            onFocus={() => !k.key && setShow(true)}
            placeholder="Paste your API key"
            spellCheck={false}
            className="h-10 w-full rounded-[12px] bg-well pl-3.5 pr-[72px] font-mono text-[12.5px] tracking-[0.02em] text-ink shadow-[inset_0_0_0_1px_var(--color-hair)] outline-none transition-shadow placeholder:font-sans placeholder:text-[13.5px] placeholder:tracking-normal placeholder:text-faint focus:bg-white focus:shadow-[0_0_0_1.5px_var(--color-ink)]"
          />
          <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 gap-0.5">
            <button onClick={() => setShow((s) => !s)} aria-label={show ? "Hide key" : "Show key"} className="grid h-7 w-7 place-items-center rounded-[8px] text-sub hover:bg-white hover:text-ink">
              {show ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
            <button
              aria-label="Copy key"
              disabled={!k.key}
              onClick={() => {
                navigator.clipboard?.writeText(k.key).catch(() => {});
                toast("Key copied");
              }}
              className="grid h-7 w-7 place-items-center rounded-[8px] text-sub hover:bg-white hover:text-ink disabled:opacity-30"
            >
              <Copy size={14} />
            </button>
          </div>
        </div>
        <button
          onClick={runTest}
          disabled={test === "testing"}
          className={cx(
            "inline-flex h-10 min-w-[136px] items-center justify-center gap-1.5 rounded-[12px] px-3.5 text-[13px] font-semibold transition-all",
            test === "ok" ? "bg-go-soft text-go" : test === "fail" ? "bg-bad-soft text-bad" : "bg-white text-ink shadow-[0_0_0_1px_var(--color-line)] hover:shadow-[0_0_0_1px_var(--color-ink)]",
          )}
        >
          {test === "testing" && <LoaderCircle size={15} className="animate-spin" />}
          {test === "ok" && <Check size={15} strokeWidth={2.6} />}
          {test === "fail" && <X size={15} strokeWidth={2.6} />}
          {test === "idle" ? "Test connection" : test === "testing" ? "Testing…" : test === "ok" ? "Connected · 184 ms" : k.key ? "Key rejected" : "No key set"}
        </button>
      </div>

      {k.id === "anthropic" && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1.5 block text-[12.5px] font-medium text-sub">Writing pitches</span>
            <Select value={pitchModel} onChange={(e) => setPitchModel(e.target.value)}>
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12.5px] font-medium text-sub">Tagging your brain</span>
            <Select value={tagModel} onChange={(e) => setTagModel(e.target.value)}>
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
          </label>
        </div>
      )}

      {k.note && <p className="mt-3 rounded-[12px] bg-warn-soft px-3 py-2 text-[12.5px] text-warn">{k.note}</p>}

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between text-[12.5px]">
          <span className="text-sub">This month</span>
          <span className="num font-medium">{k.usage}</span>
        </div>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-hair">
          <div className="h-full rounded-full bg-ink transition-[width] duration-700" style={{ width: `${k.usagePct ?? 0}%` }} />
        </div>
      </div>

      <AnimatePresence>
        {confirm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="mt-3 flex items-center gap-2 rounded-[12px] bg-bad-soft px-3 py-2">
              <span className="flex-1 text-[12.5px] font-medium text-bad">Delete this key? Features that use it stop working.</span>
              <button onClick={() => setConfirm(false)} className="h-7 rounded-full px-3 text-[12px] font-semibold text-ink hover:bg-white">
                Cancel
              </button>
              <button
                onClick={() => {
                  setConfirm(false);
                  onDelete();
                }}
                className="h-7 rounded-full bg-bad px-3 text-[12px] font-semibold text-white hover:opacity-90"
              >
                Delete
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

export function ApiKeysSection() {
  const toast = useToast();
  const [keys, setKeys] = useState<ApiKey[]>(apiKeys);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ name: "", url: "", key: "" });

  function update(next: ApiKey) {
    setKeys((cur) => cur.map((k) => (k.id === next.id ? next : k)));
  }
  function remove(k: ApiKey) {
    if (k.brand === "custom") setKeys((cur) => cur.filter((x) => x.id !== k.id));
    else update({ ...k, key: "", status: "unset" });
    toast(`${k.name} key deleted`);
  }
  function addCustom(e: FormEvent) {
    e.preventDefault();
    if (!draft.name.trim() || !draft.url.trim()) return;
    setKeys((cur) => [...cur, { id: `custom-${cur.length}`, brand: "custom", name: draft.name.trim(), purpose: "Custom API", baseUrl: draft.url.trim(), key: draft.key.trim(), status: draft.key.trim() ? "ok" : "unset", usage: "0 requests", usagePct: 0 }]);
    setDraft({ name: "", url: "", key: "" });
    setAdding(false);
    toast("Custom API added");
  }

  return (
    <div>
      <SectionHead
        title="API keys"
        sub="Keys for the services behind lead search, email finding and writing. Bring your own, or use ours on paid plans."
        action={
          <Button icon={Plus} variant="secondary" onClick={() => setAdding((a) => !a)}>
            Add custom API
          </Button>
        }
      />

      <div className="mb-3 flex items-center gap-2.5 rounded-[14px] bg-well px-4 py-3 text-[13px] text-sub shadow-[inset_0_0_0_1px_var(--color-hair)]">
        <Lock size={15} className="shrink-0 text-ink" />
        Keys are encrypted and stored server-side. They are never sent to your browser after you save them, and only the last 4 characters are shown.
      </div>

      <AnimatePresence initial={false}>
        {adding && (
          <motion.form
            onSubmit={addCustom}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
            className="-mx-1 -mt-1 overflow-hidden px-1 pt-1"
          >
            <div className="card mb-3 p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-[12px] bg-ink text-white">
                  <Webhook size={19} />
                </span>
                <div>
                  <h3 className="font-display text-[16px] font-bold tracking-[-0.01em]">Add a custom API</h3>
                  <p className="text-[12.5px] text-sub">Any REST service. The key is sent as a Bearer token.</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-[1fr_1.4fr_1.4fr] gap-3">
                <label className="block">
                  <span className="mb-1.5 block text-[12.5px] font-medium text-sub">Name</span>
                  <Input autoFocus value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Apollo" />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[12.5px] font-medium text-sub">Base URL</span>
                  <Input value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} placeholder="https://api.example.com/v1" />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[12.5px] font-medium text-sub">API key</span>
                  <Input type="password" value={draft.key} onChange={(e) => setDraft({ ...draft, key: e.target.value })} placeholder="sk_live_…" />
                </label>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setAdding(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={!draft.name.trim() || !draft.url.trim()}>
                  Add API
                </Button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-3">
        <AnimatePresence initial={false}>
          {keys.map((k) => (
            <KeyCard key={k.id} k={k} wide={k.id === "anthropic"} onChange={update} onDelete={() => remove(k)} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
