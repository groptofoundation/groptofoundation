"use client";

export default function PrintCertificateButton() {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700">
      Print / Save as PDF
    </button>
  );
}
