"use client";
import { useCallback, useState } from "react";
import { Check, LoaderCircle, Plus, RefreshCw, ShieldCheck } from "lucide-react";
import { BRANDS, BrandIcon, type BrandKey } from "@/lib/brands";
import { catalog, deliverability, extraConnectedSeed, inboxes as inboxSeed, leadSources as leadSeed, socialAccounts, type ConnStatus, type SocialAccount } from "@/lib/settings";
import { Button, cx } from "@/components/ui";
import { Group, MethodBadge, PillBtn, SectionHead, StatusDot, useToast } from "./controls";
import { AddConnectionModal } from "./add-connection-modal";

const COLS = "grid grid-cols-[minmax(0,1fr)_112px_124px_92px_176px] items-center gap-4";

export function ConnectionsSection() {
  const toast = useToast();
  const [social, setSocial] = useState<SocialAccount[]>(socialAccounts);
  const [inboxes, setInboxes] = useState(inboxSeed);
  const [leads, setLeads] = useState(leadSeed);
  const [extras, setExtras] = useState(extraConnectedSeed);
  const [busy, setBusy] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  const run = (id: string, fn: () => void, ms = 900) => {
    setBusy(id);
    setTimeout(() => {
      fn();
      setBusy(null);
    }, ms);
  };

  const setSocialStatus = (b: BrandKey, status: ConnStatus) =>
    setSocial((cur) => cur.map((a) => (a.brand === b ? { ...a, status, synced: status === "connected" ? "Just now" : "—" } : a)));

  const isConnected = (b: BrandKey) =>
    social.some((a) => a.brand === b && a.status === "connected") ||
    inboxes.some((i) => i.brand === b && i.status === "connected") ||
    leads.some((l) => l.brand === b && l.status === "connected") ||
    extras.some((e) => e.brand === b);

  function connectFromCatalog(b: BrandKey) {
    if (social.some((a) => a.brand === b)) setSocialStatus(b, "connected");
    else if (inboxes.some((i) => i.brand === b)) setInboxes((cur) => cur.map((i) => (i.brand === b ? { ...i, status: "connected", address: "maya@mayaeats.co", cap: 40, sentToday: 0 } : i)));
    else {
      const item = catalog.find((c) => c.brand === b);
      setExtras((cur) => [...cur, { brand: b, name: item?.name ?? BRANDS[b].name, note: "Connected just now · first sync running" }]);
    }
    toast(`${catalog.find((c) => c.brand === b)?.name ?? BRANDS[b].name} connected`);
  }

  const connectedCount = social.filter((a) => a.status === "connected").length;

  return (
    <div>
      <SectionHead
        title="Connections"
        sub="Accounts SkillIQ reads from and sends with. Profiles are read with Agent Reach or yt-dlp, or through the official API where one exists."
        action={
          <Button icon={Plus} onClick={() => setOpen(true)}>
            Add connection
          </Button>
        }
      />

      <div className="space-y-3">
        {/* ── Social ── */}
        <Group title="Connected accounts" sub={`${connectedCount} of ${social.length} connected · read-only, we never post for you`}>
          <div className={cx(COLS, "px-4 pb-1 pt-1 text-[11.5px] font-medium text-faint")}>
            <span>Account</span>
            <span>Method</span>
            <span>Status</span>
            <span>Last sync</span>
            <span />
          </div>
          {social.map((a) => {
            const id = `s-${a.brand}`;
            const isBusy = busy === id;
            return (
              <div key={a.brand} className={cx(COLS, "rounded-[14px] px-4 py-2.5 transition-colors hover:bg-well")}>
                <div className="flex min-w-0 items-center gap-3">
                  <BrandIcon brand={a.brand} size={36} radius={10} />
                  <div className="min-w-0">
                    <div className="truncate text-[14px] font-semibold">{BRANDS[a.brand].name}</div>
                    <div className="truncate text-[12.5px] text-sub">{a.status === "off" ? "Not linked yet" : [a.handle, a.stat?.split(" ")[0]].filter(Boolean).join(" · ")}</div>
                  </div>
                </div>
                <div>
                  <MethodBadge method={a.method} />
                </div>
                <StatusDot status={a.status} />
                <span className="text-[12.5px] text-sub">{a.synced}</span>
                <div className="flex justify-end gap-1">
                  {a.status === "connected" && (
                    <>
                      <PillBtn tone="ghost" disabled={isBusy} onClick={() => run(id, () => { setSocialStatus(a.brand, "connected"); toast(`${BRANDS[a.brand].name} synced`); })}>
                        {isBusy ? <LoaderCircle size={13} className="animate-spin" /> : <RefreshCw size={13} />}
                        Reconnect
                      </PillBtn>
                      <PillBtn tone="danger" onClick={() => { setSocialStatus(a.brand, "off"); toast(`${BRANDS[a.brand].name} disconnected`); }}>
                        Disconnect
                      </PillBtn>
                    </>
                  )}
                  {a.status === "signin" && (
                    <PillBtn tone="dark" disabled={isBusy} onClick={() => run(id, () => setSocialStatus(a.brand, "connected"), 1200)}>
                      {isBusy ? <LoaderCircle size={13} className="animate-spin" /> : null}
                      Sign in
                    </PillBtn>
                  )}
                  {a.status === "off" && (
                    <PillBtn disabled={isBusy} onClick={() => run(id, () => { setSocialStatus(a.brand, "connected"); toast(`${BRANDS[a.brand].name} connected`); })}>
                      {isBusy ? <LoaderCircle size={13} className="animate-spin" /> : <Plus size={13} />}
                      Connect
                    </PillBtn>
                  )}
                </div>
              </div>
            );
          })}
        </Group>

        {/* ── Sending inboxes ── */}
        <Group title="Sending inboxes" sub="First emails go from your own inbox, so replies land where you already work.">
          {inboxes.map((i) => {
            const id = `i-${i.brand}`;
            return (
              <div key={i.brand} className="flex items-center gap-4 rounded-[14px] px-4 py-2.5 transition-colors hover:bg-well">
                <BrandIcon brand={i.brand} size={36} radius={10} />
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-semibold">{i.name}</div>
                  <div className="text-[12.5px] text-sub">{i.status === "connected" ? i.address : "Microsoft 365 or Outlook.com"}</div>
                </div>
                {i.status === "connected" && (
                  <div className="w-[150px]">
                    <div className="flex justify-between text-[12px] text-sub">
                      <span>Today</span>
                      <span className="num font-medium text-ink">
                        {i.sentToday} / {i.cap}
                      </span>
                    </div>
                    <div className="mt-1 h-1 overflow-hidden rounded-full bg-hair">
                      <div className="h-full rounded-full" style={{ width: `${((i.sentToday ?? 0) / (i.cap ?? 40)) * 100}%`, background: BRANDS[i.brand].color }} />
                    </div>
                  </div>
                )}
                <div className="w-[110px]">
                  <StatusDot status={i.status} />
                </div>
                <div className="flex w-[176px] justify-end">
                  {i.status === "connected" ? (
                    <PillBtn tone="danger" onClick={() => { setInboxes((cur) => cur.map((x) => (x.brand === i.brand ? { ...x, status: "off" } : x))); toast(`${i.name} disconnected`); }}>
                      Disconnect
                    </PillBtn>
                  ) : (
                    <PillBtn disabled={busy === id} onClick={() => run(id, () => { setInboxes((cur) => cur.map((x) => (x.brand === i.brand ? { ...x, status: "connected", address: "maya@mayaeats.co", cap: 40, sentToday: 0 } : x))); toast(`${i.name} connected`); }, 1200)}>
                      {busy === id ? <LoaderCircle size={13} className="animate-spin" /> : <Plus size={13} />}
                      Connect
                    </PillBtn>
                  )}
                </div>
              </div>
            );
          })}
          <div className="m-1.5 mt-2 flex items-center gap-4 rounded-[14px] bg-well px-4 py-3 shadow-[inset_0_0_0_1px_var(--color-hair)]">
            <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-go-soft text-go">
              <ShieldCheck size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-semibold">Deliverability for mayaeats.co</div>
              <div className="text-[12.5px] text-sub">Checked 1 h ago · your emails should land in the inbox</div>
            </div>
            <div className="flex gap-1.5">
              {deliverability.map((d) => (
                <span key={d.k} title={d.note} className="inline-flex h-7 items-center gap-1 rounded-full bg-white px-2.5 text-[12px] font-semibold text-go shadow-[0_0_0_1px_var(--color-hair)]">
                  <Check size={12} strokeWidth={3} />
                  {d.k}
                </span>
              ))}
            </div>
          </div>
        </Group>

        {/* ── Lead data ── */}
        <Group title="Lead data" sub="Where business listings come from.">
          {leads.map((l) => {
            const id = `l-${l.brand}`;
            return (
              <div key={l.brand} className="flex items-center gap-4 rounded-[14px] px-4 py-2.5 transition-colors hover:bg-well">
                <BrandIcon brand={l.brand} size={36} radius={10} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[14px] font-semibold">
                    {l.name}
                    {l.optional && <span className="rounded-full bg-well px-2 py-0.5 text-[11px] font-medium text-sub shadow-[inset_0_0_0_1px_var(--color-hair)]">Optional</span>}
                  </div>
                  <div className="text-[12.5px] text-sub">{l.note}</div>
                </div>
                <div className="w-[110px]">
                  <StatusDot status={l.status} />
                </div>
                <div className="flex w-[176px] justify-end">
                  {l.status === "connected" ? (
                    <PillBtn tone="ghost" onClick={() => toast("Manage the key under API keys")}>
                      Manage key
                    </PillBtn>
                  ) : (
                    <PillBtn disabled={busy === id} onClick={() => run(id, () => { setLeads((cur) => cur.map((x) => (x.brand === l.brand ? { ...x, status: "connected" } : x))); toast(`${l.name} connected`); })}>
                      {busy === id ? <LoaderCircle size={13} className="animate-spin" /> : <Plus size={13} />}
                      Connect
                    </PillBtn>
                  )}
                </div>
              </div>
            );
          })}
        </Group>

        {/* ── Extra ── */}
        <Group
          title="More connections"
          sub="Storage, docs, commerce and CRM tools you've added."
          action={
            <PillBtn onClick={() => setOpen(true)}>
              <Plus size={13} />
              Browse
            </PillBtn>
          }
        >
          {extras.length === 0 ? (
            <div className="px-4 pb-4 text-[13px] text-sub">Nothing extra yet.</div>
          ) : (
            extras.map((e) => (
              <div key={e.brand} className="flex items-center gap-4 rounded-[14px] px-4 py-2.5 transition-colors hover:bg-well">
                <BrandIcon brand={e.brand} size={36} radius={10} />
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-semibold">{e.name}</div>
                  <div className="text-[12.5px] text-sub">{e.note}</div>
                </div>
                <div className="w-[110px]">
                  <StatusDot status="connected" />
                </div>
                <div className="flex w-[176px] justify-end">
                  <PillBtn tone="danger" onClick={() => { setExtras((cur) => cur.filter((x) => x.brand !== e.brand)); toast(`${e.name} removed`); }}>
                    Remove
                  </PillBtn>
                </div>
              </div>
            ))
          )}
          <button onClick={() => setOpen(true)} className="m-1.5 flex w-[calc(100%-12px)] items-center gap-3 rounded-[14px] border-2 border-dashed border-line px-4 py-3 text-left transition-colors hover:border-[#c9c8c3] hover:bg-well">
            <span className="flex -space-x-1.5">
              {(["notion", "dropbox", "shopify", "hubspot", "stripe"] as BrandKey[]).map((b) => (
                <span key={b} className="rounded-[9px] ring-2 ring-white">
                  <BrandIcon brand={b} size={26} radius={8} />
                </span>
              ))}
            </span>
            <span className="flex-1 text-[13.5px] font-medium">Add an extra connection</span>
            <span className="text-[12.5px] text-sub">{catalog.length} available</span>
          </button>
        </Group>
      </div>

      <AddConnectionModal open={open} onClose={close} isConnected={isConnected} onConnect={connectFromCatalog} />
    </div>
  );
}
