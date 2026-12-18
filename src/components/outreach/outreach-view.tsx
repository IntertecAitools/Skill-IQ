"use client";
/* Outreach: Today · Drafts · Plan · Templates · Tracker. Tabs follow ?tab=, ?scan=1 starts a scan. */
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ScanSearch } from "lucide-react";
import { Button, Page, PageHeader, Segmented, cx } from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { sendingProvider } from "@/lib/mock";
import { inboxHealth } from "@/lib/outreach";
import { draftForPlan, initialDrafts, initialPlan, scanDrafts, sentToday, templates as seedTemplates, type Draft, type PlanItem, type Template } from "@/lib/drafts";
import { ToastProvider, useToast } from "./toast";
import { TodayTab } from "./today-tab";
import { DraftsTab } from "./drafts-tab";
import { PlanTab } from "./plan-tab";
import { TemplatesTab } from "./templates-tab";
import { TrackerTab } from "./tracker-tab";

export type Tab = "today" | "drafts" | "plan" | "templates" | "tracker";
const TABS: Tab[] = ["today", "drafts", "plan", "templates", "tracker"];
export const SCAN_STEPS = 4;
const STEP_MS = 1150;

export function OutreachView() {
  return (
    <ToastProvider>
      <Suspense fallback={<Page width="max-w-[1320px]"><PageHeader eyebrow="Outreach" title="Outreach" /></Page>}>
        <OutreachInner />
      </Suspense>
    </ToastProvider>
  );
}

/** All Outreach state lives here so tabs share it (a plan row's "Draft now" lands in Drafts, sends count against the cap). */
function useOutreachStore() {
  const toast = useToast();
  const [drafts, setDrafts] = useState<Draft[]>(() => [...initialDrafts(), ...sentToday()]);
  const [plan, setPlan] = useState<PlanItem[]>(initialPlan);
  const [tpls, setTpls] = useState<Template[]>(seedTemplates);
  const [sentCount, setSentCount] = useState(inboxHealth.sent);
  const [sending, setSending] = useState<Record<string, "sending" | "done">>({});
  const [dmOpened, setDmOpened] = useState<Set<string>>(new Set());
  /** -1 idle · 0..3 running step · 4 done */
  const [scanStep, setScanStep] = useState(-1);
  const [scanAdded, setScanAdded] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const scannedOnce = useRef(false);
  // No unmount cleanup on purpose: dev Strict Mode would cancel a ?scan=1 run. Late setStates are harmless.
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const remaining = inboxHealth.cap - sentCount;
  const open = drafts.filter((d) => !d.sent);

  const update = useCallback((d: Draft) => setDrafts((p) => p.map((x) => (x.id === d.id ? d : x))), []);

  /** Send emails (respecting the daily cap) and mark DMs that were copied by hand. Returns how many went out. */
  function send(ids: string[], opts: { quiet?: boolean } = {}) {
    const picked = drafts.filter((d) => ids.includes(d.id) && !d.sent && !sending[d.id]);
    const emails = picked.filter((d) => d.channel === "email").slice(0, Math.max(0, remaining));
    const go = emails.map((d) => d.id);
    if (!go.length) return 0;
    setSentCount((n) => n + go.length);
    setSending((s) => ({ ...s, ...Object.fromEntries(go.map((id) => [id, "sending" as const])) }));
    later(() => setSending((s) => ({ ...s, ...Object.fromEntries(go.map((id) => [id, "done" as const])) })), 650);
    later(() => {
      setDrafts((p) => p.map((d) => (go.includes(d.id) ? { ...d, sent: "sent", fresh: false } : d)));
      setSending((s) => Object.fromEntries(Object.entries(s).filter(([k]) => !go.includes(k))));
    }, 1700);
    if (!opts.quiet) toast(go.length === 1 ? `Sent to ${emails[0].name}` : `Sent ${go.length} emails from maya@mayaeats.co`);
    return go.length;
  }

  function copyOpen(d: Draft) {
    try {
      void navigator.clipboard?.writeText(d.body);
    } catch {
      /* clipboard may be blocked; the message is still visible to copy */
    }
    window.open(`https://www.instagram.com/${d.ig.replace(/^@/, "")}/`, "_blank", "noopener,noreferrer");
    setDmOpened((s) => new Set(s).add(d.id));
    toast("Copied. Paste it in their DMs, then mark as sent");
  }

  function markDmSent(d: Draft) {
    setSending((s) => ({ ...s, [d.id]: "done" }));
    toast(`Marked ${d.name} as sent`);
    later(() => {
      setDrafts((p) => p.map((x) => (x.id === d.id ? { ...x, sent: "sent", fresh: false } : x)));
      setSending((s) => Object.fromEntries(Object.entries(s).filter(([k]) => k !== d.id)));
    }, 1000);
  }

  function startScan() {
    if (scanStep >= 0 && scanStep < SCAN_STEPS) return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setScanStep(0);
    for (let i = 1; i <= SCAN_STEPS; i++) later(() => setScanStep(i), STEP_MS * i);
    later(() => {
      const added = scannedOnce.current ? 0 : scanDrafts().length;
      if (!scannedOnce.current) setDrafts((p) => [...scanDrafts(), ...p]);
      scannedOnce.current = true;
      setScanAdded(added);
      toast(added ? `${added} new drafts ready to send` : "You're up to date. No new leads since the last scan");
    }, STEP_MS * SCAN_STEPS);
  }

  /** Returns the existing unsent draft for that business if there is one (1 email per business). */
  function draftFromPlan(p: PlanItem): { draft: Draft; existed: boolean } {
    const have = drafts.find((d) => !d.sent && d.name === p.name);
    setPlan((x) => x.map((i) => (i.id === p.id ? { ...i, status: "drafted" } : i)));
    if (have) return { draft: have, existed: true };
    const d = draftForPlan(p);
    setDrafts((x) => [d, ...x]);
    return { draft: d, existed: false };
  }

  return { drafts, open, setDrafts, update, plan, setPlan, tpls, setTpls, sentCount, remaining, sending, dmOpened, send, copyOpen, markDmSent, scanStep, scanAdded, startScan, draftFromPlan };
}
export type Store = ReturnType<typeof useOutreachStore>;

function OutreachInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const o = useOutreachStore();
  const raw = sp.get("tab") as Tab | null;
  const tab: Tab = raw && TABS.includes(raw) ? raw : "today";

  const go = useCallback(
    (t: Tab, extra = "") => router.replace(`${path}?tab=${t}${extra}`, { scroll: false }),
    [router, path],
  );

  // ?scan=1 starts a scan once, then drops the flag so a refresh doesn't re-run it.
  const scanned = useRef(false);
  const wantsScan = sp.get("scan") === "1";
  const { startScan } = o;
  useEffect(() => {
    if (!wantsScan || scanned.current) return;
    scanned.current = true;
    startScan();
    router.replace(`${path}?tab=drafts`, { scroll: false });
  }, [wantsScan, startScan, router, path]);

  const scan = () => {
    if (tab !== "drafts") go("drafts");
    o.startScan();
  };

  const options = useMemo(
    () => [
      { value: "today" as Tab, label: "Today" },
      {
        value: "drafts" as Tab,
        label: (
          <>
            Drafts
            <span className={cx("num ml-0.5 inline-grid h-[18px] min-w-[18px] place-items-center rounded-full px-1.5 text-[11px] font-semibold", tab === "drafts" ? "bg-ink text-white" : "bg-[#dcdbd6] text-ink-2")}>{o.open.length}</span>
          </>
        ),
      },
      { value: "plan" as Tab, label: "Plan" },
      { value: "templates" as Tab, label: "Templates" },
      { value: "tracker" as Tab, label: "Tracker" },
    ],
    [tab, o.open.length],
  );

  return (
    <Page width="max-w-[1320px]">
      <PageHeader
        eyebrow="Outreach"
        title="Outreach"
        actions={
          <>
            <span className="inline-flex h-10 items-center gap-2 rounded-full bg-white pl-2 pr-4 text-[13px] text-ink-2 shadow-[0_0_0_1px_var(--color-line)]">
              <BrandIcon brand={sendingProvider} size={24} />
              maya@mayaeats.co
              <span className="text-faint">·</span>
              <span className="num font-semibold text-ink">
                {o.sentCount}/{inboxHealth.cap}
              </span>
              <span className="text-sub">today</span>
            </span>
            <Button icon={ScanSearch} onClick={scan} disabled={o.scanStep >= 0 && o.scanStep < SCAN_STEPS}>
              {o.scanStep >= 0 && o.scanStep < SCAN_STEPS ? "Scanning…" : "Scan & draft"}
            </Button>
          </>
        }
      />

      <nav aria-label="Outreach sections" className="mt-6">
        <Segmented value={tab} onChange={(t) => go(t)} options={options} />
      </nav>

      <div key={tab} className="mt-7 animate-fade-up">
        {tab === "today" && <TodayTab o={o} go={go} onScan={scan} />}
        {tab === "drafts" && <DraftsTab o={o} onScan={scan} />}
        {tab === "plan" && <PlanTab o={o} go={go} />}
        {tab === "templates" && <TemplatesTab o={o} />}
        {tab === "tracker" && <TrackerTab openLead={sp.get("open")} />}
      </div>
    </Page>
  );
}
