"use client";
import { useCallback, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Maximize2, MousePointerClick, RefreshCw, ZoomIn, ZoomOut } from "lucide-react";
import { PageHeader, cx } from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { brainStats } from "@/lib/brain";
import { GraphCanvas, type GraphHandle } from "./graph-canvas";
import { Inspector, ImportantNodes, ThemeLegend } from "./side-panel";

function ToolButton({ label, onClick, children, disabled, wide }: { label: string; onClick: () => void; children: React.ReactNode; disabled?: boolean; wide?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={cx("inline-flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-[10px] px-2 text-[13.5px] font-medium text-ink-2 transition-colors hover:bg-white hover:text-ink hover:shadow-[0_1px_3px_rgb(0_0_0/0.08)] disabled:opacity-60", wide && "w-[112px]")}
    >
      {children}
    </button>
  );
}

export function BrainView() {
  const params = useSearchParams();
  const focusParam = params.get("focus");
  const graph = useRef<GraphHandle>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [group, setGroup] = useState<number | null>(null);
  const [rebuilding, setRebuilding] = useState(false);

  const onSelect = useCallback((id: string | null) => {
    setSelected(id);
    if (id) setGroup(null);
  }, []);

  const focus = useCallback((id: string) => {
    setGroup(null);
    graph.current?.focus(id);
  }, []);

  const pickGroup = (g: number) => {
    setSelected(null);
    const next = group === g ? null : g;
    setGroup(next);
    if (next === null) graph.current?.fit();
    else graph.current?.fitTheme(next);
  };

  const rebuild = async () => {
    if (rebuilding) return;
    setRebuilding(true);
    setSelected(null);
    setGroup(null);
    await new Promise((r) => setTimeout(r, 900));
    await graph.current?.rebuild();
    setRebuilding(false);
  };

  return (
    <div className="flex h-full min-h-[640px]">
      <section className="flex min-w-0 flex-1 flex-col">
        <div className="relative z-10 px-8 pb-5 pt-8">
          <PageHeader
            eyebrow="Brain"
            title="Your brain"
            sub={
              <span className="inline-flex items-center gap-1.5">
                <BrandIcon brand="graphify" size={16} radius={5} />
                <span>
                  Graphify · <span className="num">{brainStats.shown}</span> strongest of <span className="num">{brainStats.ideas}</span> ideas · drag and scroll to explore
                </span>
              </span>
            }
            actions={
              <div className="inline-flex items-center gap-0.5 rounded-[14px] bg-[#efeeea] p-1">
                <ToolButton label="Zoom in" onClick={() => graph.current?.zoomBy(1.35)}>
                  <ZoomIn size={16} strokeWidth={2} />
                </ToolButton>
                <ToolButton label="Zoom out" onClick={() => graph.current?.zoomBy(1 / 1.35)}>
                  <ZoomOut size={16} strokeWidth={2} />
                </ToolButton>
                <ToolButton label="Fit graph" onClick={() => graph.current?.fit()}>
                  <Maximize2 size={15} strokeWidth={2} />
                  Fit
                </ToolButton>
                <span className="mx-0.5 h-4 w-px bg-[#dcdbd6]" aria-hidden />
                <ToolButton label="Rebuild brain" onClick={rebuild} disabled={rebuilding} wide>
                  <RefreshCw size={15} strokeWidth={2} className={cx(rebuilding && "animate-spin")} />
                  {rebuilding ? "Rebuilding" : "Rebuild"}
                </ToolButton>
              </div>
            }
          />
        </div>

        {/* the canvas is its own clipped area, so zooming never runs under the heading */}
        <div className="relative mx-8 mb-8 min-h-0 flex-1 overflow-hidden rounded-[18px] bg-[#fcfcfb] shadow-[inset_0_0_0_1px_var(--color-hair)]">
          <GraphCanvas ref={graph} selected={selected} group={group} onSelect={onSelect} initialFocus={focusParam} />

          <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2">
            <span className="inline-flex h-7 items-center gap-2 rounded-full bg-white/90 px-3 text-[12px] text-sub shadow-[var(--shadow-card)] backdrop-blur">
              <span className="num font-semibold text-ink">{brainStats.shown}</span> ideas
              <span className="h-3 w-px bg-hair" />
              <span className="num font-semibold text-ink">{brainStats.links}</span> links
              <span className="h-3 w-px bg-hair" />
              <span className="num font-semibold text-ink">{brainStats.themes}</span> themes
            </span>
          </div>
          <div className="pointer-events-none absolute bottom-3 right-3">
            <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-white/90 px-3 text-[12px] text-sub shadow-[var(--shadow-card)] backdrop-blur">
              <MousePointerClick size={13} /> Click a node · drag to move it
            </span>
          </div>

          <AnimatePresence>
            {rebuilding && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="absolute left-1/2 top-4 -translate-x-1/2"
              >
                <span className="inline-flex h-9 items-center gap-2 rounded-full bg-ink px-4 text-[13px] font-medium text-white shadow-[var(--shadow-raise)]">
                  <RefreshCw size={14} className="animate-spin" /> Re-reading 487 files and re-clustering…
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <aside className="w-[310px] shrink-0 overflow-y-auto rounded-r-[24px] bg-well p-5">
        <div className="space-y-3">
          <Inspector selected={selected} onFocus={focus} />
          <ThemeLegend active={group} onPick={pickGroup} />
          <ImportantNodes selected={selected} onFocus={focus} />
        </div>
      </aside>
    </div>
  );
}
