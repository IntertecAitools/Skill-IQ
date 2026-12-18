"use client";
/* Plan: leads you added to your plan, grouped This week / Later. Drag the handle (or press ↑/↓ on it) to reorder. */
import { AnimatePresence, Reorder, useDragControls } from "motion/react";
import { ArrowRight, CalendarDays, GripVertical, PenLine, Plus, Trash } from "lucide-react";
import { Button, ButtonLink, SectionTitle, StatusPill } from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { sendingProvider } from "@/lib/mock";
import type { PlanItem } from "@/lib/drafts";
import { BizAvatar } from "./draft-card";
import type { Store, Tab } from "./outreach-view";
import { useToast } from "./toast";

const groups: { key: PlanItem["group"]; title: string; sub: string }[] = [
  { key: "week", title: "This week", sub: "Dec 18 – 21" },
  { key: "later", title: "Later", sub: "January" },
];

export function PlanTab({ o, go }: { o: Store; go: (t: Tab) => void }) {
  const toast = useToast();
  const setGroup = (g: PlanItem["group"], items: PlanItem[]) => o.setPlan((p) => [...p.filter((x) => x.group !== g), ...items].sort((a, b) => (a.group === b.group ? 0 : a.group === "week" ? -1 : 1)));

  const move = (item: PlanItem, dir: -1 | 1) => {
    const g = o.plan.filter((x) => x.group === item.group);
    const i = g.findIndex((x) => x.id === item.id);
    const j = i + dir;
    if (j < 0 || j >= g.length) return;
    const n = [...g];
    [n[i], n[j]] = [n[j], n[i]];
    setGroup(item.group, n);
  };

  const draftNow = (p: PlanItem) => {
    const { draft, existed } = o.draftFromPlan(p);
    toast(existed ? `${draft.name} already has a draft` : `Draft for ${draft.name} added to Drafts`, { label: "View", onClick: () => go("drafts") });
  };
  const remove = (p: PlanItem) => {
    o.setPlan((x) => x.filter((i) => i.id !== p.id));
    toast(`Removed ${p.name} from your plan`);
  };

  return (
    <>
      <SectionTitle
        action={
          <ButtonLink href="/leads" variant="secondary" size="sm" icon={Plus}>
            Add from Leads
          </ButtonLink>
        }
      >
        Planned leads <span className="num ml-1 font-normal text-sub">{o.plan.length}</span>
      </SectionTitle>
      <p className="mt-1 text-[13px] text-sub">Leads you hit “Add to plan” on. Drag to set the order you&apos;ll pitch them in.</p>

      {groups.map((g) => {
        const items = o.plan.filter((x) => x.group === g.key);
        return (
          <section key={g.key} className="mt-6">
            <div className="mb-2 flex items-baseline gap-2 px-1">
              <h3 className="text-[14px] font-semibold">{g.title}</h3>
              <span className="text-[12.5px] text-sub">{g.sub}</span>
              <span className="num ml-auto text-[12.5px] text-faint">{items.length}</span>
            </div>
            {items.length === 0 ? (
              <div className="well px-5 py-8 text-center text-[13px] text-sub">Nothing planned here.</div>
            ) : (
              <Reorder.Group axis="y" values={items} onReorder={(v) => setGroup(g.key, v)} className="space-y-2">
                <AnimatePresence initial={false}>
                  {items.map((p) => (
                    <Row key={p.id} p={p} onDraft={() => draftNow(p)} onOpen={() => go("drafts")} onRemove={() => remove(p)} onMove={(d) => move(p, d)} />
                  ))}
                </AnimatePresence>
              </Reorder.Group>
            )}
          </section>
        );
      })}
    </>
  );
}

function Row({ p, onDraft, onOpen, onRemove, onMove }: { p: PlanItem; onDraft: () => void; onOpen: () => void; onRemove: () => void; onMove: (d: -1 | 1) => void }) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={p}
      dragListener={false}
      dragControls={controls}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      whileDrag={{ boxShadow: "0 0 0 1px rgb(20 20 20 / 0.06), 0 16px 40px -8px rgb(20 20 20 / 0.22)", scale: 1.01 }}
      className="card relative flex items-center gap-3.5 p-3 pr-3.5"
    >
      <button
        aria-label={`Reorder ${p.name}. Use the up and down arrow keys to move.`}
        onPointerDown={(e) => controls.start(e)}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            onMove(e.key === "ArrowUp" ? -1 : 1);
            const el = e.currentTarget;
            requestAnimationFrame(() => el.focus());
          }
        }}
        className="grid h-8 w-6 shrink-0 cursor-grab touch-none place-items-center rounded-[8px] text-faint hover:bg-hover hover:text-ink active:cursor-grabbing"
      >
        <GripVertical size={16} />
      </button>
      <BizAvatar d={p} size={38} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[14.5px] font-semibold">{p.name}</div>
        <div className="truncate text-[12.5px] text-sub">{p.cat}</div>
      </div>
      <span className="hidden w-[130px] items-center gap-1.5 text-[13px] text-ink-2 md:inline-flex">
        <CalendarDays size={14} className="text-faint" />
        {p.date}
      </span>
      <span className="hidden w-[118px] items-center gap-1.5 text-[13px] text-ink-2 md:inline-flex">
        <BrandIcon brand={p.channel === "dm" ? "instagram" : sendingProvider} size={16} />
        {p.channel === "dm" ? "Instagram DM" : "Email"}
      </span>
      <StatusPill status={p.status} className="w-[88px] justify-center" />
      <div className="flex w-[150px] justify-end gap-1">
        {p.status === "drafted" ? (
          <Button size="sm" variant="ghost" onClick={onOpen}>
            Open draft <ArrowRight size={14} />
          </Button>
        ) : (
          <Button size="sm" variant="secondary" icon={PenLine} onClick={onDraft}>
            Draft now
          </Button>
        )}
        <Button size="icon" variant="ghost" className="h-8 w-8 text-sub hover:text-bad" aria-label={`Remove ${p.name} from plan`} onClick={onRemove}>
          <Trash size={15} />
        </Button>
      </div>
    </Reorder.Item>
  );
}
