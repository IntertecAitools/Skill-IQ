"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { BrainCircuit, Clapperboard, FolderOpen, Link as LinkIcon } from "lucide-react";
import { BRANDS, type BrandKey } from "@/lib/brands";
import { detectBrand, methodFor, profileConnectors, sources as seed } from "@/lib/mock";
import { ButtonLink, Page, PageHeader, Segmented, SectionTitle, Well } from "@/components/ui";
import { ProfilesTab } from "./profiles-tab";
import { FilesTab, type PickedItem } from "./files-tab";
import { ScrapeTab, type RefItem } from "./scrape-tab";
import { SourceCard, type UploadSource } from "./source-card";

type Tab = "profiles" | "files" | "scrape";
type Filter = "all" | "profile" | "file" | "reference";

const handles: Partial<Record<BrandKey, string>> = {
  linkedin: "linkedin.com/in/mayarao",
  facebook: "facebook.com/mayaeats.oak",
  instagram: "instagram.com/mayaeats.oak",
  youtube: "youtube.com/@mayaeats",
  tiktok: "tiktok.com/@mayaeats.oak",
  x: "x.com/mayaeats",
};

export function UploadView() {
  const [tab, setTab] = useState<Tab>("profiles");
  const [filter, setFilter] = useState<Filter>("all");
  const [list, setList] = useState<UploadSource[]>(() => seed.map((s) => ({ ...s })));
  const [connecting, setConnecting] = useState<Partial<Record<BrandKey, boolean>>>({});
  const nextId = useRef(0);

  // One ticker drives every simulated job: queued → running → done.
  const hasSim = list.some((s) => s.sim && s.status !== "done");
  useEffect(() => {
    if (!hasSim) return;
    const t = setInterval(() => {
      setList((cur) =>
        cur.map((s) => {
          if (!s.sim || s.status === "done") return s;
          if (s.status === "queued") return { ...s, status: "running", pct: 4, meta: "Reading…" };
          const pct = Math.min(100, (s.pct ?? 0) + 6 + Math.round(Math.random() * 14));
          if (pct >= 100) return { ...s, status: "done", pct: 100, meta: s.kind === "file" ? "Parsed into brain" : s.kind === "reference" ? "Transcript & stats saved" : "Posts & captions read" };
          return { ...s, pct };
        }),
      );
    }, 450);
    return () => clearInterval(t);
  }, [hasSim]);

  const add = (items: Omit<UploadSource, "id" | "status" | "sim">[]) =>
    setList((cur) => [...items.map((it) => ({ ...it, id: `new-${nextId.current++}`, status: "queued" as const, sim: true })), ...cur]);

  function addLink(raw: string) {
    const brand = detectBrand(raw);
    add([{ brand, kind: "profile", label: raw.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, ""), method: methodFor[brand] ?? "Website crawl", meta: "Starting…" }]);
    setFilter((f) => (f === "file" ? "all" : f));
  }

  function addFiles(items: PickedItem[]) {
    add(items.map((i) => ({ brand: i.brand, kind: "file" as const, label: i.name, method: "Upload", meta: i.meta })));
    setFilter((f) => (f === "profile" ? "all" : f));
  }

  function addRefs(items: RefItem[]) {
    add(
      items.map((r) => ({
        brand: r.brand,
        kind: "reference" as const,
        label: r.url,
        method: `yt-dlp · ${r.kind === "Profile" ? `profile, ${r.depth.toLowerCase()}` : r.kind.toLowerCase()}`,
        meta: r.extract.length ? r.extract.join(", ").toLowerCase() : "metadata",
      })),
    );
    setFilter((f) => (f === "all" || f === "reference" ? f : "all"));
  }

  function signIn(id: string) {
    setList((cur) => cur.map((s) => (s.id === id ? { ...s, status: "queued", sim: true, meta: "Signed in" } : s)));
  }

  function connect(brand: BrandKey) {
    const existing = list.find((s) => s.kind === "profile" && s.brand === brand);
    if (existing) {
      if (existing.status === "action") signIn(existing.id);
      return;
    }
    setConnecting((c) => ({ ...c, [brand]: true }));
    setTimeout(() => {
      setConnecting((c) => ({ ...c, [brand]: false }));
      add([{ brand, kind: "profile", label: handles[brand] ?? BRANDS[brand].name, method: methodFor[brand] ?? "Agent Reach", meta: "Starting…" }]);
    }, 700);
  }

  const states = useMemo(() => {
    const out: Partial<Record<BrandKey, "connected" | "signin" | "idle" | "connecting">> = {};
    for (const p of profileConnectors) {
      const s = list.find((x) => x.kind === "profile" && x.brand === p.brand);
      out[p.brand] = connecting[p.brand] ? "connecting" : !s ? "idle" : s.status === "action" ? "signin" : "connected";
    }
    return out;
  }, [list, connecting]);

  const shown = list.filter((s) => filter === "all" || s.kind === filter);
  const filesRead = 487 + list.filter((s) => s.sim && s.status === "done").length;
  const busy = list.filter((s) => s.sim && s.status !== "done").length;

  return (
    <Page width="max-w-[1000px]">
      <PageHeader
        eyebrow="Upload context"
        title="Upload more context"
        sub="Profiles are read with Agent Reach, through official APIs where they exist. Video transcripts come through yt-dlp, and documents are parsed into your brain."
      />

      <div className="mt-6">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: "profiles", label: "Profiles", icon: LinkIcon },
            { value: "files", label: "Folders & files", icon: FolderOpen },
            { value: "scrape", label: "Scrape other accounts", icon: Clapperboard },
          ]}
        />
      </div>

      <div className="mt-4">
        {tab === "profiles" && <ProfilesTab key="p" states={states} onConnect={connect} onAddLink={addLink} />}
        {tab === "files" && <FilesTab key="f" onAdd={addFiles} />}
        {tab === "scrape" && <ScrapeTab key="s" onAdd={addRefs} />}
      </div>

      <SectionTitle
        className="mt-10"
        action={
          <Segmented
            size="sm"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All" },
              { value: "profile", label: "Profiles" },
              { value: "file", label: "Files" },
              { value: "reference", label: "References" },
            ]}
          />
        }
      >
        Sources <span className="num ml-1 font-sans text-[14px] font-normal text-sub">· {list.length} connected</span>
      </SectionTitle>

      <ul className="mt-3 grid grid-cols-2 gap-3">
        <AnimatePresence initial={false}>
          {shown.map((s) => (
            <SourceCard key={s.id} s={s} onSignIn={signIn} />
          ))}
        </AnimatePresence>
      </ul>
      {shown.length === 0 && <div className="well mt-3 p-6 text-center text-[13.5px] text-sub">Nothing here yet.</div>}

      <Well className="mt-6 flex items-center justify-between gap-6 p-4 pl-5">
        <div className="flex items-center gap-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-[12px] bg-white text-ink shadow-[var(--shadow-card)]">
            <BrainCircuit size={19} strokeWidth={1.9} />
          </span>
          <div>
            <div className="text-[14.5px] font-semibold">
              {busy ? (
                <>Reading {busy} new {busy === 1 ? "source" : "sources"}…</>
              ) : (
                <>
                  Brain is up to date with <span className="num">{filesRead}</span> files
                </>
              )}
            </div>
            <div className="text-[13px] text-sub">New sources are added automatically when they finish.</div>
          </div>
        </div>
        <ButtonLink href="/brain" icon={BrainCircuit}>
          Open brain
        </ButtonLink>
      </Well>
    </Page>
  );
}
