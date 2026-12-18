"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Info, SquarePen } from "lucide-react";
import { BrandIcon, type BrandKey } from "@/lib/brands";
import { creator, ideas, mockReply, models } from "@/lib/mock";
import { actionsFor, draftNudge, loadSession, tokenize, type Attachment, type ChatMessage, type ContextItem } from "@/lib/session";
import { ButtonLink } from "@/components/ui";
import { Composer, type Outgoing } from "./composer";
import { AssistantMessage, UserMessage } from "./message";
import { AUTO, modelName } from "./model-picker";
import { VoiceMode } from "./voice";

const DEFAULT_MODEL = models.find((m) => m.default)?.id ?? models[0].id;
const IDEA_BRANDS: BrandKey[] = ["places", "youtube", "instagram"];

let mid = 0;
const newId = (p: string) => `${p}${Date.now().toString(36)}${(mid++).toString(36)}`;

function replyFor(text: string, attachments: Attachment[] = [], context: ContextItem[] = []) {
  if (text) return mockReply(text) + draftNudge(text);
  if (attachments.length) return `Got **${attachments.length} file${attachments.length > 1 ? "s" : ""}**. I'll read ${attachments.length > 1 ? "them" : "it"} into your brain and tell you what's new. Want me to look for pitch ideas in ${attachments.length > 1 ? "them" : "it"} too?`;
  if (context.length) return `I've pulled in **${context.map((c) => c.label).join(", ")}**. What would you like to do with ${context.length > 1 ? "them" : "it"}?`;
  return mockReply("");
}

function turn(o: Outgoing, model: string): ChatMessage[] {
  const q = o.text || o.context.map((c) => c.label).join(" ") || "upload file";
  return [
    { id: newId("u"), role: "user", text: o.text, attachments: o.attachments, context: o.context },
    { id: newId("a"), role: "assistant", text: replyFor(o.text, o.attachments, o.context), phase: "thinking", shown: 0, actions: actionsFor(q), model: model === AUTO ? `Auto · ${models[0].name}` : modelName(model) },
  ];
}

/** Reads ?q= (start a chat with that message) and ?s= (open a recent session). */
export function SessionView() {
  const sp = useSearchParams();
  return <Chat key={sp.toString()} q={sp.get("q")} s={sp.get("s")} />;
}

function Chat({ q, s }: { q: string | null; s: string | null }) {
  const [loaded] = useState(() => loadSession(s));
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [messages, setMessages] = useState<ChatMessage[]>(() => loaded?.messages ?? (q?.trim() ? turn({ text: q.trim(), attachments: [], context: [] }, DEFAULT_MODEL) : []));
  const [voice, setVoice] = useState(false);
  const [toast, setToast] = useState<{ id: number; msg: string } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  /* ── streaming loop: thinking → streaming (word by word) → done ── */
  const active = messages.find((m) => m.role === "assistant" && m.phase !== "done");
  const activeId = active?.id;
  const activePhase = active?.phase;
  const activeShown = active?.shown ?? 0;
  const activeTotal = active ? tokenize(active.text).length : 0;

  const patch = useCallback((id: string, fn: (m: ChatMessage) => Partial<ChatMessage>) => {
    setMessages((cur) => cur.map((m) => (m.id === id ? { ...m, ...fn(m) } : m)));
  }, []);

  useEffect(() => {
    if (!activeId) return;
    let t: ReturnType<typeof setTimeout>;
    if (activePhase === "thinking") t = setTimeout(() => patch(activeId, () => ({ phase: "streaming", shown: 0 })), 750);
    else if (activeShown >= activeTotal) t = setTimeout(() => patch(activeId, () => ({ phase: "done" })), 60);
    else t = setTimeout(() => patch(activeId, (m) => ({ shown: (m.shown ?? 0) + 1 })), 26 + (activeShown % 4) * 9);
    return () => clearTimeout(t);
  }, [activeId, activePhase, activeShown, activeTotal, patch]);

  /* ── keep pinned to the bottom unless the user scrolled up ── */
  useEffect(() => {
    const el = scroller.current;
    if (el && stick.current) el.scrollTo({ top: el.scrollHeight, behavior: activePhase === "streaming" ? "auto" : "smooth" });
  }, [messages, activePhase]);

  const onScroll = () => {
    const el = scroller.current;
    if (el) stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  const send = (o: Outgoing) => {
    stick.current = true;
    setMessages((cur) => [...cur, ...turn(o, model)]);
  };

  const stop = () => {
    if (!activeId) return;
    patch(activeId, (m) => ({ phase: "done", text: m.phase === "thinking" ? "Stopped." : tokenize(m.text).slice(0, m.shown ?? 0).join("").trimEnd() }));
  };

  const regenerate = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    const base = replyFor(lastUser.text, lastUser.attachments, lastUser.context);
    stick.current = true;
    setMessages((cur) => {
      const i = cur.length - 1;
      if (cur[i]?.role !== "assistant") return cur;
      return [...cur.slice(0, i), { ...cur[i], id: newId("a"), text: `Here's another take. ${base}`, phase: "thinking", shown: 0, model: model === AUTO ? `Auto · ${models[0].name}` : modelName(model) }];
    });
  };

  const showToast = useCallback((msg: string) => setToast({ id: Date.now(), msg }), []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  const firstUser = messages.find((m) => m.role === "user");
  const title = loaded?.title ?? (firstUser?.text ? (firstUser.text.length > 52 ? `${firstUser.text.slice(0, 50).trimEnd()}…` : firstUser.text) : "New session");
  const eyebrow = loaded ? `Recent session · ${loaded.when}` : "Sessions";
  const empty = messages.length === 0;

  return (
    <div className="relative flex h-full flex-col">
      {/* header */}
      <header className="flex items-end justify-between gap-6 px-8 pb-3 pt-8">
        <div className="min-w-0">
          <div className="text-[13px] text-sub">{eyebrow}</div>
          <h1 className="truncate font-display text-[38px] font-bold leading-[1.1] tracking-[-0.025em]">{title}</h1>
        </div>
        {!empty && <ButtonLink href="/session" variant="secondary" size="sm" icon={SquarePen}>New session</ButtonLink>}
      </header>

      {/* conversation */}
      <div ref={scroller} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto">
        {empty ? (
          <div className="mx-auto flex h-full max-w-[760px] flex-col items-center justify-center px-6 pb-10 text-center animate-fade-up">
            <BrandIcon brand="ai" size={52} radius={16} />
            <h2 className="mt-5 font-display text-[28px] font-bold tracking-[-0.02em]">What should we work on, {creator.first}?</h2>
            <p className="mt-1.5 text-[14.5px] text-sub">Ask about leads, your brain or outreach. Attach files, or type <span className="font-medium text-ink">@</span> to add context.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              {ideas.map((t, i) => (
                <button
                  key={t}
                  onClick={() => send({ text: t, attachments: [], context: [] })}
                  className="inline-flex h-10 items-center gap-2.5 rounded-full bg-white pl-1.5 pr-4 text-[14px] text-ink-2 shadow-[0_0_0_1px_var(--color-line)] transition-shadow hover:shadow-[0_0_0_1px_var(--color-ink)]"
                >
                  <BrandIcon brand={IDEA_BRANDS[i % IDEA_BRANDS.length]} size={28} radius={14} />
                  {t}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-[760px] space-y-8 px-6 pb-10 pt-6">
            {messages.map((m, i) =>
              m.role === "user" ? <UserMessage key={m.id} m={m} /> : <AssistantMessage key={m.id} m={m} isLast={i === messages.length - 1} onRegenerate={regenerate} />,
            )}
          </div>
        )}
      </div>

      {/* composer */}
      <div className="relative px-8 pb-4 pt-1">
        <div className="pointer-events-none absolute inset-x-0 -top-10 h-10 bg-gradient-to-t from-white to-white/0" />
        <div className="relative mx-auto max-w-[760px]">
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.id}
                role="status"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.2 }}
                className="absolute -top-14 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-ink px-4 py-2.5 text-[13px] text-white shadow-[0_12px_30px_-8px_rgb(20_20_20/0.4)]"
              >
                <Info size={15} className="text-white/70" />
                {toast.msg}
              </motion.div>
            )}
          </AnimatePresence>
          <Composer
            onSend={send}
            streaming={!!activeId}
            onStop={stop}
            model={model}
            onModelChange={setModel}
            onVoiceMode={() => setVoice(true)}
            onToast={showToast}
            autoFocus
          />
          <p className="mt-2.5 text-center text-[12px] text-faint">SkillIQ can make mistakes. Check pitches before sending.</p>
        </div>
      </div>

      <VoiceMode open={voice} onClose={() => setVoice(false)} model={modelName(model)} />
    </div>
  );
}
