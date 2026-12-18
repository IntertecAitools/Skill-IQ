"use client";
/* Templates: email and DM templates with highlighted variables, plus an editor drawer with a variable menu. */
import { Fragment, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Braces, PenLine, Plus } from "lucide-react";
import { Button, SectionTitle, Segmented, cx } from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { sendingProvider } from "@/lib/mock";
import { VARS, type Channel, type Template } from "@/lib/drafts";
import { Drawer, DrawerHead } from "./drawer";
import type { Store } from "./outreach-view";
import { useToast } from "./toast";

/** Render text with {variables} shown as chips. */
export function WithVars({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(/(\{\w+\})/g).map((part, i) =>
        /^\{\w+\}$/.test(part) ? (
          <span key={i} className="mx-px inline-flex items-center rounded-[6px] bg-ink/[0.06] px-1 py-px font-mono text-[0.86em] font-medium text-ink shadow-[inset_0_0_0_1px_rgb(20_20_20/0.06)]">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </span>
  );
}

export function TemplatesTab({ o }: { o: Store }) {
  const [editing, setEditing] = useState<Template | null>(null);
  const toast = useToast();
  const cols: { channel: Channel; title: string }[] = [
    { channel: "email", title: "Email templates" },
    { channel: "dm", title: "DM templates" },
  ];

  const save = (t: Template) => {
    o.setTpls((p) => (p.some((x) => x.id === t.id) ? p.map((x) => (x.id === t.id ? t : x)) : [...p, t]));
    toast(`Saved “${t.name}”`);
    setEditing(null);
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-sub">Drafts start from these. Variables fill in from each lead and your brain.</p>
        <Button size="sm" className="h-9" icon={Plus} onClick={() => setEditing({ id: `t${Date.now().toString(36)}`, name: "", channel: "email", subject: "", body: "Hi {business} team,\n\n", uses: 0, reply: 0 })}>
          New template
        </Button>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {cols.map((c) => (
          <section key={c.channel}>
            <SectionTitle>
              <span className="inline-flex items-center gap-2">
                <BrandIcon brand={c.channel === "dm" ? "instagram" : sendingProvider} size={18} />
                {c.title}
              </span>
            </SectionTitle>
            <ul className="mt-3 space-y-3">
              <AnimatePresence initial={false}>
                {o.tpls
                  .filter((t) => t.channel === c.channel)
                  .map((t) => (
                    <motion.li key={t.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                      <TemplateCard t={t} onEdit={() => setEditing(t)} />
                    </motion.li>
                  ))}
              </AnimatePresence>
            </ul>
          </section>
        ))}
      </div>
      <Editor t={editing} onClose={() => setEditing(null)} onSave={save} />
    </>
  );
}

function TemplateCard({ t, onEdit }: { t: Template; onEdit: () => void }) {
  return (
    <div className="card group p-4 transition-shadow hover:shadow-[var(--shadow-raise)]">
      <div className="flex items-center gap-2.5">
        <BrandIcon brand={t.channel === "dm" ? "instagram" : sendingProvider} size={20} />
        <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold">{t.name || "Untitled"}</span>
        <Button size="sm" variant="ghost" icon={PenLine} onClick={onEdit} aria-label={`Edit ${t.name}`}>
          Edit
        </Button>
      </div>
      {t.subject && (
        <div className="mt-2 truncate text-[13px] font-medium text-ink-2">
          <WithVars text={t.subject} />
        </div>
      )}
      <p className="mt-1.5 line-clamp-3 whitespace-pre-line text-[13px] leading-[1.6] text-sub">
        <WithVars text={t.body.replace(/\n\n+/g, " ")} />
      </p>
      <div className="mt-3 flex items-center gap-4 text-[12px] text-sub">
        <span>
          Used <span className="num font-semibold text-ink">{t.uses}</span>×
        </span>
        <span>
          <span className="num font-semibold text-ink">{t.reply}%</span> reply rate
        </span>
      </div>
    </div>
  );
}

function Editor({ t, onClose, onSave }: { t: Template | null; onClose: () => void; onSave: (t: Template) => void }) {
  return (
    <Drawer open={!!t} onClose={onClose} label="Edit template" width={520}>
      {t && <EditorBody key={t.id} t={t} onClose={onClose} onSave={onSave} />}
    </Drawer>
  );
}

function EditorBody({ t, onClose, onSave }: { t: Template; onClose: () => void; onSave: (t: Template) => void }) {
  const [draft, setDraft] = useState(t);
  const [menu, setMenu] = useState(false);
  const body = useRef<HTMLTextAreaElement>(null);
  const isNew = t.uses === 0 && !t.name;

  const insert = (v: string) => {
    const el = body.current;
    const at = el ? el.selectionStart : draft.body.length;
    const end = el ? el.selectionEnd : at;
    setDraft((d) => ({ ...d, body: d.body.slice(0, at) + v + d.body.slice(end) }));
    setMenu(false);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(at + v.length, at + v.length);
    });
  };

  const field = "h-10 w-full rounded-[12px] bg-white px-3 text-[14px] shadow-[0_0_0_1px_var(--color-line)] outline-none focus:shadow-[0_0_0_1.5px_var(--color-ink)]";

  return (
    <>
      <DrawerHead
        onClose={onClose}
        icon={<BrandIcon brand={draft.channel === "dm" ? "instagram" : sendingProvider} size={40} />}
        title={isNew ? "New template" : `Edit “${t.name}”`}
        sub={isNew ? "Write it once, reuse it on every draft" : `Used ${t.uses}× · ${t.reply}% reply rate`}
      />
      <div className="flex-1 space-y-4 overflow-y-auto px-6 pb-6">
        <label className="block">
          <span className="text-[12.5px] font-medium text-sub">Name</span>
          <input data-autofocus value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Holiday menu pitch" className={cx(field, "mt-1.5")} />
        </label>
        {isNew && (
          <div>
            <span className="text-[12.5px] font-medium text-sub">Channel</span>
            <div className="mt-1.5">
              <Segmented
                size="sm"
                value={draft.channel}
                onChange={(c) => setDraft({ ...draft, channel: c, subject: c === "dm" ? undefined : draft.subject ?? "" })}
                options={[
                  { value: "email", label: "Email" },
                  { value: "dm", label: "Instagram DM" },
                ]}
              />
            </div>
          </div>
        )}
        {draft.channel === "email" && (
          <label className="block">
            <span className="text-[12.5px] font-medium text-sub">Subject</span>
            <input value={draft.subject ?? ""} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} className={cx(field, "mt-1.5")} />
          </label>
        )}
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="tpl-body" className="text-[12.5px] font-medium text-sub">
              Message
            </label>
            <div className="relative">
              <Button size="sm" variant="ghost" icon={Braces} aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
                Insert variable
              </Button>
              <AnimatePresence>
                {menu && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -2 }}
                    transition={{ duration: 0.16 }}
                    onKeyDown={(e) => e.key === "Escape" && (e.stopPropagation(), setMenu(false))}
                    className="absolute right-0 top-9 z-10 w-[220px] rounded-[14px] bg-white p-1.5 shadow-[var(--shadow-float)]"
                  >
                    {VARS.map((v, i) => (
                      <button key={v} role="menuitem" autoFocus={i === 0} onClick={() => insert(v)} className="flex w-full items-center justify-between rounded-[10px] px-2.5 py-2 text-left text-[13px] hover:bg-hover focus-visible:bg-hover">
                        <WithVars text={v} />
                        <span className="text-[12px] text-sub">{varHint[v]}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          <textarea
            id="tpl-body"
            ref={body}
            value={draft.body}
            onChange={(e) => setDraft({ ...draft, body: e.target.value })}
            rows={draft.channel === "email" ? 11 : 5}
            className="mt-1.5 w-full resize-y rounded-[12px] bg-white p-3.5 text-[13.5px] leading-[1.6] shadow-[0_0_0_1px_var(--color-line)] outline-none focus:shadow-[0_0_0_1.5px_var(--color-ink)]"
          />
        </div>
        <div className="well p-4">
          <div className="text-[12.5px] font-medium text-sub">Preview</div>
          {draft.subject && (
            <div className="mt-1.5 text-[13.5px] font-semibold">
              <WithVars text={draft.subject} />
            </div>
          )}
          <p className="mt-1.5 whitespace-pre-line text-[13px] leading-[1.6] text-ink-2">
            <WithVars text={draft.body} />
          </p>
        </div>
      </div>
      <div className="flex gap-2 px-6 pb-6 pt-3 shadow-[0_-1px_0_var(--color-hair)]">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          Cancel
        </Button>
        <Button className="flex-1" disabled={!draft.name.trim() || !draft.body.trim()} onClick={() => onSave({ ...draft, name: draft.name.trim() })}>
          Save template
        </Button>
      </div>
    </>
  );
}

const varHint: Record<(typeof VARS)[number], string> = {
  "{business}": "Business name",
  "{hook}": "Their menu item",
  "{reel}": "Best-fit reel",
  "{views}": "Reel views",
  "{first_name}": "Your first name",
};
