"use client";
import { useState } from "react";
import { BellOff } from "lucide-react";
import { notificationRows } from "@/lib/settings";
import { Group, Row, SectionHead, Toggle } from "./controls";

export function NotificationsSection() {
  const [rows, setRows] = useState(notificationRows);
  const [quiet, setQuiet] = useState(true);
  const set = (id: string, k: "email" | "app", v: boolean) => setRows((cur) => cur.map((r) => (r.id === id ? { ...r, [k]: v } : r)));

  return (
    <div>
      <SectionHead title="Notifications" sub="Choose what reaches you, and where." />
      <div className="space-y-3">
        <Group>
          <div className="flex items-center gap-8 px-4 pb-1 pt-3 text-[11.5px] font-medium text-faint">
            <span className="flex-1">When</span>
            <span className="w-[42px] text-center">Email</span>
            <span className="w-[42px] text-center">In app</span>
          </div>
          {rows.map((r) => (
            <Row key={r.id} label={r.label} hint={r.hint} className="transition-colors hover:bg-well">
              <div className="flex gap-8">
                <Toggle label={`${r.label} by email`} checked={r.email} onChange={(v) => set(r.id, "email", v)} />
                <Toggle label={`${r.label} in app`} checked={r.app} onChange={(v) => set(r.id, "app", v)} />
              </div>
            </Row>
          ))}
        </Group>
        <Group>
          <Row
            label={
              <span className="flex items-center gap-2">
                <BellOff size={15} />
                Quiet hours
              </span>
            }
            hint="Hold everything except replies between 9 pm and 8 am"
          >
            <Toggle label="Quiet hours" checked={quiet} onChange={setQuiet} />
          </Row>
        </Group>
      </div>
    </div>
  );
}
