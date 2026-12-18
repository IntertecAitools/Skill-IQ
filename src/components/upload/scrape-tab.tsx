"use client";
/* "Scrape other accounts": paste or drop any reel, short, video or whole profile from another creator.
   Visual only for now. Later, yt-dlp downloads it in the background and the transcript, captions, hashtags
   and stats are extracted into the brain, tagged as reference content (never your own). */
import { useState, type DragEvent } from "react";
import { ArrowRight, Captions, ChartNoAxesColumn, Hash, Images, Info, Link as LinkIcon, ListVideo, MessageSquareText } from "lucide-react";
import { BrandIcon, BRANDS, type BrandKey } from "@/lib/brands";
import { detectBrand } from "@/lib/mock";
import { Button, Tag, cx } from "@/components/ui";

export type RefKind = "Profile" | "Reel" | "Short" | "Video" | "Post";

/** Work out what a link points at, so the UI can say what yt-dlp will pull. */
export function detectRef(url: string): { brand: BrandKey; kind: RefKind } {
  const u = url.toLowerCase();
  const brand = detectBrand(u);
  let kind: RefKind = "Video";
  if (brand === "instagram") kind = u.includes("/reel") ? "Reel" : u.includes("/p/") ? "Post" : "Profile";
  else if (brand === "tiktok") kind = u.includes("/video/") ? "Video" : "Profile";
  else if (brand === "youtube") kind = u.includes("/shorts/") ? "Short" : u.includes("watch?v=") || u.includes("youtu.be/") ? "Video" : "Profile";
  else if (brand === "x") kind = u.includes("/status/") ? "Post" : "Profile";
  else if (brand === "facebook") kind = u.includes("/reel") || u.includes("/videos/") ? "Video" : "Profile";
  return { brand: brand === "web" ? "ytdlp" : brand, kind };
}

const EXTRACT = [
  { key: "transcript", label: "Transcript", icon: Captions },
  { key: "captions", label: "Caption & hashtags", icon: Hash },
  { key: "stats", label: "Views & likes", icon: ChartNoAxesColumn },
  { key: "comments", label: "Top comments", icon: MessageSquareText },
  { key: "frames", label: "Key frames", icon: Images },
] as const;
type ExtractKey = (typeof EXTRACT)[number]["key"];

const EXAMPLES = [
  "instagram.com/reel/C9x2…",
  "tiktok.com/@cafecrawl/video/7312…",
  "youtube.com/shorts/aB3…",
  "instagram.com/brunchclub.sf",
];

export type RefItem = { url: string; brand: BrandKey; kind: RefKind; depth: string; extract: string[] };

export function ScrapeTab({ onAdd }: { onAdd: (items: RefItem[]) => void }) {
  const [url, setUrl] = useState("");
  const [depth, setDepth] = useState("Last 25");
  const [extract, setExtract] = useState<Record<ExtractKey, boolean>>({ transcript: true, captions: true, stats: true, comments: false, frames: false });
  const [over, setOver] = useState(false);
  const det = url.trim() ? detectRef(url.trim()) : null;
  const chosen = EXTRACT.filter((e) => extract[e.key]).map((e) => e.label);

  function submit(raw = url) {
    const links = raw.split(/\s+/).map((s) => s.trim()).filter(Boolean);
    if (!links.length) return;
    onAdd(links.map((l) => ({ url: l.replace(/^https?:\/\//, "").replace(/^www\./, ""), ...detectRef(l), depth, extract: chosen })));
    setUrl("");
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    const text = e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain");
    if (text) return submit(text);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) onAdd(files.map((f) => ({ url: f.name, brand: "ytdlp", kind: "Video", depth: "", extract: chosen })));
  }

  return (
    <div className="animate-fade-up space-y-3">
      {/* link input with live detection */}
      <div className="card p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-12 flex-1 items-center gap-3 rounded-[12px] bg-well px-3.5 shadow-[inset_0_0_0_1px_var(--color-hair)] focus-within:shadow-[inset_0_0_0_1.5px_var(--color-ink)]">
            {det ? <BrandIcon brand={det.brand} size={22} /> : <LinkIcon size={18} className="text-faint" />}
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder="Paste any reel, short, video or profile link — from any creator"
              className="h-full flex-1 bg-transparent text-[14.5px] outline-none placeholder:text-faint"
            />
            {det && (
              <span className="whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold shadow-[var(--shadow-card)]">
                {BRANDS[det.brand].name} {det.kind.toLowerCase()}
              </span>
            )}
          </div>
          <Button size="lg" icon={ArrowRight} onClick={() => submit()} disabled={!url.trim()} className="h-12">
            Add to context
          </Button>
        </div>

        {/* what to pull */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[13px] text-sub">Extract</span>
          {EXTRACT.map((e) => {
            const I = e.icon;
            return (
              <Tag key={e.key} active={extract[e.key]} onClick={() => setExtract((x) => ({ ...x, [e.key]: !x[e.key] }))}>
                <I size={13} />
                {e.label}
              </Tag>
            );
          })}
          {det?.kind === "Profile" && (
            <span className="ml-auto flex items-center gap-2 text-[13px] text-sub">
              <ListVideo size={15} />
              Whole profile:
              <select value={depth} onChange={(e) => setDepth(e.target.value)} className="h-7 rounded-full bg-well px-2.5 text-[13px] font-medium text-ink shadow-[inset_0_0_0_1px_var(--color-hair)] outline-none">
                {["Last 10", "Last 25", "Last 50", "All videos"].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </span>
          )}
        </div>
      </div>

      {/* drop zone for links or video files */}
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cx(
          "rounded-[18px] border-2 border-dashed px-8 py-8 text-center transition-colors",
          over ? "border-ink bg-well" : "border-line hover:border-[#c9c8c3]",
        )}
      >
        <div className="flex justify-center gap-3">
          {(["instagram", "tiktok", "youtube", "x", "facebook"] as BrandKey[]).map((b) => (
            <BrandIcon key={b} brand={b} size={30} />
          ))}
        </div>
        <div className="mt-3 font-display text-[17px] font-bold tracking-[-0.01em]">{over ? "Drop to add as reference" : "Drag a reel, video or profile link here"}</div>
        <div className="mt-1 text-[13px] text-sub">Drag straight from your browser’s address bar, or drop saved video files. Works with 1,000+ sites through yt-dlp.</div>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {EXAMPLES.map((x) => (
            <button key={x} onClick={() => setUrl(`https://${x.replace("…", "")}`)} className="rounded-full bg-well px-2.5 py-1 text-[12px] text-sub shadow-[inset_0_0_0_1px_var(--color-hair)] hover:text-ink">
              {x}
            </button>
          ))}
        </div>
      </div>

      {/* how it works */}
      <div className="flex items-start gap-3 rounded-[14px] bg-well px-4 py-3 text-[13px] text-sub shadow-[inset_0_0_0_1px_var(--color-hair)]">
        <Info size={16} className="mt-0.5 shrink-0" />
        <p>
          <span className="font-medium text-ink">Saved as reference, not as your content.</span> yt-dlp fetches public videos in the background and SkillIQ keeps the transcript,
          caption, hashtags and stats so your brain can learn hooks and formats. Nothing is reposted.
        </p>
      </div>
    </div>
  );
}
