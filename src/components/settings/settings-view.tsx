"use client";
import { useEffect, useSyncExternalStore, type ComponentType } from "react";
import { BadgeDollarSign, Bell, CreditCard, KeyRound, Plug, Send, ShieldCheck, Sparkles, UserRound, type LucideIcon } from "lucide-react";
import { Page, PageHeader, cx } from "@/components/ui";
import { ToastProvider } from "./controls";
import { ProfileSection } from "./profile-section";
import { ConnectionsSection } from "./connections-section";
import { ApiKeysSection } from "./api-keys-section";
import { SendingSection } from "./sending-section";
import { AiSection } from "./ai-section";
import { NotificationsSection } from "./notifications-section";
import { BillingSection } from "./billing-section";
import { PrivacySection } from "./privacy-section";
import { RatesSection } from "./rates-section";

type Sec = { id: string; label: string; icon: LucideIcon; view: ComponentType };
const SECTIONS: Sec[] = [
  { id: "profile", label: "Profile", icon: UserRound, view: ProfileSection },
  { id: "connections", label: "Connections", icon: Plug, view: ConnectionsSection },
  { id: "api-keys", label: "API keys", icon: KeyRound, view: ApiKeysSection },
  { id: "sending", label: "Sending", icon: Send, view: SendingSection },
  { id: "ai", label: "AI & pitches", icon: Sparkles, view: AiSection },
  { id: "notifications", label: "Notifications", icon: Bell, view: NotificationsSection },
  { id: "billing", label: "Plan & billing", icon: CreditCard, view: BillingSection },
  { id: "privacy", label: "Data & privacy", icon: ShieldCheck, view: PrivacySection },
];
const ADVANCED: Sec[] = [{ id: "rates", label: "Rates & packages", icon: BadgeDollarSign, view: RatesSection }];
const ALL = [...SECTIONS, ...ADVANCED];

const EVT = "skilliq:hash";
function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  window.addEventListener("popstate", cb);
  window.addEventListener(EVT, cb);
  // Next <Link> to "/settings#x" while already here uses pushState, which fires no event.
  const nav = (window as unknown as { navigation?: EventTarget }).navigation;
  nav?.addEventListener("navigatesuccess", cb);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("popstate", cb);
    window.removeEventListener(EVT, cb);
    nav?.removeEventListener("navigatesuccess", cb);
  };
}
const getHash = () => window.location.hash.slice(1);
const getServerHash = () => "";

export function SettingsView() {
  const hash = useSyncExternalStore(subscribe, getHash, getServerHash);
  const active = ALL.some((s) => s.id === hash) ? hash : "profile";

  useEffect(() => {
    document.getElementById("main")?.scrollTo({ top: 0 });
  }, [active]);

  function go(id: string) {
    window.history.replaceState(window.history.state, "", `#${id}`);
    window.dispatchEvent(new Event(EVT));
  }

  return (
    <ToastProvider>
      <Page width="max-w-[1160px]">
        <PageHeader eyebrow="Settings" title="Settings" sub="Your profile, connected accounts, API keys and how SkillIQ sends for you." />
        <div className="mt-8 grid grid-cols-[200px_minmax(0,1fr)] items-start gap-10">
          <nav aria-label="Settings sections" className="sticky top-6 space-y-0.5">
            {SECTIONS.map((s) => (
              <NavItem key={s.id} s={s} on={s.id === active} go={go} />
            ))}
            <div className="px-3.5 pb-1.5 pt-5 text-[12px] font-medium text-faint">Advanced</div>
            {ADVANCED.map((s) => (
              <NavItem key={s.id} s={s} on={s.id === active} go={go} />
            ))}
          </nav>
          <div className="min-w-0">
            {ALL.map((s) => {
              const V = s.view;
              return (
                <div key={s.id} hidden={s.id !== active} className={s.id === active ? "animate-fade-up" : undefined}>
                  <V />
                </div>
              );
            })}
          </div>
        </div>
      </Page>
    </ToastProvider>
  );
}

function NavItem({ s, on, go }: { s: Sec; on: boolean; go: (id: string) => void }) {
  const I = s.icon;
  return (
    <a
      href={`#${s.id}`}
      onClick={(e) => {
        e.preventDefault();
        go(s.id);
      }}
      aria-current={on ? "page" : undefined}
      className={cx(
        "flex h-10 items-center gap-3 rounded-full px-3.5 text-[14px] font-medium transition-colors",
        on ? "bg-ink text-white" : "text-ink-2 hover:bg-hover",
      )}
    >
      <I size={16} strokeWidth={1.9} className={on ? "text-white" : "text-sub"} />
      {s.label}
    </a>
  );
}
