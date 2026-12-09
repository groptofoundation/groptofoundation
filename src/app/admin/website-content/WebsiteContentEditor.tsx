"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ExternalLink, RotateCcw, Save, Search } from "lucide-react";
import PublicRecordsEditor from "./PublicRecordsEditor";
import WebsiteImageInput from "./WebsiteImageInput";

type Section = {
  id: string;
  title: string;
  url: string | null;
  revision: string | null;
  values: Record<string, string>;
  fields: { id: string; kind: string; value: string }[];
};

const relatedEditors: Record<string, { label: string; href: string }[]> = {
  home: [
    { label: "Social work photos and videos", href: "/admin/cms?tab=media" },
    { label: "Donation information", href: "/admin/cms?tab=donation" },
  ],
  programmes: [{ label: "Programme photos and videos", href: "/admin/cms?tab=media" }],
  contact: [{ label: "Phone, email and office address", href: "/admin/cms?tab=social" }],
  donate: [{ label: "Donation information and payment links", href: "/admin/cms?tab=donation" }],
  "trust-strip": [{ label: "Additional announcement", href: "/admin/cms?tab=announcement" }],
  footer: [{ label: "Contact and social links", href: "/admin/cms?tab=social" }],
  floating: [{ label: "Call and WhatsApp destinations", href: "/admin/cms?tab=social" }],
};

export default function WebsiteContentEditor({ sections, role }: { sections: Section[]; role: string }) {
  const [selected, setSelected] = useState(sections[0].id);
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState(() => Object.fromEntries(sections.map(
    ({ id, values, revision }) => [id, { values, revision }]
  )));
  const [drafts, setDrafts] = useState<Record<string, Record<string, string>>>({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);
  const page = sections.find(({ id }) => id === selected) ?? sections[0];
  const overrides = drafts[page.id] ?? saved[page.id].values;
  const changed = page.fields.some(({ id }) => overrides[id] !== saved[page.id].values[id]);
  const fields = page.fields.filter(({ id, kind, value }) =>
    [kind, value, overrides[id]].some((item) => item?.toLowerCase().includes(search.trim().toLowerCase()))
  );

  function edit(id: string, value?: string) {
    setDrafts((current) => {
      const next = { ...(current[page.id] ?? saved[page.id].values) };
      if (value === undefined) delete next[id];
      else next[id] = value;
      return { ...current, [page.id]: next };
    });
    setNotice(null);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/website-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageId: page.id, values: overrides, revision: saved[page.id].revision }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save this page.");
      setSaved((current) => ({ ...current, [page.id]: { values: overrides, revision: result.revision } }));
      setNotice({ text: "Changes published.", error: false });
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : "Could not save this page.", error: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-full bg-slate-50 px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-extrabold text-slate-900">Website Content</h1>
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <nav aria-label="Website pages" className="rounded-2xl border border-slate-200 bg-white p-3">
            <label htmlFor="website-page" className="block text-sm font-semibold lg:hidden">Select a page</label>
            <select
              id="website-page"
              value={selected}
              disabled={saving}
              className="mt-2 w-full rounded-lg border border-slate-300 p-2 lg:hidden"
              onChange={(event) => { setSelected(event.target.value); setSearch(""); setNotice(null); }}
            >
              {sections.map((section) => <option key={section.id} value={section.id}>{section.title}</option>)}
            </select>
            <div className="hidden space-y-1 lg:block">
              {sections.map((section) => (
                <button
                  type="button"
                  key={section.id}
                  aria-current={section.id === selected ? "page" : undefined}
                  disabled={saving}
                  className={`block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold ${section.id === selected ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50"}`}
                  onClick={() => { setSelected(section.id); setSearch(""); setNotice(null); }}
                >
                  {section.title}
                </button>
              ))}
            </div>
          </nav>

          <div className="min-w-0 space-y-5">
            <PublicRecordsEditor key={page.id} pageId={page.id} role={role} />
            <form onSubmit={save} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold">{page.title}</h2>
                {page.url && (
                  <Link href={page.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
                    View live page <ExternalLink className="h-4 w-4" />
                  </Link>
                )}
              </div>
              {relatedEditors[page.id]?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {relatedEditors[page.id].map(({ label, href }) => (
                    <Link key={href} href={href} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50">
                      {label}
                    </Link>
                  ))}
                </div>
              )}
              <div className="sticky top-0 z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-white py-3">
                <label className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2">
                  <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <input type="search" aria-label="Find a field" placeholder="Find a field" className="min-w-0 text-sm" value={search} onChange={(event) => setSearch(event.target.value)} />
                </label>
                <button disabled={!changed || saving} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">
                  <Save className="h-4 w-4" aria-hidden="true" /> {saving ? "Publishing…" : "Publish changes"}
                </button>
              </div>
              {notice && <p role="status" className={`mt-3 text-sm ${notice.error ? "text-red-700" : "text-emerald-700"}`}>{notice.text}</p>}
              <div key={page.id} className="mt-4 space-y-4">
                {fields.map((field) => {
                  const value = overrides[field.id] ?? field.value;
                  return (
                    <div key={field.id} className="rounded-xl border border-slate-200 px-4 py-3">
                      <div className="mb-2 flex items-start justify-between gap-3">
                        <label htmlFor={field.id} className="min-w-0 text-sm font-semibold text-slate-700">
                          <span className="text-xs text-slate-500">{field.kind}</span>
                          <span className="block">{field.value.trim().length > 80 ? field.value.trim().slice(0, 80) + "…" : field.value.trim()}</span>
                        </label>
                        {overrides[field.id] !== undefined && (
                          <button type="button" disabled={saving} onClick={() => edit(field.id)} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-600">
                            <RotateCcw className="h-3.5 w-3.5" /> Reset
                          </button>
                        )}
                      </div>
                      {field.kind === "Image URL" ? (
                        <WebsiteImageInput id={field.id} value={value} disabled={saving} onChange={(next) => edit(field.id, next)} />
                      ) : <textarea
                        id={field.id}
                        disabled={saving}
                        maxLength={12000}
                        rows={value.length > 100 ? 3 : 1}
                        value={value}
                        onChange={(event) => edit(field.id, event.target.value)}
                        className="block w-full resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />}
                    </div>
                  );
                })}
                {!fields.length && <p className="py-4 text-sm text-slate-500">No matching fields.</p>}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
