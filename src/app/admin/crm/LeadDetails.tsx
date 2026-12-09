"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Clock, X } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";

export type Lead = {
  id: string;
  title: string;
  stage: string;
  source: string;
  priority: string;
  notes: string | null;
  estimatedValue: number | null;
  nextFollowUpDate: string | null;
  createdAt: string;
  updatedAt: string;
  owner: { name: string } | null;
  contact: { name: string; email: string; phone: string | null; organization: string | null; type: string } | null;
  activities: { id: string; type: string; description: string; performedBy: string; createdAt: string }[];
};

function displayLabel(value: string) {
  return value.toLowerCase().split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold text-gray-500">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-gray-900">{children ?? "—"}</dd>
    </div>
  );
}

export default function LeadDetails({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = dialog.current;
    const opener = document.activeElement;
    element?.showModal();
    closeButton.current?.focus();
    return () => {
      element?.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="lead-details-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-2xl border border-gray-200 bg-white text-gray-900 shadow-2xl backdrop:bg-slate-950/60"
    >
      <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-gray-200 bg-white px-5 py-4 sm:px-7">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-brand-700">{displayLabel(lead.stage)} · {displayLabel(lead.priority)} priority</p>
          <h2 id="lead-details-title" className="mt-1 break-words text-xl font-extrabold sm:text-2xl">{lead.title}</h2>
        </div>
        <button ref={closeButton} type="button" onClick={onClose} aria-label="Close enquiry details" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gray-200 hover:bg-gray-100">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      <div className="space-y-6 px-5 py-5 sm:px-7">
        <section>
          <h3 className="text-base font-bold">Contact details</h3>
          <dl className="mt-3 grid grid-cols-1 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
            <Field label="Name">{lead.contact?.name}</Field>
            <Field label="Organisation">{lead.contact?.organization}</Field>
            <Field label="Email">{lead.contact?.email && <a className="text-brand-700 hover:underline" href={`mailto:${lead.contact.email}`}>{lead.contact.email}</a>}</Field>
            <Field label="Phone">{lead.contact?.phone && <a className="text-brand-700 hover:underline" href={`tel:${lead.contact.phone.replace(/[^\d+]/g, "")}`}>{lead.contact.phone}</a>}</Field>
          </dl>
        </section>

        <section>
          <h3 className="text-base font-bold">Enquiry details</h3>
          <dl className="mt-3 grid grid-cols-2 gap-4 rounded-xl border border-gray-200 p-4 sm:grid-cols-3">
            <Field label="Source">{displayLabel(lead.source)}</Field>
            <Field label="Assigned to">{lead.owner?.name ?? "Unassigned"}</Field>
            <Field label="Follow-up">{lead.nextFollowUpDate && formatDate(lead.nextFollowUpDate)}</Field>
            <Field label="Received">{formatDate(lead.createdAt)}</Field>
            <Field label="Last updated">{formatDate(lead.updatedAt)}</Field>
            <Field label="Estimated value">{lead.estimatedValue !== null ? formatCurrency(lead.estimatedValue) : null}</Field>
          </dl>
        </section>

        <section>
          <h3 className="text-base font-bold">Message and notes</h3>
          <p className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-orange-50 px-4 py-3 text-sm leading-relaxed text-gray-800">
            {lead.notes?.trim() || "No message or notes recorded."}
          </p>
        </section>

        <section>
          <h3 className="text-base font-bold">Activity history</h3>
          {lead.activities.length ? (
            <ol className="mt-3 divide-y divide-gray-100 rounded-xl border border-gray-200 px-4">
              {lead.activities.map((activity) => (
                <li key={activity.id} className="flex items-start gap-3 py-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="whitespace-pre-wrap break-words text-sm text-gray-900">{activity.description}</p>
                    <p className="mt-1 text-xs text-gray-500">{activity.performedBy} · {formatDate(activity.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : <p className="mt-2 text-sm text-gray-500">No activity recorded for this enquiry.</p>}
        </section>
      </div>
    </dialog>
  );
}
