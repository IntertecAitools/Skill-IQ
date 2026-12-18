/* Outreach view data derived from the shared mock. Front end only. */
import { leads, pitchFor, threads, type LeadStatus, type Thread } from "./mock";

/* ── Kanban ───────────────────────────────────────────── */
export type ColumnKey = "planned" | "sent" | "opened" | "replied" | "closed";

export const columns: { key: ColumnKey; label: string; statuses: LeadStatus[]; drop: LeadStatus; bg: string; fg: string }[] = [
  { key: "planned", label: "Planned", statuses: ["planned", "drafted"], drop: "planned", bg: "#FDECC8", fg: "#5C3B12" },
  { key: "sent", label: "Sent", statuses: ["sent", "bounced"], drop: "sent", bg: "#E9E8E4", fg: "#3A3834" },
  { key: "opened", label: "Opened", statuses: ["opened"], drop: "opened", bg: "#D9E8F5", fg: "#183347" },
  { key: "replied", label: "Replied", statuses: ["replied"], drop: "replied", bg: "#DBEDDB", fg: "#1C3829" },
  { key: "closed", label: "Closed", statuses: ["won", "lost"], drop: "won", bg: "#ECE2F2", fg: "#412454" },
];

export type BoardCard = { id: string; lead: string; subject: string; status: LeadStatus; next: string; col: ColumnKey; thread?: Thread };

export function columnFor(status: LeadStatus): ColumnKey {
  return columns.find((c) => c.statuses.includes(status))?.key ?? "planned";
}

export function initialBoard(): BoardCard[] {
  const fromThreads: BoardCard[] = threads.map((t, i) => ({
    id: `t${i}`, lead: t.lead, subject: t.subject, status: t.status, next: t.next, col: columnFor(t.status), thread: t,
  }));
  // Leads already in a thread live in their thread's column; the rest of the emailable shortlist is "Planned".
  const inThread = new Set(threads.map((t) => t.lead));
  const planned: BoardCard[] = leads
    .filter((l) => !inThread.has(l.name) && l.contact.includes("@") && (l.status === "planned" || l.status === "drafted" || (l.status === "new" && l.score >= 60)))
    .map((l, i) => {
      const status: LeadStatus = l.status === "new" ? (i === 0 ? "drafted" : "planned") : l.status;
      return {
        id: `l${l.id}`, lead: l.name, subject: pitchFor(l).subject, status,
        next: status === "drafted" ? "Review draft" : "Not drafted", col: "planned" as ColumnKey,
      };
    });
  return [...planned, ...fromThreads];
}

export const boardStats: { label: string; value: string; tone?: "warn" }[] = [
  { label: "Sent", value: "38" },
  { label: "Open rate", value: "61%" },
  { label: "Reply rate", value: "18%" },
  { label: "Replied", value: "7" },
  { label: "Won", value: "2 · $1,150" },
  { label: "Follow-ups due", value: "3", tone: "warn" },
];

/* ── Thread detail (drawer) ───────────────────────────── */
export type Step = { label: string; when: string; state: "done" | "now" | "todo" | "bad" };

const order: LeadStatus[] = ["sent", "opened", "replied", "won"];

export function timelineFor(t: Pick<Thread, "status" | "sent" | "last">): Step[] {
  const reached = t.status === "lost" ? 2 : t.status === "bounced" ? 0 : order.indexOf(t.status);
  const isPlanned = t.status === "planned" || t.status === "drafted";
  const opened = t.status === "opened" ? t.last : "Opened";
  const steps: Step[] = [
    { label: "Pitch sent", when: isPlanned ? "Not sent yet" : `${t.sent} · from Gmail`, state: isPlanned ? "todo" : "done" },
    { label: "Opened", when: reached >= 1 ? (t.status === "opened" ? opened : "Opened 4×") : "Waiting", state: reached >= 1 ? "done" : "todo" },
    { label: "Replied", when: reached >= 2 ? (t.status === "replied" ? t.last : "Replied") : "Waiting", state: reached >= 2 ? "done" : "todo" },
    { label: "Deal", when: t.status === "won" ? t.last : t.status === "lost" ? t.last : "Not yet", state: t.status === "won" ? "done" : t.status === "lost" ? "bad" : "todo" },
  ];
  if (t.status === "bounced") steps.splice(1, 3, { label: "Bounced", when: "Address not found", state: "bad" });
  // Mark the first pending step as the current one
  const firstTodo = steps.findIndex((s) => s.state === "todo");
  if (firstTodo > 0 && steps[firstTodo - 1].state === "done") steps[firstTodo] = { ...steps[firstTodo], state: "now" };
  return steps;
}

export const replies: Record<string, { quote: string; from: string; when: string }> = {
  "Bluebird Coffee Co.": { quote: "Love this! Can you send your rates for 2 reels? We'd want them before our January menu launch.", from: "Jo", when: "2h ago" },
  "Fern & Fig Bakery": { quote: "Let's do it. $400 for one reel works, can you shoot on the 20th?", from: "Priya", when: "Dec 14" },
  "Uptown Juice Bar": { quote: "Thanks for reaching out, we're not doing creator work this quarter.", from: "Sam", when: "Dec 9" },
};

export const suggestedReply =
  "Hi Jo, thanks! For 2 reels it's $750 total: one 15s menu reel and one behind-the-counter piece, delivered a week before launch. Happy to shoot whenever suits you.";

export const inboxHealth = { auth: "Pass", spam: "0.0%", bounces: 1, sent: 12, cap: 40 };

/* ── List filters ─────────────────────────────────────── */
export type Filter = "all" | "replied" | "waiting" | "closed";
export const filters: { value: Filter; label: string; statuses: LeadStatus[] | null }[] = [
  { value: "all", label: "All", statuses: null },
  { value: "replied", label: "Replied", statuses: ["replied"] },
  { value: "waiting", label: "Waiting", statuses: ["sent", "opened", "bounced"] },
  { value: "closed", label: "Closed", statuses: ["won", "lost"] },
];
