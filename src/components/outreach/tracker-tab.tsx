"use client";
/* Tracker: the email tracker (KPIs, List/Kanban, thread drawer), moved here unchanged. */
import { useState } from "react";
import { List, SquareKanban } from "lucide-react";
import { SectionTitle, Segmented } from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { outreachKpis, sendingProvider, threads, type Thread } from "@/lib/mock";
import { ThreadList } from "./thread-list";
import { KanbanBoard } from "./kanban-board";
import { ThreadDrawer } from "./thread-drawer";

type View = "list" | "kanban";
const slug = (s: string) => s.toLowerCase().split(/\s+/)[0].replace(/[^a-z]/g, "");

export function TrackerTab({ openLead }: { openLead?: string | null }) {
  const [view, setView] = useState<View>("list");
  const [open, setOpen] = useState<Thread | null>(() => (openLead ? threads.find((t) => slug(t.lead) === openLead) ?? null : null));

  return (
    <>
      <SectionTitle
        action={
          <Segmented
            value={view}
            onChange={setView}
            size="sm"
            options={[
              { value: "list", label: "List", icon: List },
              { value: "kanban", label: "Kanban", icon: SquareKanban },
            ]}
          />
        }
      >
        Email tracker
      </SectionTitle>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {outreachKpis.map((k) => (
          <div key={k.label} className="card flex items-center gap-4 p-4">
            <BrandIcon brand={k.brand === "gmail" ? sendingProvider : k.brand} size={40} radius={12} />
            <div className="min-w-0">
              <div className="text-[13px] text-sub">{k.label}</div>
              <div className="num font-display text-[26px] font-bold leading-[1.15] tracking-[-0.02em]">{k.value}</div>
              <div className="text-[12px] text-sub">{k.note}</div>
            </div>
          </div>
        ))}
      </div>

      <div key={view} className="mt-8 animate-fade-up">
        {view === "list" ? <ThreadList onOpen={setOpen} /> : <KanbanBoard onOpen={setOpen} />}
      </div>

      <ThreadDrawer thread={open} onClose={() => setOpen(null)} />
    </>
  );
}
