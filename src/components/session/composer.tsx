"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import clsx from "clsx";
import { ArrowUp, AtSign, AudioLines, Check, FileUp, Mic, Paperclip, Square, X } from "lucide-react";
import { BrandIcon } from "@/lib/brands";
import { brandForFile, formatSize, type Attachment, type ContextItem } from "@/lib/session";
import { ContextPicker, type ContextPickerHandle } from "./context-picker";
import { ModelPicker } from "./model-picker";
import { formatTime, useDictation, Waveform } from "./voice";

export type Outgoing = { text: string; attachments: Attachment[]; context: ContextItem[] };

let uid = 0;
const nextId = () => `a${Date.now().toString(36)}${(uid++).toString(36)}`;

function ToolButton({ label, onClick, active, children, className }: { label: string; onClick: () => void; active?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={clsx("grid h-9 w-9 place-items-center rounded-full transition-colors", active ? "bg-ink text-white" : "text-sub hover:bg-hover hover:text-ink", className)}
    >
      {children}
    </button>
  );
}

export function Composer({
  onSend, streaming, onStop, model, onModelChange, onVoiceMode, onToast, autoFocus,
}: {
  onSend: (m: Outgoing) => void;
  streaming: boolean;
  onStop: () => void;
  model: string;
  onModelChange: (id: string) => void;
  onVoiceMode: () => void;
  onToast: (msg: string) => void;
  autoFocus?: boolean;
}) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<Attachment[]>([]);
  const [ctx, setCtx] = useState<ContextItem[]>([]);
  const [ctxOpen, setCtxOpen] = useState(false);
  const [ctxTyped, setCtxTyped] = useState(false);
  const [ctxQuery, setCtxQuery] = useState("");
  const [atStart, setAtStart] = useState(-1);
  const [dragging, setDragging] = useState(false);

  const ta = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const atBtn = useRef<HTMLButtonElement>(null);
  const picker = useRef<ContextPickerHandle>(null);
  const baseText = useRef("");

  const dictation = useDictation({
    onText: (t) => setText(baseText.current ? `${baseText.current} ${t}` : t),
    onFallback: onToast,
  });

  useLayoutEffect(() => {
    const el = ta.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [text]);

  useEffect(() => {
    if (autoFocus) ta.current?.focus();
  }, [autoFocus]);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list).map((f) => ({ id: nextId(), name: f.name, size: f.size, ...brandForFile(f.name, f.type) }));
    if (next.length) setFiles((cur) => [...cur, ...next]);
  }, []);

  const closeCtx = useCallback(() => {
    setCtxOpen(false);
    setCtxTyped(false);
    setCtxQuery("");
    setAtStart(-1);
  }, []);

  const pickCtx = (item: ContextItem) => {
    setCtx((cur) => (cur.some((c) => c.id === item.id) ? cur : [...cur, item]));
    if (ctxTyped && atStart >= 0) {
      setText((t) => t.slice(0, atStart) + t.slice(atStart + 1 + ctxQuery.length));
    }
    closeCtx();
    requestAnimationFrame(() => ta.current?.focus());
  };

  const onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const v = e.target.value;
    setText(v);
    const caret = e.target.selectionStart ?? v.length;
    const m = v.slice(0, caret).match(/(?:^|\s)@([^\s@]*)$/);
    if (m) {
      setCtxOpen(true);
      setCtxTyped(true);
      setCtxQuery(m[1]);
      setAtStart(caret - m[1].length - 1);
    } else if (ctxTyped) {
      closeCtx();
    }
  };

  const canSend = !!(text.trim() || files.length || ctx.length);
  const submit = () => {
    if (streaming) return;
    if (!canSend) return;
    if (dictation.recording) dictation.stop();
    onSend({ text: text.trim(), attachments: files, context: ctx });
    setText("");
    setFiles([]);
    setCtx([]);
    closeCtx();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (ctxOpen && ctxTyped && picker.current?.handleKey(e)) return;
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const startDictation = () => {
    baseText.current = text.trim();
    dictation.start();
    ta.current?.focus();
  };
  const cancelDictation = () => {
    dictation.cancel();
    setText(baseText.current);
    ta.current?.focus();
  };
  const stopDictation = () => {
    dictation.stop();
    ta.current?.focus();
  };

  const chips = files.length + ctx.length > 0;

  return (
    <div
      ref={wrap}
      className="relative"
      onDragEnter={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDragging(true); } }}
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) e.preventDefault(); }}
      onDragLeave={(e) => { if (!wrap.current?.contains(e.relatedTarget as Node)) setDragging(false); }}
      onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
    >
      <ContextPicker
        ref={picker}
        open={ctxOpen}
        onClose={closeCtx}
        onPick={pickCtx}
        selected={ctx.map((c) => c.id)}
        query={ctxQuery}
        onQueryChange={setCtxQuery}
        typed={ctxTyped}
        anchorRef={ctxTyped ? wrap : atBtn}
      />

      <form
        onSubmit={(e) => { e.preventDefault(); submit(); }}
        className={clsx(
          "rounded-[24px] bg-white p-2 transition-shadow",
          dragging ? "shadow-[0_0_0_1.5px_var(--color-ink),0_0_0_6px_rgb(247_247_245),0_16px_40px_-8px_rgb(20_20_20/0.16)]" : "shadow-[var(--shadow-float)]",
        )}
      >
        {/* attached files + context */}
        <AnimatePresence initial={false}>
          {chips && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="overflow-hidden">
              <div className={clsx("flex flex-wrap gap-2 px-1", files.length ? "pb-1 pt-1" : "")}>
                <AnimatePresence initial={false}>
                  {files.map((f) => (
                    <motion.div key={f.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.15 }}
                      className="flex h-[50px] max-w-[240px] items-center gap-2.5 rounded-[14px] bg-well pl-2 pr-1.5 shadow-[inset_0_0_0_1px_var(--color-hair)]">
                      <BrandIcon brand={f.brand} size={32} radius={9} />
                      <div className="min-w-0 leading-tight">
                        <div className="truncate text-[13px] font-medium">{f.name}</div>
                        <div className="text-[11.5px] text-sub num">{f.kind} · {formatSize(f.size)}</div>
                      </div>
                      <button type="button" onClick={() => setFiles((c) => c.filter((x) => x.id !== f.id))} aria-label={`Remove ${f.name}`} className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-faint transition-colors hover:bg-hover hover:text-ink"><X size={14} /></button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              <div className={clsx("flex flex-wrap gap-2 px-1", ctx.length ? "pb-1 pt-1" : "")}>
                <AnimatePresence initial={false}>
                  {ctx.map((c) => (
                    <motion.div key={c.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.15 }}
                      className="flex h-[34px] max-w-[260px] items-center gap-2 rounded-full bg-white pl-1 pr-1 shadow-[0_0_0_1px_var(--color-line)]">
                      <BrandIcon brand={c.brand} size={26} radius={13} />
                      <AtSign size={12} className="-mr-1 shrink-0 text-faint" />
                      <span className="truncate text-[13px] font-medium">{c.label}</span>
                      <button type="button" onClick={() => setCtx((cur) => cur.filter((x) => x.id !== c.id))} aria-label={`Remove ${c.label}`} className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-faint transition-colors hover:bg-hover hover:text-ink"><X size={13} /></button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <textarea
          ref={ta}
          rows={1}
          value={text}
          onChange={onChange}
          onKeyDown={onKeyDown}
          placeholder={dictation.recording ? "Listening… speak and your words appear here" : "Ask about your leads, brain or outreach…  Type @ to add context"}
          aria-label="Message"
          className="block max-h-[220px] min-h-[52px] w-full resize-none bg-transparent px-3 pb-1 pt-3 text-[15.5px] leading-relaxed text-ink outline-none placeholder:text-faint"
        />

        {/* footer */}
        <div className="flex h-11 items-center gap-1 px-0.5">
          <AnimatePresence mode="wait" initial={false}>
            {dictation.recording ? (
              <motion.div key="rec" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="flex flex-1 items-center gap-2">
                <ToolButton label="Cancel dictation" onClick={cancelDictation}><X size={18} /></ToolButton>
                <span className="relative ml-1 flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E5322D] opacity-50" /><span className="relative h-2.5 w-2.5 rounded-full bg-[#E5322D]" /></span>
                <div className="relative min-w-0 flex-1 overflow-hidden px-1 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
                  <Waveform bars={84} className="justify-between" />
                </div>
                <span className="w-10 text-right text-[13px] font-medium text-sub num">{formatTime(dictation.seconds)}</span>
                <button type="button" onClick={stopDictation} aria-label="Stop and keep text" title="Stop and keep text" className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition-colors hover:bg-ink-2">
                  <Check size={17} strokeWidth={2.4} />
                </button>
              </motion.div>
            ) : (
              <motion.div key="tools" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="flex flex-1 items-center gap-1">
                <ToolButton label="Attach files" onClick={() => fileInput.current?.click()}><Paperclip size={18} /></ToolButton>
                <button
                  ref={atBtn}
                  type="button"
                  onClick={() => (ctxOpen ? closeCtx() : (setCtxTyped(false), setCtxQuery(""), setCtxOpen(true)))}
                  aria-label="Use from context"
                  title="Use from context"
                  aria-expanded={ctxOpen}
                  className={clsx("grid h-9 w-9 place-items-center rounded-full transition-colors", ctxOpen ? "bg-hover text-ink" : "text-sub hover:bg-hover hover:text-ink")}
                >
                  <AtSign size={18} />
                </button>
                <span className="mx-1.5 h-5 w-px bg-hair" />
                <ModelPicker value={model} onChange={onModelChange} />
                <div className="flex-1" />
                <ToolButton label="Dictate" onClick={startDictation}><Mic size={18} /></ToolButton>
                <ToolButton label="Voice mode" onClick={onVoiceMode}><AudioLines size={18} /></ToolButton>
                {streaming ? (
                  <button type="button" onClick={onStop} aria-label="Stop generating" title="Stop generating" className="ml-1 grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition-colors hover:bg-ink-2">
                    <Square size={13} fill="currentColor" />
                  </button>
                ) : (
                  <button type="submit" disabled={!canSend} aria-label="Send" title="Send (Enter)" className="ml-1 grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition-[background,opacity] hover:bg-ink-2 disabled:bg-[#d9d8d3] disabled:text-white">
                    <ArrowUp size={18} strokeWidth={2.3} />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <input ref={fileInput} type="file" multiple hidden onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
      </form>

      {/* drop overlay */}
      <AnimatePresence>
        {dragging && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
            className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-[24px] bg-white/92 outline-2 -outline-offset-2 outline-dashed outline-[#cfcec9]">
            <div className="flex items-center gap-2.5 text-[14px] font-medium"><FileUp size={18} />Drop files to attach</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
