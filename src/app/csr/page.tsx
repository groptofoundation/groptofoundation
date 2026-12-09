"use client";

import { ContentText } from "@/components/WebsiteContent";
import { useState } from "react";
import PublicLayout from "@/components/PublicLayout";
import {
  Building2,
  ShieldCheck,
  FileCheck2,
  BarChart3,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export default function CsrPage() {
  const [formData, setFormData] = useState({
    orgName: "",
    contactPerson: "",
    designation: "",
    email: "",
    phone: "",
    sector: "Information Technology",
    interestArea: "Child Nutrition & Food Security",
    budgetBand: "5-25 Lakhs",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/forms/partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit enquiry");

      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="bg-gray-50/70 min-h-screen py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-600">
              <ContentText field="csr.institutional-impact" fallback={"Institutional Impact"} />
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 mt-2">
              <ContentText field="csr.corporate-social-responsibility-csr" fallback={"Corporate Social Responsibility (CSR)"} />
            </h1>
            <p className="mt-3 text-base text-gray-600">
              <ContentText field="csr.align-your-company-s-esg-goals" fallback={"Align your company's ESG goals with verifiable grassroots implementation. We provide structured project planning, real-time milestone reporting, and auditable evidence."} />
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left: CSR Capability Pillars */}
            <div className="lg:col-span-6 space-y-6">
              <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm space-y-6">
                <h3 className="text-xl font-extrabold text-gray-900">
                  <ContentText field="csr.our-csr-partnership-framework" fallback={"Our CSR Partnership Framework"} />
                </h3>

                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                      <FileCheck2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-gray-900">
                        <ContentText field="csr.rigorous-baseline-milestone-audits" fallback={"Rigorous Baseline & Milestone Audits"} />
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        <ContentText field="csr.every-project-begins-with-on-ground" fallback={"Every project begins with on-ground surveys and tracks quarterly KPI deliverables with timestamped proof."} />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <BarChart3 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-gray-900">
                        <ContentText field="csr.dedicated-institutional-dashboard" fallback={"Dedicated Institutional Dashboard"} />
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        <ContentText field="csr.corporate-partners-receive-quarterly-progress-decks" fallback={"Corporate partners receive quarterly progress decks, fund utilization statements, and direct beneficiary case studies."} />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-gray-900">
                        <ContentText field="csr.statutory-due-diligence-ready" fallback={"Statutory Due Diligence Ready"} />
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        <ContentText field="csr.full-compliance-with-schedule-vii-of" fallback={"Full compliance with Schedule VII of the Companies Act, 2013 and robust financial audit trails."} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Partnership Focus Sectors */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 text-white shadow-xl space-y-4">
                <div className="text-xs uppercase font-bold tracking-wider text-brand-400">
                  <ContentText field="csr.csr-mandate-verticals" fallback={"CSR Mandate Verticals"} />
                </div>
                <h4 className="text-xl font-bold">
                  <ContentText field="csr.co-create-bespoke-programmes-across" fallback={"Co-Create Bespoke Programmes Across:"} />
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs text-slate-300 font-medium pt-2">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-400"></div>
                    <span><ContentText field="csr.child-malnutrition-alleviation" fallback={"Child Malnutrition Alleviation"} /></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-400"></div>
                    <span><ContentText field="csr.digital-smart-classrooms" fallback={"Digital Smart Classrooms"} /></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-400"></div>
                    <span><ContentText field="csr.mobile-preventive-clinics" fallback={"Mobile Preventive Clinics"} /></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-400"></div>
                    <span><ContentText field="csr.women-skill-livelihood-hubs" fallback={"Women Skill & Livelihood Hubs"} /></span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: CSR Enquiry Form */}
            <div className="lg:col-span-6">
              <div className="bg-white rounded-3xl p-8 sm:p-10 border border-gray-200 shadow-xl shadow-brand-500/5">
                {submitted ? (
                  <div className="text-center py-12 space-y-4 animate-in zoom-in-95">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h2 className="text-2xl font-extrabold text-gray-900">
                      <ContentText field="csr.enquiry-successfully-lodged" fallback={"Enquiry Successfully Lodged"} />
                    </h2>
                    <p className="text-sm text-gray-600 max-w-sm mx-auto">
                      <ContentText field="csr.thank-you-for-your-interest-in" fallback={"Thank you for your interest in partnering with Gropto Foundation. Our Head of CSR & Institutional Partnerships will connect within 24 hours with project concept notes."} />
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-4 text-xs font-bold text-brand-600 hover:underline"
                    >
                      <ContentText field="csr.submit-another-query" fallback={"Submit another query →"} />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <h3 className="text-xl font-extrabold text-gray-900 mb-2">
                      <ContentText field="csr.corporate-enquiry-form" fallback={"Corporate Enquiry Form"} />
                    </h3>

                    {errorMsg && (
                      <div className="p-3.5 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                        {errorMsg}
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        <ContentText field="csr.company-foundation-legal-name" fallback={"Company / Foundation Legal Name *"} />
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.orgName}
                        onChange={(e) =>
                          setFormData({ ...formData, orgName: e.target.value })
                        }
                        placeholder="e.g. Acme Technologies India Pvt Ltd"
                        className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          <ContentText field="csr.contact-person" fallback={"Contact Person *"} />
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.contactPerson}
                          onChange={(e) =>
                            setFormData({ ...formData, contactPerson: e.target.value })
                          }
                          placeholder="Name of CSR Lead"
                          className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          <ContentText field="csr.designation" fallback={"Designation"} />
                        </label>
                        <input
                          type="text"
                          value={formData.designation}
                          onChange={(e) =>
                            setFormData({ ...formData, designation: e.target.value })
                          }
                          placeholder="e.g. Head of CSR / ESG Director"
                          className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          <ContentText field="csr.official-email" fallback={"Official Email *"} />
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) =>
                            setFormData({ ...formData, email: e.target.value })
                          }
                          placeholder="name@company.com"
                          className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          <ContentText field="csr.direct-phone" fallback={"Direct Phone *"} />
                        </label>
                        <input
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) =>
                            setFormData({ ...formData, phone: e.target.value })
                          }
                          placeholder="+91 98765 43210"
                          className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          <ContentText field="csr.interest-area" fallback={"Interest Area"} />
                        </label>
                        <select
                          value={formData.interestArea}
                          onChange={(e) =>
                            setFormData({ ...formData, interestArea: e.target.value })
                          }
                          className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                        >
                          <option value="Child Nutrition & Food Security"><ContentText field="csr.child-nutrition" fallback={"Child Nutrition"} /></option>
                          <option value="Smart Digital Classrooms"><ContentText field="csr.smart-classrooms" fallback={"Smart Classrooms"} /></option>
                          <option value="Mobile Healthcare Vans"><ContentText field="csr.mobile-healthcare" fallback={"Mobile Healthcare"} /></option>
                          <option value="Women Skill Centers"><ContentText field="csr.women-empowerment" fallback={"Women Empowerment"} /></option>
                          <option value="Disaster Relief Preparedness"><ContentText field="csr.emergency-relief" fallback={"Emergency Relief"} /></option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          <ContentText field="csr.indicative-csr-budget" fallback={"Indicative CSR Budget"} />
                        </label>
                        <select
                          value={formData.budgetBand}
                          onChange={(e) =>
                            setFormData({ ...formData, budgetBand: e.target.value })
                          }
                          className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                        >
                          <option value="< 5 Lakhs"><ContentText field="csr.5-lakhs" fallback={"< ₹5 Lakhs"} /></option>
                          <option value="5-25 Lakhs"><ContentText field="csr.5-lakhs-25-lakhs" fallback={"₹5 Lakhs – ₹25 Lakhs"} /></option>
                          <option value="25 Lakhs - 1 Cr"><ContentText field="csr.25-lakhs-1-crore" fallback={"₹25 Lakhs – ₹1 Crore"} /></option>
                          <option value="> 1 Cr"><ContentText field="csr.1-crore" fallback={"> ₹1 Crore"} /></option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        <ContentText field="csr.project-scope-requirements" fallback={"Project Scope / Requirements"} />
                      </label>
                      <textarea
                        rows={3}
                        value={formData.message}
                        onChange={(e) =>
                          setFormData({ ...formData, message: e.target.value })
                        }
                        placeholder="Tell us about your target geography or specific CSR mandate..."
                        className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                      ></textarea>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold text-sm py-3.5 rounded-xl shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
                      >
                        {loading ? "Submitting..." : "Submit CSR Partnership Enquiry"}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

