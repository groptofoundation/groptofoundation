"use client";

import { ContentText } from "@/components/WebsiteContent";
import { useState } from "react";
import PublicLayout from "@/components/PublicLayout";
import {
  Users,
  Award,
  Clock,
  MapPin,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function VolunteerPage() {
  const [formData, setFormData] = useState({
    opportunityId: "",
    applicantName: "",
    email: "",
    phone: "",
    skills: "",
    availability: "Weekends (4-6 hrs)",
    preferredLocation: "Delhi NCR",
    dateOfBirth: "",
    fatherName: "",
    residentialAddress: "",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/forms/volunteer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit application");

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
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-600">
              <ContentText field="volunteer.field-action-fellowship" fallback={"Field Action & Fellowship"} />
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 mt-2">
              <ContentText field="volunteer.be-the-change-on-the-ground" fallback={"Be the Change on the Ground"} />
            </h1>
            <p className="mt-3 text-base text-gray-600">
              <ContentText field="volunteer.join-thousands-of-dedicated-volunteers-across" fallback={"Join thousands of dedicated volunteers across India. Gain verified service hours, mentorship experience, and an official Gropto Foundation certificate."} />
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left: Why Volunteer & Open Roles */}
            <div className="lg:col-span-6 space-y-8">
              <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm space-y-5">
                <h3 className="text-xl font-extrabold text-gray-900">
                  <ContentText field="volunteer.why-volunteer-with-gropto" fallback={"Why Volunteer with Gropto?"} />
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-gray-900">
                        <ContentText field="volunteer.cryptographically-verified-certificates" fallback={"Cryptographically Verified Certificates"} />
                      </div>
                      <div className="text-xs text-gray-600 mt-0.5">
                        <ContentText field="volunteer.tamper-proof-digital-certificates-with-qr" fallback={"Tamper-proof digital certificates with QR validation and shareable links for LinkedIn."} />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-gray-900">
                        <ContentText field="volunteer.flexible-commitment-models" fallback={"Flexible Commitment Models"} />
                      </div>
                      <div className="text-xs text-gray-600 mt-0.5">
                        <ContentText field="volunteer.weekend-coaching-relief-distribution-drives-micro" fallback={"Weekend coaching, relief distribution drives, micro-volunteering or 3-month summer fellowships."} />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-gray-900">
                        <ContentText field="volunteer.grassroots-community-leadership" fallback={"Grassroots Community Leadership"} />
                      </div>
                      <div className="text-xs text-gray-600 mt-0.5">
                        <ContentText field="volunteer.work-side-by-side-with-experienced" fallback={"Work side-by-side with experienced social workers and make a quantifiable difference."} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sample Open Roles */}
              <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm space-y-4">
                <h3 className="text-lg font-bold text-gray-900">
                  <ContentText field="volunteer.featured-volunteer-roles" fallback={"Featured Volunteer Roles"} />
                </h3>
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-gray-900">
                        <ContentText field="volunteer.weekend-remedial-education-mentor" fallback={"Weekend Remedial Education Mentor"} />
                      </span>
                      <span className="text-[11px] font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full">
                        <ContentText field="volunteer.delhi-ncr" fallback={"Delhi NCR"} />
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      <ContentText field="volunteer.teach-primary-math-and-reading-to" fallback={"Teach primary math and reading to slum learners using smart tablet modules."} />
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-gray-900">
                        <ContentText field="volunteer.community-kitchen-logistics-lead" fallback={"Community Kitchen Logistics Lead"} />
                      </span>
                      <span className="text-[11px] font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full">
                        <ContentText field="volunteer.mumbai" fallback={"Mumbai"} />
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      <ContentText field="volunteer.supervise-hygienic-packing-and-distribution-of" fallback={"Supervise hygienic packing and distribution of hot meals for morning shifts."} />
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Application Form */}
            <div className="lg:col-span-6">
              <div className="bg-white rounded-3xl p-8 sm:p-10 border border-gray-200 shadow-xl shadow-brand-500/5">
                {submitted ? (
                  <div className="text-center py-10 space-y-4 animate-in zoom-in-95">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h2 className="text-2xl font-extrabold text-gray-900">
                      <ContentText field="volunteer.application-received" fallback={"Application Received!"} />
                    </h2>
                    <p className="text-sm text-gray-600 max-w-sm mx-auto">
                      <ContentText field="volunteer.thank-you-for-volunteering-with-gropto" fallback={"Thank you for volunteering with Gropto Foundation. Your application has been entered into our coordinator pipeline. We will review your profile and schedule a brief virtual orientation."} />
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({
                          opportunityId: "",
                          applicantName: "",
                          email: "",
                          phone: "",
                          skills: "",
                          availability: "Weekends (4-6 hrs)",
                          preferredLocation: "Delhi NCR",
                          dateOfBirth: "",
                          fatherName: "",
                          residentialAddress: "",
                          notes: "",
                        });
                      }}
                      className="mt-4 text-xs font-bold text-brand-600 hover:underline"
                    >
                      <ContentText field="volunteer.submit-another-application" fallback={"Submit another application →"} />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <h3 className="text-xl font-extrabold text-gray-900 mb-2">
                      <ContentText field="volunteer.volunteer-application-form" fallback={"Volunteer Application Form"} />
                    </h3>

                    {errorMsg && (
                      <div className="p-3.5 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                        {errorMsg}
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        <ContentText field="volunteer.full-name" fallback={"Full Name *"} />
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.applicantName}
                        onChange={(e) =>
                          setFormData({ ...formData, applicantName: e.target.value })
                        }
                        placeholder="Your full name"
                        className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          <ContentText field="volunteer.email-address" fallback={"Email Address *"} />
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) =>
                            setFormData({ ...formData, email: e.target.value })
                          }
                          placeholder="name@example.com"
                          className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          <ContentText field="volunteer.phone-number" fallback={"Phone Number *"} />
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

                    <fieldset className="space-y-4 rounded-xl border border-gray-200 p-4">
                      <legend className="px-2 text-sm font-bold text-gray-900">Certificate details</legend>
                      <p className="text-xs text-gray-600">These details are optional and only visible to authorised staff.</p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block text-xs font-bold text-gray-700">
                          Date of birth
                          <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })} className="mt-1 block w-full rounded-xl border-gray-300 px-3 py-2.5 text-sm" />
                        </label>
                        <label className="block text-xs font-bold text-gray-700">
                          Father's name
                          <input type="text" name="fatherName" maxLength={100} value={formData.fatherName} onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })} className="mt-1 block w-full rounded-xl border-gray-300 px-3 py-2.5 text-sm" />
                        </label>
                      </div>
                      <label className="block text-xs font-bold text-gray-700">
                        Residential address
                        <textarea name="residentialAddress" autoComplete="street-address" maxLength={300} rows={2} value={formData.residentialAddress} onChange={(e) => setFormData({ ...formData, residentialAddress: e.target.value })} className="mt-1 block w-full rounded-xl border-gray-300 px-3 py-2.5 text-sm" />
                      </label>
                    </fieldset>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          <ContentText field="volunteer.preferred-city-location" fallback={"Preferred City Location"} />
                        </label>
                        <select
                          value={formData.preferredLocation}
                          onChange={(e) =>
                            setFormData({ ...formData, preferredLocation: e.target.value })
                          }
                          className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                        >
                          <option value="Delhi NCR"><ContentText field="volunteer.delhi-ncr-2" fallback={"Delhi NCR"} /></option>
                          <option value="Mumbai"><ContentText field="volunteer.mumbai-2" fallback={"Mumbai"} /></option>
                          <option value="Bengaluru"><ContentText field="volunteer.bengaluru" fallback={"Bengaluru"} /></option>
                          <option value="Lucknow"><ContentText field="volunteer.lucknow" fallback={"Lucknow"} /></option>
                          <option value="Jaipur"><ContentText field="volunteer.jaipur" fallback={"Jaipur"} /></option>
                          <option value="Remote / Virtual"><ContentText field="volunteer.remote-virtual" fallback={"Remote / Virtual"} /></option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          <ContentText field="volunteer.weekly-availability" fallback={"Weekly Availability"} />
                        </label>
                        <select
                          value={formData.availability}
                          onChange={(e) =>
                            setFormData({ ...formData, availability: e.target.value })
                          }
                          className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                        >
                          <option value="Weekends (4-6 hrs)"><ContentText field="volunteer.weekends-4-6-hrs" fallback={"Weekends (4-6 hrs)"} /></option>
                          <option value="Weekdays (Evenings)"><ContentText field="volunteer.weekdays-evenings" fallback={"Weekdays (Evenings)"} /></option>
                          <option value="Full-time Internship"><ContentText field="volunteer.full-time-fellowship-internship" fallback={"Full-time Fellowship/Internship"} /></option>
                          <option value="Flexible On-Call"><ContentText field="volunteer.flexible-emergency-on-call" fallback={"Flexible / Emergency On-Call"} /></option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        <ContentText field="volunteer.skills-background" fallback={"Skills & Background"} />
                      </label>
                      <input
                        type="text"
                        value={formData.skills}
                        onChange={(e) =>
                          setFormData({ ...formData, skills: e.target.value })
                        }
                        placeholder="e.g. Teaching Math, Photography, Nursing, Social Media, Logistics"
                        className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        <ContentText field="volunteer.brief-statement-of-purpose-notes" fallback={"Brief Statement of Purpose / Notes"} />
                      </label>
                      <textarea
                        rows={3}
                        value={formData.notes}
                        onChange={(e) =>
                          setFormData({ ...formData, notes: e.target.value })
                        }
                        placeholder="Tell us what drives you to join Gropto Foundation..."
                        className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                      ></textarea>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold text-sm py-3.5 rounded-xl shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
                      >
                        {loading ? "Submitting Application..." : "Submit Volunteer Application"}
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

