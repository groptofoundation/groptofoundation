"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import {
  Award,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  ExternalLink,
  Search,
  CheckCircle2,
  X,
} from "lucide-react";

export default function AdminCertificatesPage() {
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Revocation modal
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [selectedCert, setSelectedCert] = useState<any>(null);
  const [revokeReason, setRevokeReason] = useState("");

  const loadCerts = () => {
    setLoading(true);
    fetch("/api/admin/certificates")
      .then((res) => res.json())
      .then((data) => {
        if (data.certificates) setCertificates(data.certificates);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCerts();
  }, []);

  const handleRevoke = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCert) return;

    try {
      const res = await fetch("/api/admin/certificates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificateId: selectedCert.id,
          reason: revokeReason,
        }),
      });

      if (res.ok) {
        setShowRevokeModal(false);
        setSelectedCert(null);
        setRevokeReason("");
        loadCerts();
      }
    } catch {
      alert("Failed to revoke certificate");
    }
  };

  return (
    <div className="min-h-full flex flex-col bg-white text-gray-900">
      {/* Header - Sticky */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 px-6 sm:px-10 pt-6 pb-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-w-7xl mx-auto w-full">
          <div>
            <div className="text-xs uppercase font-extrabold tracking-wider text-[#EB5425]">
              Credential Registry (PRD Section 10)
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-0.5">
              Tamper-Proof Certificates
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Cryptographic non-guessable tokens • Public verification endpoints • Revocation audit trail
            </p>
          </div>

          <Link
            href="/verify"
            target="_blank"
            className="inline-flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs px-4 py-2.5 rounded-xl border border-gray-200 transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#EB5425]" />
            <span>Test Public Verification Portal</span>
          </Link>
        </div>
      </header>

      {/* Scrollable Page Content */}
      <div className="flex-1 px-6 sm:px-10 py-6 max-w-7xl w-full mx-auto space-y-6">

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-700">
            <thead className="text-[11px] uppercase tracking-wider text-gray-500 bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="py-3 px-5">Verification Token</th>
                <th className="py-3 px-5">Recipient</th>
                <th className="py-3 px-5">Role & Programme</th>
                <th className="py-3 px-5">Hours</th>
                <th className="py-3 px-5">Issued Date</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400">
                    Loading credential registry...
                  </td>
                </tr>
              ) : certificates.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400">
                    No certificates issued yet.
                  </td>
                </tr>
              ) : (
                certificates.map((c) => (
                  <tr key={c.id} className="hover:bg-orange-50/20">
                    <td className="py-3.5 px-5 font-mono text-[#EB5425] font-bold">
                      <Link
                        href={`/verify/${encodeURIComponent(c.token)}${c.status === "ISSUED" ? "/print?details=staff" : ""}`}
                        target="_blank"
                        className="hover:underline flex items-center gap-1"
                      >
                        <span>{c.token}</span>
                        <ExternalLink className="w-3 h-3 text-gray-400" />
                      </Link>
                    </td>

                    <td className="py-3.5 px-5 font-bold text-gray-900">
                      {c.recipientName}
                    </td>

                    <td className="py-3.5 px-5">
                      <div className="text-gray-800">{c.roleTitle}</div>
                      <div className="text-[10px] text-gray-400">{c.programmeName}</div>
                    </td>

                    <td className="py-3.5 px-5 font-bold text-gray-900">
                      {c.hoursServed} hrs
                    </td>

                    <td className="py-3.5 px-5 text-gray-500">
                      {formatDate(c.issueDate)}
                    </td>

                    <td className="py-3.5 px-5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${c.status === "ISSUED"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                          }`}
                      >
                        {c.status === "ISSUED" ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" />
                            <span>ISSUED</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="w-3 h-3" />
                            <span>REVOKED</span>
                          </>
                        )}
                      </span>
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      {c.status === "ISSUED" ? (
                        <button
                          onClick={() => {
                            setSelectedCert(c);
                            setShowRevokeModal(true);
                          }}
                          className="text-[11px] font-bold text-red-600 hover:text-red-700 hover:underline"
                        >
                          Revoke
                        </button>
                      ) : (
                        <span className="text-[10px] text-gray-400 italic">
                          Revoked: {c.revokeReason}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Revocation Modal */}
      {showRevokeModal && selectedCert && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-4 border border-gray-200 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-extrabold text-lg text-gray-900">
              Revoke Certificate Credential
            </h3>
            <p className="text-xs text-gray-500">
              Token: <span className="font-mono text-gray-900 font-bold">{selectedCert.token}</span> •
              Recipient: <span className="font-bold text-gray-900">{selectedCert.recipientName}</span>
            </p>

            <form onSubmit={handleRevoke} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  Reason for Revocation (Mandatory audit log) *
                </label>
                <textarea
                  required
                  rows={3}
                  value={revokeReason}
                  onChange={(e) => setRevokeReason(e.target.value)}
                  placeholder="e.g. Failure to complete minimum required volunteer hours."
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-gray-900"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRevokeModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-500 hover:text-gray-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2 rounded-xl"
                >
                  Confirm Revocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
