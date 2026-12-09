"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type Details = { dateOfBirth: string; fatherName: string; residentialAddress: string };

export default function EditVolunteerCertificateDetails({
  volunteer,
  onClose,
  onSaved,
}: {
  volunteer: { id: string; applicantName: string; dateOfBirth?: string | null; fatherName?: string | null; residentialAddress?: string | null };
  onClose: () => void;
  onSaved: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [details, setDetails] = useState<Details>({
    dateOfBirth: volunteer.dateOfBirth ?? "",
    fatherName: volunteer.fatherName ?? "",
    residentialAddress: volunteer.residentialAddress ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/admin/volunteers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: volunteer.id, ...details }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save certificate details.");
      onSaved();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save certificate details.");
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = "mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm";

  return (
    <dialog ref={dialog} aria-labelledby="edit-certificate-details" onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl backdrop:bg-slate-950/60">
      <h2 id="edit-certificate-details" className="text-xl font-bold">Certificate details</h2>
      <p className="mt-1 text-sm text-gray-600">{volunteer.applicantName} ? Staff copy</p>
      <form onSubmit={save} className="mt-5 space-y-4">
        <label className="block text-sm font-semibold">
          Date of birth
          <input type="date" className={inputStyle} value={details.dateOfBirth} onChange={(event) => setDetails({ ...details, dateOfBirth: event.target.value })} />
        </label>
        <label className="block text-sm font-semibold">
          Father's name
          <input className={inputStyle} maxLength={100} value={details.fatherName} onChange={(event) => setDetails({ ...details, fatherName: event.target.value })} />
        </label>
        <label className="block text-sm font-semibold">
          Residential address
          <textarea className={inputStyle} maxLength={300} rows={3} value={details.residentialAddress} onChange={(event) => setDetails({ ...details, residentialAddress: event.target.value })} />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" disabled={saving} onClick={onClose} className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold">Cancel</button>
          <button type="submit" disabled={saving} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{saving ? "Saving?" : "Save details"}</button>
        </div>
      </form>
    </dialog>
  );
}
