"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import {
  MessageSquarePlus, House, FolderUp, BrainCircuit, MapPin, Mail, Settings, Search, Plus, ChevronDown,
  PanelLeftClose, PanelLeftOpen, Sparkles, type LucideIcon,
} from "lucide-react";
import { BrandIcon } from "@/lib/brands";
import { connected, creator, sessions } from "@/lib/mock";
import { Avatar } from "@/components/ui";
import { LogoMark, Wordmark } from "./logo";
import { useSidebar } from "./app-shell";

type NavItem = { href: string; label: string; icon: LucideIcon; color: string; badge?: string; count?: string };
const NAV: NavItem[] = [
  { href: "/session", label: "New session", icon: MessageSquarePlus, color: "#D62976" },
  { href: "/", label: "Home", icon: House, color: "#141414" },
  { href: "/upload", label: "Upload context", icon: FolderUp, color: "#E58A00" },
  { href: "/brain", label: "Brain", icon: BrainCircuit, color: "#962FBF" },
  { href: "/leads", label: "Leads", icon: MapPin, color: "#1E9E4A", count: "64" },
  { href: "/outreach", label: "Outreach", icon: Mail, color: "#EA4335", badge: "1" },
];

/** Section label: display font, sentence case, quiet. */
function Label({ children }: { children: React.ReactNode }) {
  return <span className="font-display text-[12.5px] font-bold tracking-[-0.005em] text-faint">{children}</span>;
}

function IconBtn({ icon: Icon, title, onClick }: { icon: LucideIcon; title: string; onClick: () => void }) {
  return (
    <button onClick={onClick} title={title} aria-label={title} className="grid h-8 w-8 place-items-center rounded-[10px] text-sub transition-colors hover:bg-hover hover:text-ink">
      <Icon size={17} strokeWidth={1.9} />
    </button>
  );
}

export function Sidebar() {
  const { mode, setMode } = useSidebar();
  const path = usePathname();
  const [open, setOpen] = useState({ sessions: true, connected: true });
  const mini = mode === "mini";

  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <aside className={clsx("flex shrink-0 flex-col overflow-y-auto overflow-x-hidden py-3 transition-[width] duration-200 [&>*]:shrink-0", mini ? "w-[64px] items-center px-1" : "w-[264px] px-2")}>
      {/* ── brand + sidebar controls ── */}
      {mini ? (
        <div className="flex flex-col items-center gap-2">
          <Link href="/" title="SkillIQ"><LogoMark size={34} /></Link>
          <IconBtn icon={PanelLeftOpen} title="Expand sidebar (Ctrl+\\)" onClick={() => setMode("full")} />
        </div>
      ) : (
        <div className="flex items-center gap-2.5 px-2">
          <Link href="/" className="flex min-w-0 flex-1 items-center gap-2.5">
            <LogoMark size={34} />
            <span className="leading-none">
              <Wordmark />
              <span className="mt-1 block text-[12.5px] font-medium leading-none text-sub">Creator lead engine</span>
            </span>
          </Link>
          <IconBtn icon={PanelLeftClose} title="Minimise sidebar (Ctrl+\\)" onClick={() => setMode("mini")} />
        </div>
      )}

      {/* ── search ── */}
      {mini ? (
        <button title="Search" className="mt-4 grid h-11 w-11 place-items-center rounded-full bg-[#e9e8e4] text-sub hover:text-ink"><Search size={18} /></button>
      ) : (
        <button className="mt-5 flex h-12 w-full items-center gap-3 rounded-full bg-[#e9e8e4] px-4.5 text-[14.5px] text-sub transition-colors hover:bg-[#e3e2de]">
          <Search size={18} />
          <span className="flex-1 text-left">Search</span>
          <span className="rounded-md bg-white/70 px-1.5 py-0.5 text-[11.5px] font-medium text-faint">Ctrl K</span>
        </button>
      )}

      {/* ── main nav ── */}
      {!mini && <div className="mt-6 px-3 pb-1.5"><Label>Main</Label></div>}
      <nav className={clsx("space-y-1", mini ? "mt-4" : "")}>
        {NAV.map((n) => {
          const on = isActive(n.href);
          const Icon = n.icon;
          return (
            <Link
              key={n.href}
              href={n.href}
              title={mini ? n.label : undefined}
              className={clsx(
                "relative flex items-center rounded-full font-medium transition-colors",
                mini ? "h-10 w-10 justify-center" : "h-10 gap-3 px-3.5 text-[14.5px]",
                on ? "bg-ink text-white" : "text-ink-2 hover:bg-hover",
              )}
            >
              <Icon size={18} strokeWidth={1.9} style={{ color: on ? "#fff" : n.color }} />
              {!mini && <span className="flex-1">{n.label}</span>}
              {!mini && n.count && <span className={clsx("text-[12px]", on ? "text-white/60" : "text-faint")}>{n.count}</span>}
              {n.badge && (
                <span className={clsx("grid place-items-center rounded-full bg-[#EA4335] text-[10.5px] font-bold text-white", mini ? "absolute right-0.5 top-0.5 h-4 w-4" : "h-[18px] min-w-[18px] px-1")}>{n.badge}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* ── recent sessions ── */}
      {!mini && (
        <section className="mt-6">
          <div className="flex items-center gap-1.5 px-3">
            <button onClick={() => setOpen((o) => ({ ...o, sessions: !o.sessions }))} className="flex flex-1 items-center gap-1.5">
              <ChevronDown size={14} className={clsx("text-faint transition-transform", !open.sessions && "-rotate-90")} />
              <Label>Recent sessions</Label>
            </button>
            <Link href="/session" title="New session" className="grid h-6 w-6 place-items-center rounded-md text-faint hover:bg-hover hover:text-ink"><Plus size={15} /></Link>
          </div>
          {open.sessions && (
            <ul className="mt-1.5 space-y-0.5">
              {sessions.map((s) => (
                <li key={s.id}>
                  <Link href={`/session?s=${s.id}`} className="flex h-9 items-center gap-2.5 rounded-full px-3 text-[13.5px] text-ink-2 transition-colors hover:bg-hover">
                    <BrandIcon brand={s.brand} size={20} radius={10} variant="tile" />
                    <span className="flex-1 truncate">{s.t}</span>
                    <span className="text-[11.5px] text-faint">{s.when}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* ── connected bubbles ── */}
      {!mini && (
        <section className="mt-5">
          <div className="flex items-center gap-1.5 px-3">
            <button onClick={() => setOpen((o) => ({ ...o, connected: !o.connected }))} className="flex flex-1 items-center gap-1.5">
              <ChevronDown size={14} className={clsx("text-faint transition-transform", !open.connected && "-rotate-90")} />
              <Label>Connected</Label>
            </button>
            <Link href="/settings#connections" title="Add connection" className="grid h-6 w-6 place-items-center rounded-md text-faint hover:bg-hover hover:text-ink"><Plus size={15} /></Link>
          </div>
          {open.connected && (
            <div className="mt-3 px-3">
              <div className="grid grid-cols-3 gap-y-3">
                {connected.map((c) => (
                  <Link key={c.brand} href="/settings#connections" className={clsx("flex flex-col items-center gap-1.5 transition-opacity", !c.connected && "opacity-35 hover:opacity-100")}>
                    <BrandIcon brand={c.brand} size={36} radius={18} variant="tile" />
                    <span className="text-[11.5px] text-sub num">{c.stat}</span>
                  </Link>
                ))}
              </div>
              <p className="mt-3 text-[12.5px] text-sub"><b className="font-semibold text-ink num">39.9K</b> followers · <b className="font-semibold text-go">+3.8%</b> this month</p>
            </div>
          )}
        </section>
      )}

      {/* ── footer ── */}
      <div className={clsx("mt-auto pt-5", mini ? "flex flex-col items-center gap-2" : "space-y-1")}>
        {mini ? (
          <>
            <Link href="/plans" title="Upgrade to Pro" className="grid h-10 w-10 place-items-center rounded-full text-[#D62976] hover:bg-hover"><Sparkles size={18} /></Link>
            <Link href="/settings" title="Settings" className={clsx("grid h-10 w-10 place-items-center rounded-full", isActive("/settings") ? "bg-ink text-white" : "text-ink-2 hover:bg-hover")}><Settings size={18} /></Link>
            <Avatar initials={creator.initials} size={34} />
          </>
        ) : (
          <>
            <Link href="/plans" className="block rounded-[20px] bg-[#e9e8e4] p-4 transition-colors hover:bg-[#e3e2de]">
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#D62976]"><Sparkles size={13} />Pro</div>
              <div className="mt-1 font-display text-[15px] font-bold">Unlock more leads</div>
              <div className="text-[12.5px] text-sub">200 searches · 2 inboxes · unlimited brain</div>
            </Link>
            <Link href="/settings" className={clsx("flex h-10 items-center gap-3 rounded-full px-3.5 font-medium", isActive("/settings") ? "bg-ink text-white" : "text-ink-2 hover:bg-hover")}>
              <Settings size={18} strokeWidth={1.9} />Settings
            </Link>
            <div className="flex items-center gap-3 px-2.5 pt-2">
              <Avatar initials={creator.initials} size={36} />
              <div className="min-w-0 leading-tight">
                <div className="truncate font-display text-[14px] font-bold">{creator.name}</div>
                <div className="truncate text-[12px] text-sub">{creator.studio} · {creator.plan}</div>
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
