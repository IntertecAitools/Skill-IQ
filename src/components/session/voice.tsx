"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import clsx from "clsx";
import { Mic, MicOff, PhoneOff, X } from "lucide-react";
import { mockReply } from "@/lib/mock";

/* ── Web Speech API (Chrome ships it as webkitSpeechRecognition) ── */
type SRResult = { isFinal: boolean; 0: { transcript: string } };
type SREvent = { resultIndex: number; results: ArrayLike<SRResult> };
type SR = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type SRCtor = new () => SR;

function getRecognition(): SRCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** Dictation into the composer. Falls back to a recording preview when the API is missing or blocked. */
export function useDictation({ onText, onFallback }: { onText: (t: string) => void; onFallback: (msg: string) => void }) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const rec = useRef<SR | null>(null);
  const cb = useRef({ onText, onFallback });
  useEffect(() => {
    cb.current = { onText, onFallback };
  });

  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [recording]);

  const start = useCallback(() => {
    setSeconds(0);
    setRecording(true);
    const Ctor = getRecognition();
    if (!Ctor) {
      cb.current.onFallback("Dictation isn't available in this browser. Showing a preview.");
      return;
    }
    try {
      const r = new Ctor();
      r.continuous = true;
      r.interimResults = true;
      r.lang = "en-US";
      r.onresult = (e) => {
        let text = "";
        for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
        cb.current.onText(text.trim());
      };
      r.onerror = (e) => {
        if (e.error === "aborted") return;
        cb.current.onFallback(e.error === "not-allowed" ? "Microphone access is blocked. Showing a preview." : "Dictation couldn't start here. Showing a preview.");
      };
      r.onend = () => { rec.current = null; };
      r.start();
      rec.current = r;
    } catch {
      cb.current.onFallback("Dictation couldn't start here. Showing a preview.");
    }
  }, []);

  const stop = useCallback(() => {
    rec.current?.stop();
    rec.current = null;
    setRecording(false);
  }, []);
  const cancel = useCallback(() => {
    rec.current?.abort();
    rec.current = null;
    setRecording(false);
  }, []);

  useEffect(() => () => rec.current?.abort(), []);

  return { recording, seconds, start, stop, cancel };
}

export function formatTime(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Live-looking waveform bars. Heights follow a fixed pseudo-random pattern so renders are stable. */
export function Waveform({ bars = 40, className, color = "#141414" }: { bars?: number; className?: string; color?: string }) {
  return (
    <div className={clsx("flex h-7 items-center gap-[3px]", className)} aria-hidden>
      {Array.from({ length: bars }, (_, i) => {
        const a = 0.25 + ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.75;
        const b = 0.2 + ((Math.sin(i * 78.233) * 12345.678) % 1 + 1) % 1 * 0.8;
        return (
          <motion.span
            key={i}
            className="w-[3px] shrink-0 rounded-full"
            style={{ height: "100%", background: color, originY: 0.5 }}
            initial={{ scaleY: 0.15 }}
            animate={{ scaleY: [0.15, a, b * 0.6, b, 0.2] }}
            transition={{ duration: 1.1 + (i % 5) * 0.12, repeat: Infinity, ease: "easeInOut", delay: (i % 7) * 0.06 }}
          />
        );
      })}
    </div>
  );
}

/* ── Full voice conversation (mocked) ── */
type VoiceState = "listening" | "thinking" | "speaking";
const STATE_LABEL: Record<VoiceState, string> = { listening: "Listening…", thinking: "Thinking…", speaking: "Speaking" };

export function VoiceMode({ open, onClose, model }: { open: boolean; onClose: () => void; model: string }) {
  return <AnimatePresence>{open && <VoiceOverlay onClose={onClose} model={model} />}</AnimatePresence>;
}

function VoiceOverlay({ onClose, model }: { onClose: () => void; model: string }) {
  const [state, setState] = useState<VoiceState>("listening");
  const [muted, setMuted] = useState(false);
  const [turn, setTurn] = useState(0);
  const endRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    endRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (muted && state === "listening") return;
    const next: Record<VoiceState, [VoiceState, number]> = { listening: ["thinking", 3600], thinking: ["speaking", 1400], speaking: ["listening", 5200] };
    const [to, ms] = next[state];
    const t = setTimeout(() => {
      setState(to);
      if (to === "listening") setTurn((n) => n + 1);
    }, ms);
    return () => clearTimeout(t);
  }, [state, muted]);

  const heard = ["Which café should I pitch first?", "Draft a follow-up for Juniper.", "What does my audience save most?"][turn % 3];
  const said = mockReply(heard).replace(/\*\*/g, "");
  const speaking = state === "speaking";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="absolute inset-0 z-[70] flex flex-col items-center justify-between bg-white px-8 py-8"
      role="dialog"
      aria-label="Voice mode"
    >
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-2 text-[13px] text-sub">
          <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D62976] opacity-60" /><span className="relative h-2 w-2 rounded-full bg-[#D62976]" /></span>
          Voice mode · {model}
        </div>
        <button onClick={onClose} aria-label="Close voice mode" className="grid h-9 w-9 place-items-center rounded-full text-sub transition-colors hover:bg-hover hover:text-ink"><X size={18} /></button>
      </div>

      <div className="flex flex-col items-center">
        <div className="relative grid h-[260px] w-[260px] place-items-center">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="absolute inset-[40px] rounded-full"
              style={{ background: "radial-gradient(circle, rgb(214 41 118 / 0.18), rgb(250 126 30 / 0.0) 70%)" }}
              animate={state === "thinking" ? { scale: 1, opacity: 0.4 } : { scale: [1, 1.5 + i * 0.12], opacity: [0.7, 0] }}
              transition={state === "thinking" ? { duration: 0.4 } : { duration: 2.4, repeat: Infinity, delay: i * 0.8, ease: "easeOut" }}
            />
          ))}
          <motion.div
            className="relative h-[168px] w-[168px] rounded-full shadow-[0_24px_60px_-12px_rgb(214_41_118/0.45)]"
            style={{ background: "conic-gradient(from 210deg, #FEDA75, #FA7E1E, #D62976, #962FBF, #4F5BD5, #FA7E1E, #FEDA75)" }}
            animate={{
              scale: speaking ? [1, 1.07, 0.98, 1.05, 1] : state === "listening" && !muted ? [1, 1.03, 1] : 0.94,
              rotate: 360,
            }}
            transition={{
              scale: { duration: speaking ? 1.2 : 2.6, repeat: Infinity, ease: "easeInOut" },
              rotate: { duration: state === "thinking" ? 2 : 12, repeat: Infinity, ease: "linear" },
            }}
          >
            <span className="absolute inset-[3px] rounded-full bg-[radial-gradient(circle_at_35%_30%,rgb(255_255_255/0.55),rgb(255_255_255/0)_55%)]" />
          </motion.div>
        </div>

        <div className="mt-6 font-display text-[26px] font-bold tracking-[-0.02em]">{muted && state === "listening" ? "Muted" : STATE_LABEL[state]}</div>
        <div className="mt-2 h-[72px] max-w-[520px] text-center text-[15px] leading-relaxed text-sub">
          <AnimatePresence mode="wait">
            <motion.p key={`${state}-${turn}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              {state === "listening" ? (muted ? "Unmute to keep talking." : "Go ahead, I'm listening.") : state === "thinking" ? `“${heard}”` : said}
            </motion.p>
          </AnimatePresence>
        </div>
        <Waveform bars={28} className={clsx("mt-2 transition-opacity", state === "listening" && !muted ? "opacity-100" : "opacity-0")} color="#D62976" />
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={() => setMuted((m) => !m)}
          aria-pressed={muted}
          aria-label={muted ? "Unmute microphone" : "Mute microphone"}
          className={clsx("grid h-14 w-14 place-items-center rounded-full transition-colors", muted ? "bg-ink text-white" : "bg-well text-ink shadow-[inset_0_0_0_1px_var(--color-hair)] hover:bg-hover")}
        >
          {muted ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
        <button ref={endRef} onClick={onClose} className="inline-flex h-14 items-center gap-2 rounded-full bg-[#E5322D] px-6 font-medium text-white transition-colors hover:bg-[#cc2a26]">
          <PhoneOff size={19} />End
        </button>
      </div>
    </motion.div>
  );
}
