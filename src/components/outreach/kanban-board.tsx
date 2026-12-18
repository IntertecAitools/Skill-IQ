"use client";
import { Fragment, useState, type DragEvent } from "react";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { StatusPill, cx } from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { sendingProvider } from "@/lib/mock";
import type { Thread } from "@/lib/mock";
import { boardStats, columns, initialBoard, type BoardCard, type ColumnKey } from "@/lib/outreach";

const nextFor: Record<ColumnKey, string> = {
  planned: "Not drafted",
  sent: "Follow-up in 4 days",
  opened: "Follow-up in 2 days",
  replied: "Reply due today",
  closed: "Schedule shoot",
};

type Over = { col: ColumnKey; index: number } | null;

export function KanbanBoard({ onOpen }: { onOpen: (t: Thread) => void }) {
  const [cards, setCards] = useState<BoardCard[]>(initialBoard);
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<Over>(null);
  const [added, setAdded] = useState(0);

  const inCol = (col: ColumnKey) => cards.filter((c) => c.col === col);

  function drop(col: ColumnKey, index: number) {
    if (!dragId) return;
    setCards((prev) => {
      const card = prev.find((c) => c.id === dragId);
      if (!card) return prev;
      const def = columns.find((c) => c.key === col)!;
      const moved: BoardCard =
        card.col === col
          ? card
          : { ...card, col, status: def.statuses.includes(card.status) ? card.status : def.drop, next: nextFor[col] };
      const rest = prev.filter((c) => c.id !== dragId);
      const target = rest.filter((c) => c.col === col);
      // index counts the column's cards including the dragged one; adjust when moving down in the same column
      const from = prev.filter((c) => c.col === col).findIndex((c) => c.id === dragId);
      const at = from !== -1 && from < index ? index - 1 : index;
      target.splice(Math.max(0, Math.min(at, target.length)), 0, moved);
      return [...rest.filter((c) => c.col !== col), ...target];
    });
    setDragId(null);
    setOver(null);
  }

  function onCardOver(e: DragEvent, col: ColumnKey, i: number) {
    e.preventDefault();
    e.stopPropagation();
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const index = e.clientY < r.top + r.height / 2 ? i : i + 1;
    if (over?.col !== col || over.index !== index) setOver({ col, index });
  }

  function addCard(col: ColumnKey) {
    const def = columns.find((c) => c.key === col)!;
    const n = added + 1;
    setAdded(n);
    setCards((prev) => [
      { id: `new${n}`, lead: "New business", subject: "Untitled pitch", status: def.drop, next: "Add details", col },
      ...prev,
    ]);
  }

  function open(c: BoardCard) {
    onOpen({
      lead: c.lead,
      subject: c.subject,
      via: "Gmail",
      status: c.status,
      sent: c.thread?.sent ?? "Dec 18",
      last: c.thread && c.thread.status === c.status ? c.thread.last : c.status === "opened" ? "Opened 1×" : "Just now",
      next: c.next,
    });
  }

  return (
    <div>
      <div className="well flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3.5 text-[13.5px]">
        <span className="font-display text-[14px] font-bold">This month</span>
        <span className="h-4 w-[1.5px] rounded-full bg-line" />
        {boardStats.map((s, i) => (
          <Fragment key={s.label}>
            <span className="flex items-baseline gap-2">
              <span className="text-sub">{s.label}</span>
              <b className={cx("num font-semibold", s.tone === "warn" && "text-warn")}>{s.value}</b>
            </span>
            {i < boardStats.length - 1 && <span className="h-1 w-1 rounded-full bg-faint/60" />}
          </Fragment>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-5 gap-3">
        {columns.map((col) => {
          const list = inCol(col.key);
          const isOver = over?.col === col.key && dragId !== null;
          return (
            <section
              key={col.key}
              aria-label={col.label}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                if (over?.col !== col.key) setOver({ col: col.key, index: list.length });
              }}
              onDrop={(e) => {
                e.preventDefault();
                drop(col.key, over?.col === col.key ? over.index : list.length);
              }}
              className={cx(
                "well flex min-h-[460px] min-w-0 flex-col rounded-[20px] p-2 transition-[box-shadow,background-color] duration-150",
                isOver && "bg-[#f1f0ec] shadow-[inset_0_0_0_1.5px_var(--color-line)]",
              )}
            >
              <header className="flex items-center gap-2 px-2 pb-2 pt-1.5">
                <span className="inline-flex h-6 items-center rounded-full px-2.5 text-[12.5px] font-semibold" style={{ background: col.bg, color: col.fg }}>
                  {col.label}
                </span>
                <span className="num text-[13px] text-sub">{list.length}</span>
                <button
                  onClick={() => addCard(col.key)}
                  aria-label={`Add to ${col.label}`}
                  className="ml-auto grid h-7 w-7 place-items-center rounded-[10px] text-sub transition-colors hover:bg-hover hover:text-ink"
                >
                  <Plus size={16} />
                </button>
              </header>

              <div className="flex flex-1 flex-col">
                {list.map((c, i) => (
                  <div key={c.id} className="relative pb-2" onDragOver={(e) => onCardOver(e, col.key, i)}>
                    {isOver && over.index === i && <DropLine />}
                    <motion.div layout="position" transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}>
                      <div
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", c.id);
                          setDragId(c.id);
                        }}
                        onDragEnd={() => {
                          setDragId(null);
                          setOver(null);
                        }}
                        onClick={() => open(c)}
                        onKeyDown={(e) => e.key === "Enter" && open(c)}
                        tabIndex={0}
                        role="button"
                        className={cx(
                          "card cursor-grab select-none p-3.5 transition-[box-shadow,transform,opacity] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-raise)] active:cursor-grabbing",
                          dragId === c.id && "opacity-40",
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <BrandIcon brand={sendingProvider} size={20} radius={6} />
                          <span className="truncate text-[14px] font-semibold">{c.lead}</span>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-[13px] leading-[1.45] text-sub">{c.subject}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <StatusPill status={c.status} />
                          {c.next && c.next !== "—" && (
                            <span
                              className={cx(
                                "inline-flex h-6 items-center whitespace-nowrap rounded-full px-2.5 text-[12px] font-medium",
                                /due/.test(c.next) ? "bg-warn-soft text-warn" : "bg-well text-sub shadow-[inset_0_0_0_1px_var(--color-hair)]",
                              )}
                            >
                              {c.next}
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  </div>
                ))}
                {isOver && over.index >= list.length && (
                  <div className="relative mt-1">
                    <DropLine />
                  </div>
                )}
                {list.length === 0 && !isOver && (
                  <div className="grid flex-1 place-items-center rounded-[14px] text-[12.5px] text-faint">Drop a card here</div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function DropLine() {
  return <div className="pointer-events-none absolute -top-[5px] left-1 right-1 h-[3px] rounded-full bg-ink" />;
}
