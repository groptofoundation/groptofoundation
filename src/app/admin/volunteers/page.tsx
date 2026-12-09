"use client";

import { useState, useEffect } from "react";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import CertificatePaper from "@/components/CertificatePaper";
import EditVolunteerCertificateDetails from "./EditVolunteerCertificateDetails";
import {
  UserCheck,
  Award,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  X,
} from "lucide-react";

export default function AdminVolunteersPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Certificate Modal State
  const [showCertModal, setShowCertModal] = useState(false);
  const [signatory, setSignatory] = useState("Gropto Foundation");
  const [issuing, setIssuing] = useState(false);
  const [reviewing, setReviewing] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState("");
  const [issueError, setIssueError] = useState("");
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [editingDetails, setEditingDetails] = useState<React.ComponentProps<typeof EditVolunteerCertificateDetails>["volunteer"] | null>(null);
  const [certForm, setCertForm] = useState({
    recipientName: "",
    roleTitle: "",
    programmeName: "",
    hoursServed: "36",
  });

  const loadApps = () => {
    setLoading(true);
    fetch("/api/admin/volunteers")
      .then((res) => res.json())
      .then((data) => {
        if (data.applications) setApplications(data.applications);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadApps();
    fetch("/api/auth/me").then((response) => response.ok ? response.json() : null).then((data) => {
      if (data?.user) setSignatory(`${data.user.name} (${data.user.roleLabel})`);
    }).catch(() => {});
  }, []);

  const handleUpdateStage = async (applicationId: string, stage: string) => {
    setReviewing(applicationId);
    setReviewError("");
    try {
      const res = await fetch("/api/admin/volunteers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId, stage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update application.");
      setApplications((previous) => previous.map((app) => app.id === applicationId ? { ...app, stage: data.application.stage } : app));
    } catch (error) {
      setReviewError(error instanceof Error ? error.message : "Could not update application.");
    } finally {
      setReviewing(null);
    }
  };

  const handleOpenCertModal = (app: any) => {
    setIssueError("");
    setSelectedApp(app);
    setCertForm({
      recipientName: app.applicantName,
      roleTitle: app.opportunity?.title || "Community Field Volunteer",
      programmeName: "Mission Poshan & Shiksha Setu",
      hoursServed: app.hoursServed > 0 ? String(app.hoursServed) : "48",
    });
    setShowCertModal(true);
  };

  const handleIssueCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIssuing(true);
    setIssueError("");
    try {
      const res = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: selectedApp?.id,
          ...certForm,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not issue the certificate.");
      setShowCertModal(false);
      loadApps();
    } catch (error) {
      setIssueError(error instanceof Error ? error.message : "Could not issue the certificate.");
    } finally {
      setIssuing(false);
    }
  };

  return (
    <div className="min-h-full flex flex-col bg-white text-gray-900">
      {/* Header - Sticky */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 px-6 sm:px-10 pt-6 pb-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-w-7xl mx-auto w-full">
          <div>
            <div className="text-xs uppercase font-extrabold tracking-wider text-[#EB5425]">
              Talent & Community Action
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-0.5">
              Volunteer & Intern Applications
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Application screening pipeline • Verified service hours • Certificate credentialing
            </p>
          </div>
        </div>
      </header>

      {/* Scrollable Page Content */}
      <div className="flex-1 px-6 sm:px-10 py-6 max-w-7xl w-full mx-auto space-y-6">

      {/* Applications Table */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-700">
            <thead className="text-[11px] uppercase tracking-wider text-gray-500 bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="py-3 px-5">Applicant</th>
                <th className="py-3 px-5">Location & Skills</th>
                <th className="py-3 px-5">Availability</th>
                <th className="py-3 px-5">Stage</th>
                <th className="py-3 px-5">Hours</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400">
                    Loading applications...
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400">
                    No volunteer applications found.
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id} className="hover:bg-orange-50/20">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-gray-900">{app.applicantName}</div>
                      <div className="text-[10px] text-gray-400">{app.email}</div>
                      <div className="text-[10px] text-gray-400">{app.phone}</div>
                    </td>

                    <td className="py-3.5 px-5">
                      <div className="text-gray-800 font-semibold flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#EB5425]" />
                        <span>{app.preferredLocation}</span>
                      </div>
                      <div className="text-[11px] text-gray-500 truncate max-w-xs">
                        {app.skills}
                      </div>
                    </td>

                    <td className="py-3.5 px-5 text-gray-600">
                      {app.availability}
                    </td>

                    <td className="py-3.5 px-5">
                      <select
                        aria-label={`Application stage for ${app.applicantName}`}
                        disabled={reviewing !== null}
                        value={app.stage}
                        onChange={(e) => handleUpdateStage(app.id, e.target.value)}
                        className="bg-gray-50 border border-gray-200 text-[11px] font-bold text-gray-800 rounded-lg px-2 py-1"
                      >
                        <option value="NEW">NEW</option>
                        <option value="SCREENING">SCREENING</option>
                        <option value="SHORTLISTED">SHORTLISTED</option>
                        <option value="APPROVED">APPROVED</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>
                      <div className="mt-2 flex gap-2">
                        <button type="button" disabled={reviewing !== null || app.stage === "APPROVED"} onClick={() => handleUpdateStage(app.id, "APPROVED")} className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800 disabled:opacity-50">Approve</button>
                        <button type="button" disabled={reviewing !== null || app.stage === "REJECTED"} onClick={() => handleUpdateStage(app.id, "REJECTED")} className="rounded-md bg-red-50 px-2 py-1 text-xs font-semibold text-red-800 disabled:opacity-50">Reject</button>
                      </div>
                    </td>

                    <td className="py-3.5 px-5 font-bold text-gray-900">
                      {app.hoursServed} hrs
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      {app.certificate ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-mono text-[10px] font-bold border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          <Link href={`/verify/${encodeURIComponent(app.certificate.token)}`} className="hover:underline">{app.certificate.token}</Link>
                          {app.certificate.status === "ISSUED" && <Link href={`/verify/${encodeURIComponent(app.certificate.token)}/print?details=staff`} className="ml-1 hover:underline">Staff PDF</Link>}
                        </span>
                      ) : app.stage === "APPROVED" ? (
                        <button
                          onClick={() => handleOpenCertModal(app)}
                          className="inline-flex items-center gap-1 bg-[#EB5425] hover:bg-[#d44317] text-white font-bold text-[11px] px-3 py-1.5 rounded-lg shadow-sm transition-all"
                        >
                          <Award className="w-3 h-3" />
                          <span>Issue Certificate</span>
                        </button>
                      ) : <span className="text-xs text-gray-500">Approval required</span>}
                      <button type="button" onClick={() => setEditingDetails(app)} className="mt-2 block text-xs font-semibold text-brand-700 hover:underline sm:ml-auto">Edit certificate details</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {reviewError && <p role="alert" className="px-6 pb-4 text-sm font-semibold text-red-700">{reviewError}</p>}

      {editingDetails && (
        <EditVolunteerCertificateDetails
          volunteer={editingDetails}
          onClose={() => setEditingDetails(null)}
          onSaved={() => { setEditingDetails(null); loadApps(); }}
        />
      )}

      {/* Certificate Issuance Modal */}
      {showCertModal && selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-8 space-y-4 border border-gray-200 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-extrabold text-lg text-gray-900">
                Issue Certificate
              </h3>
              <button
                onClick={() => setShowCertModal(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-500">
              Review the certificate before issuing. The verification QR and certificate ID are assigned on issue.
            </p>

            <div className="grid items-start gap-6 lg:grid-cols-[2fr_3fr]">
            <form onSubmit={handleIssueCertificate} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  Recipient Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={certForm.recipientName}
                  onChange={(e) =>
                    setCertForm({ ...certForm, recipientName: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  Volunteer Role Title *
                </label>
                <input
                  type="text"
                  required
                  value={certForm.roleTitle}
                  onChange={(e) =>
                    setCertForm({ ...certForm, roleTitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">
                    Programme Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={certForm.programmeName}
                    onChange={(e) =>
                      setCertForm({ ...certForm, programmeName: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-bold mb-1">
                    Verified Hours Served *
                  </label>
                  <input
                    type="number"
                    required
                    value={certForm.hoursServed}
                    onChange={(e) =>
                      setCertForm({ ...certForm, hoursServed: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-gray-900 font-bold"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={issuing}
                  className="w-full disabled:opacity-60 bg-[#EB5425] hover:bg-[#d44317] text-white font-bold text-xs py-3 rounded-xl transition-all shadow-sm"
                >
                  {issuing ? "Issuing?" : "Issue Certificate"}
                </button>
              </div>
              {issueError && <p role="alert" className="text-sm text-red-700">{issueError}</p>}
            </form>
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-600">Certificate preview</p>
                <CertificatePaper {...certForm} personalDetails={selectedApp} issueDate={formatDate(new Date())} issuedByName={signatory} />
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
