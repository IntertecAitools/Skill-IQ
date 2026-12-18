"use client";
/* A tiny toast for Outreach: one message at a time, bottom centre, with an optional action. */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CircleCheck } from "lucide-react";

type ToastMsg = { id: number; text: string; action?: { label: string; onClick: () => void } };
type Show = (text: string, action?: ToastMsg["action"]) => void;

const Ctx = createContext<Show>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<ToastMsg | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = useCallback<Show>((text, action) => {
    clearTimeout(timer.current);
    setMsg({ id: Date.now(), text, action });
    timer.current = setTimeout(() => setMsg(null), 3800);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Ctx.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[900] flex justify-center">
        <AnimatePresence>
          {msg && (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4, transition: { duration: 0.15 } }}
              transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
              className="pointer-events-auto flex items-center gap-3 rounded-full bg-ink py-2 pl-3.5 pr-2 text-[13.5px] text-white shadow-[0_12px_32px_-8px_rgb(20_20_20/0.4)]"
            >
              <CircleCheck size={16} className="text-[#7ee2a0]" />
              <span>{msg.text}</span>
              {msg.action ? (
                <button
                  onClick={() => {
                    msg.action?.onClick();
                    setMsg(null);
                  }}
                  className="rounded-full bg-white/12 px-3 py-1 text-[13px] font-semibold hover:bg-white/20"
                >
                  {msg.action.label}
                </button>
              ) : (
                <span className="w-1.5" />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
