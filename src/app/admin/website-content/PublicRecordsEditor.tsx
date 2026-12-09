"use client";

import { useEffect, useState, type FormEvent } from "react";
import { getRecordGroup, pageRecordGroups, type RecordField } from "@/lib/website-records";
import WebsiteImageInput from "./WebsiteImageInput";

type RecordValue = string | number | boolean | null;
type ContentRecord = { id: string } & Record<string, RecordValue>;
const newRecord = "new";

function inputValue(field: RecordField, value: RecordValue | undefined) {
  if (field.type === "boolean") return value === true;
  const text = String(value ?? "");
  return field.type === "date" ? text.slice(0, 10) : text;
}

export default function PublicRecordsEditor({ pageId, role }: { pageId: string; role: string }) {
  const available = (pageRecordGroups[pageId] ?? []).filter((id) => {
    const group = getRecordGroup(id);
    return group && (!group.roles || group.roles.includes(role));
  });
  const [opened, setOpened] = useState(false);
  const [groupId, setGroupId] = useState<string>(available[0] ?? "");
  const [records, setRecords] = useState<ContentRecord[]>([]);
  const [options, setOptions] = useState<Record<string, { id: string; title: string }[]>>({});
  const [recordId, setRecordId] = useState("");
  const [draft, setDraft] = useState<Record<string, string | boolean>>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const group = getRecordGroup(groupId);
  const record = records.find(({ id }) => id === recordId);

  useEffect(() => {
    if (!opened || !groupId) return;
    const controller = new AbortController();
    setBusy(true);
    fetch("/api/admin/website-content/records?group=" + groupId, { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not load content records.");
        setRecords(result.records);
        setOptions(result.options);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setNotice(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [groupId, opened]);

  if (!group) return null;
  const activeGroup = group;

  function selectRecord(id: string) {
    setRecordId(id);
    setDraft({});
    setNotice("");
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    const adding = recordId === newRecord;
    const values = adding
      ? Object.fromEntries(activeGroup.fields.map((field) => [field.key, draft[field.key] ?? inputValue(field, undefined)]))
      : draft;
    try {
      const response = await fetch("/api/admin/website-content/records?group=" + groupId, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: adding ? null : recordId, values }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save.");
      const saved: ContentRecord = result.record;
      setRecords((current) => adding ? [...current, saved] : current.map((item) => item.id === saved.id ? saved : item));
      selectRecord(saved.id);
      setNotice("Record saved.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <details onToggle={(event) => setOpened(event.currentTarget.open)} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <summary className="cursor-pointer text-lg font-bold">Content records</summary>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm font-semibold">
          <span>Content type</span>
          <select
            value={groupId}
            disabled={busy}
            onChange={(event) => { setGroupId(event.target.value); setRecords([]); selectRecord(""); }}
            className="block w-full rounded-lg border border-slate-300 p-2 font-normal"
          >
            {available.map((id) => <option key={id} value={id}>{getRecordGroup(id)?.title}</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold">
          <span>Record</span>
          <select value={recordId} disabled={busy} onChange={(event) => selectRecord(event.target.value)} className="block w-full rounded-lg border border-slate-300 p-2 font-normal">
            <option value="">{busy ? "Loading…" : "Select a record"}</option>
            {records.map((item) => <option key={item.id} value={item.id}>{String(item[group.labelKey])}</option>)}
            <option value={newRecord}>Add a record</option>
          </select>
        </label>
      </div>
      {recordId && (
        <form key={recordId} onSubmit={save} className="mt-5 space-y-3">
          {group.fields.map((field) => {
            const value = draft[field.key] ?? inputValue(field, record?.[field.key]);
            const change = (next: string | boolean) => setDraft((current) => ({ ...current, [field.key]: next }));
            const style = "block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal";
            if (field.type === "image") {
              const id = `record-${groupId}-${field.key}`;
              return (
                <div key={field.key} className="space-y-1">
                  <label htmlFor={id} className="text-sm font-semibold">{field.label}</label>
                  <WebsiteImageInput id={id} value={String(value)} disabled={busy} required={field.required} onChange={change} />
                </div>
              );
            }
            return (
              <label key={field.key} className="block space-y-1 text-sm font-semibold">
                <span>{field.label}</span>
                {field.type === "boolean" ? (
                  <input type="checkbox" checked={value === true} disabled={busy} onChange={(event) => change(event.target.checked)} className="ml-2" />
                ) : field.type === "programme" || field.type === "campaign" ? (
                  <select value={String(value)} required={field.required} disabled={busy} onChange={(event) => change(event.target.value)} className={style}>
                    <option value="">{field.required ? "Select a record" : "None"}</option>
                    {options[field.key]?.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
                  </select>
                ) : field.type === "long" ? (
                  <textarea rows={3} required={field.required} maxLength={12000} disabled={busy} value={String(value)} onChange={(event) => change(event.target.value)} className={style} />
                ) : (
                  <input type={field.type === "date" || field.type === "number" ? field.type : "text"} step={field.type === "number" ? "any" : undefined} required={field.required} maxLength={12000} disabled={busy} value={String(value)} onChange={(event) => change(event.target.value)} className={style} />
                )}
              </label>
            );
          })}
          <button type="submit" disabled={busy || (recordId !== newRecord && !Object.keys(draft).length)} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            Save record
          </button>
        </form>
      )}
      {notice && <p role="status" className="mt-3 text-sm text-slate-700">{notice}</p>}
    </details>
  );
}
