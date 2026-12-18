"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Sidebar } from "./sidebar";

export type SidebarMode = "full" | "mini";
type Ctx = { mode: SidebarMode; setMode: (m: SidebarMode) => void };
const SidebarCtx = createContext<Ctx>({ mode: "full", setMode: () => {} });
export const useSidebar = () => useContext(SidebarCtx);

const KEY = "skilliq.sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<SidebarMode>("full");

  useEffect(() => {
    const saved = localStorage.getItem(KEY) as SidebarMode | null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore persisted UI state after hydration
    if (saved === "full" || saved === "mini") setModeState(saved);
  }, []);

  const setMode = useCallback((m: SidebarMode) => {
    setModeState(m);
    localStorage.setItem(KEY, m);
  }, []);

  // ⌘\ / Ctrl+\ : expand ↔ minimise the sidebar
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "\\") {
        e.preventDefault();
        setMode(mode === "mini" ? "full" : "mini");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, setMode]);

  return (
    <SidebarCtx.Provider value={{ mode, setMode }}>
      <div className="flex h-dvh gap-2.5 overflow-hidden p-2.5">
        <Sidebar />
        <main
          id="main"
          className="relative min-w-0 flex-1 overflow-y-auto rounded-[24px] bg-white shadow-[0_0_0_1px_rgb(20_20_20/0.05),0_1px_3px_rgb(20_20_20/0.04)]"
        >
          {children}
        </main>
      </div>
    </SidebarCtx.Provider>
  );
}
