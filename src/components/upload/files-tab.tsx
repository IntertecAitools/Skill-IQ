"use client";
import { useRef, useState, type DragEvent } from "react";
import { FolderOpen } from "lucide-react";
import { BrandIcon, type BrandKey } from "@/lib/brands";
import { folders } from "@/lib/mock";
import { cx } from "@/components/ui";

export type PickedItem = { name: string; brand: BrandKey; meta: string };

function brandForFile(name: string): BrandKey {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "zip") return "zip";
  if (ext === "pdf") return "pdf";
  if (["xlsx", "xls", "csv"].includes(ext)) return "sheets";
  if (["docx", "doc", "txt", "md"].includes(ext)) return "docs";
  return "file";
}

function size(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function FilesTab({ onAdd }: { onAdd: (items: PickedItem[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  function fromFiles(list: FileList | null) {
    if (!list?.length) return;
    onAdd(Array.from(list).map((f) => ({ name: f.name, brand: brandForFile(f.name), meta: size(f.size) })));
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    const items: PickedItem[] = [];
    const entries = Array.from(e.dataTransfer.items ?? []);
    entries.forEach((it, i) => {
      const entry = it.webkitGetAsEntry?.();
      if (entry?.isDirectory) items.push({ name: `${entry.name}/`, brand: "folder", meta: "Folder" });
      else {
        const f = e.dataTransfer.files[i];
        if (f) items.push({ name: f.name, brand: brandForFile(f.name), meta: size(f.size) });
      }
    });
    if (items.length) onAdd(items);
    else fromFiles(e.dataTransfer.files);
  }

  return (
    <div className="animate-fade-up">
      <div
        role="button"
        tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cx(
          "group cursor-pointer rounded-[18px] border-2 border-dashed px-8 py-9 text-center transition-colors",
          over ? "border-ink bg-well" : "border-line hover:border-[#c9c8c3] hover:bg-well/60",
        )}
      >
        <input ref={input} type="file" multiple className="hidden" onChange={(e) => { fromFiles(e.target.files); e.target.value = ""; }} />
        <div className="flex justify-center gap-2 transition-transform duration-300 group-hover:-translate-y-0.5">
          {(["folder", "zip", "pdf", "sheets"] as BrandKey[]).map((b, i) => (
            <span key={b} style={{ transform: `rotate(${[-6, -2, 2, 6][i]}deg)` }} className="inline-block">
              <BrandIcon brand={b} size={40} radius={11} />
            </span>
          ))}
        </div>
        <div className="mt-4 font-display text-[17px] font-bold tracking-[-0.01em]">{over ? "Drop to add to your brain" : "Drop your context folder, project folder or ZIP"}</div>
        <div className="mt-1 text-[13px] text-sub">
          PDF · DOCX · XLSX · CSV · images · video — or <span className="font-medium text-ink underline decoration-line underline-offset-4 group-hover:decoration-ink">browse files</span>
        </div>
      </div>

      <ul className="mt-3 grid grid-cols-4 gap-3">
        {folders.map((f) => (
          <li key={f.name} className="card flex items-center gap-3 p-3.5 transition-shadow hover:shadow-[var(--shadow-raise)]">
            <BrandIcon brand={f.brand} size={36} radius={10} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14px] font-semibold">{f.name}</div>
              <div className="num text-[12px] text-sub">{f.n}</div>
            </div>
            <FolderOpen size={15} className="shrink-0 text-faint" />
          </li>
        ))}
      </ul>
    </div>
  );
}
