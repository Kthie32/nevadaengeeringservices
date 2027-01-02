"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createFormFromTemplate, deleteSavedTemplate, type SavedTemplate } from "@/server/actions/cms";
import { TemplatePicker } from "@/components/admin/PagesList";
import { Icon } from "@/components/shared/Icon";
import { SectionView } from "@/components/pages/SectionView";
import { getSectionType, type Page } from "@/lib/cms/pageSections";
import { FORM_TEMPLATES, PAGE_TEMPLATES, SECTION_TEMPLATES } from "@/lib/cms/templates";

/**
 * Website → Template library: every page, section and form template, with live previews of the
 * section templates. "Use" creates a page/form from a template (pages open in the editor).
 */
export function TemplateLibrary({ pages, saved }: { pages: Page[]; saved: SavedTemplate[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<"pages" | "sections" | "forms" | "mine">("pages");
  const [picker, setPicker] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, start] = useTransition();
  const tabs = [
    ["pages", `Page templates (${PAGE_TEMPLATES.length})`],
    ["sections", `Section templates (${SECTION_TEMPLATES.length})`],
    ["forms", `Form templates (${FORM_TEMPLATES.length})`],
    ["mine", `My saved templates (${saved.length})`],
  ] as const;

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-heading text-3xl font-bold text-white">Template library</h1>
      <p className="mt-2 max-w-3xl text-ad-muted">Professionally designed starting points in the website&apos;s own style. Using a template copies it — later changes to a page never alter the template. Save any page or section as your own template from the page editor.</p>
      <div role="tablist" className="mt-6 flex flex-wrap gap-1 rounded-xl border border-ad-border bg-ad-panel p-1">
        {tabs.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} type="button" onClick={() => setTab(k)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === k ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>
            {l}
          </button>
        ))}
      </div>
      {msg ? <p className={`mt-3 text-sm ${msg.ok ? "text-emerald-400" : "text-red-400"}`}>{msg.message}</p> : null}

      {tab === "pages" ? (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PAGE_TEMPLATES.map((t) => (
            <li key={t.id} className="flex flex-col rounded-2xl border border-ad-border bg-ad-panel p-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ad-accent">{t.category}</p>
              <h2 className="mt-1 flex items-center gap-2 font-heading text-lg font-bold text-white">
                <Icon name={t.icon} size={18} className="text-ad-accent" /> {t.name}
              </h2>
              <p className="mt-1 flex-1 text-sm text-ad-muted">{t.description}</p>
              <ol className="mt-3 grid gap-1">
                {t.sections().map((s, i) => (
                  <li key={i} className="flex items-center gap-2 rounded bg-ad-bg px-2 py-1 text-xs text-ad-text ring-1 ring-ad-border">
                    <span className="text-ad-muted">{i + 1}.</span> {getSectionType(s.type)?.label ?? s.type}
                  </li>
                ))}
              </ol>
              <button type="button" onClick={() => setPicker(t.id)} className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-ad-bright px-4 py-2 text-sm font-semibold text-white hover:brightness-110">
                <Icon name="plus" size={16} /> Use this template
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {tab === "sections" ? (
        <ul className="mt-6 grid gap-6 lg:grid-cols-2">
          {SECTION_TEMPLATES.map((t) => {
            const s = t.section();
            return (
              <li key={t.id} className="overflow-hidden rounded-2xl border border-ad-border bg-ad-panel">
                <div className="pointer-events-none relative h-56 overflow-hidden bg-white" aria-hidden="true">
                  <div className="origin-top-left scale-[0.5]" style={{ width: "200%" }}>
                    <SectionView section={s} ctx={{ preview: true }} />
                  </div>
                </div>
                <div className="p-4">
                  <h2 className="font-semibold text-white">{t.name}</h2>
                  <p className="text-sm text-ad-muted">{t.description} Add it from the page editor → Add → Styled section templates.</p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      {tab === "forms" ? (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FORM_TEMPLATES.map((t) => {
            const f = t.form();
            return (
              <li key={t.id} className="flex flex-col rounded-2xl border border-ad-border bg-ad-panel p-5">
                <h2 className="font-heading text-lg font-bold text-white">{t.name}</h2>
                <p className="mt-1 text-sm text-ad-muted">{t.description}</p>
                <ul className="mt-3 flex-1 space-y-1 text-xs text-ad-text">
                  {f.fields.map((x) => (
                    <li key={x.id}>
                      • {x.label}
                      {x.required ? <span className="text-red-300"> *</span> : null}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    start(async () => {
                      const r = await createFormFromTemplate(t.id);
                      setMsg(r);
                      if (r.ok) router.push(`/admin/forms/${r.id}`);
                    })
                  }
                  className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-ad-bright px-4 py-2 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50"
                >
                  <Icon name="plus" size={16} /> Create this form
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {tab === "mine" ? (
        <ul className="mt-6 grid gap-3">
          {saved.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-ad-border bg-ad-panel p-4">
              <Icon name={t.kind === "page" ? "design" : "template"} size={18} className="text-ad-accent" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-white">{t.name}</p>
                <p className="text-xs text-ad-muted">
                  {t.kind === "page" ? `Page template · ${t.sections?.length ?? 0} sections` : "Section template"} · saved by {t.createdBy} on {new Date(t.createdAt).toLocaleDateString("en-GB")}
                </p>
              </div>
              {t.kind === "page" ? (
                <button type="button" onClick={() => setPicker(`custom:${t.id}`)} className="rounded-lg bg-ad-bright px-3 py-1.5 text-sm font-semibold text-white">
                  Use
                </button>
              ) : null}
              <button type="button" disabled={busy} onClick={() => confirm(`Delete the template “${t.name}”? Pages made from it are not affected.`) && start(async () => (setMsg(await deleteSavedTemplate(t.id)), router.refresh()))} className="rounded-lg border border-ad-border px-3 py-1.5 text-sm text-red-300 hover:bg-red-500/10">
                Delete
              </button>
            </li>
          ))}
          {!saved.length ? <li className="rounded-xl border border-dashed border-ad-border p-8 text-center text-ad-muted">No saved templates yet. In the page editor use “Save page as template” or “Save section as template”.</li> : null}
        </ul>
      ) : null}

      {picker ? <TemplatePicker allPages={pages} saved={saved} initialTemplate={picker} onClose={() => setPicker(null)} /> : null}
    </div>
  );
}
