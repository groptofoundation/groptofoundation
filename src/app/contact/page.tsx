"use client";

import { ContentText } from "@/components/WebsiteContent";
import { useState, useEffect } from "react";
import PublicLayout from "@/components/PublicLayout";
import DonationInfoCard from "@/components/DonationInfoCard";
import {
  DEFAULT_CONTACT_INFO,
  DEFAULT_DONATION_INFO,
  DEFAULT_SOCIAL_LINKS,
  type ContactInfoConfig,
  type DonationInfoConfig,
  type SocialLinkItem,
} from "@/lib/site-config";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Clock,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Instagram,
  Facebook,
  Linkedin,
  Youtube,
  Globe,
} from "lucide-react";

export default function ContactPage() {
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>(DEFAULT_SOCIAL_LINKS);
  const [contactInfo, setContactInfo] = useState<ContactInfoConfig>(DEFAULT_CONTACT_INFO);
  const [donationInfo, setDonationInfo] = useState<DonationInfoConfig>(DEFAULT_DONATION_INFO);

  useEffect(() => {
    fetch("/api/site-config", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.socialLinks)) setSocialLinks(data.socialLinks);
        if (data.contactInfo) setContactInfo(data.contactInfo);
        if (data.donationInfo) setDonationInfo(data.donationInfo);
      })
      .catch(() => {});
  }, []);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "General Inquiry",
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
      const res = await fetch("/api/forms/contact", {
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
      <div className="bg-gray-50/70 min-h-screen py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-600">
              <ContentText field="contact.direct-communication" fallback={"Direct Communication"} />
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 mt-2">
              <ContentText field="contact.get-in-touch-with-gropto" fallback={"Get in Touch with Gropto"} />
            </h1>
            <p className="mt-3 text-base text-gray-600">
              <ContentText field="contact.have-questions-regarding-our-programmes-donation" fallback={"Have questions regarding our programmes, donation reconciliation, or CSR audits? Our operations and administrative desks are here to assist."} />
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left: Contact Info & Address */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm space-y-6">
                <h3 className="text-xl font-extrabold text-gray-900">
                  <ContentText field="contact.registered-headquarters" fallback={"Registered Headquarters"} />
                </h3>

                <div className="space-y-4 text-sm text-gray-600">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="w-5 h-5 text-brand-500 mt-0.5 shrink-0" />
                    <div>
                      <div className="font-bold text-gray-900"><ContentText field="contact.registered-office" fallback={"Registered Office:"} /></div>
                      <div className="mt-0.5 leading-relaxed">
                        {contactInfo.officeAddress}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Phone className="w-5 h-5 text-brand-500 mt-0.5 shrink-0" />
                    <div>
                      <div className="font-bold text-gray-900"><ContentText field="contact.official-helpline" fallback={"Official Helpline:"} /></div>
                      <a href={`tel:${contactInfo.phone.replace(/\s+/g, "")}`} className="text-brand-600 hover:underline">
                        {contactInfo.phone}
                      </a>
                      <div className="text-xs text-gray-400 mt-0.5"><ContentText field="contact.mon-sat-9-30-am-to" fallback={"Mon – Sat, 9:30 AM to 6:30 PM"} /></div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Mail className="w-5 h-5 text-brand-500 mt-0.5 shrink-0" />
                    <div>
                      <div className="font-bold text-gray-900"><ContentText field="contact.general-enquiries" fallback={"General Enquiries:"} /></div>
                      <a href={`mailto:${contactInfo.email}`} className="text-brand-600 hover:underline">
                        {contactInfo.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <MessageCircle className="w-5 h-5 text-[#25D366] mt-0.5 shrink-0" />
                    <div>
                      <div className="font-bold text-gray-900"><ContentText field="contact.whatsapp-desk" fallback={"WhatsApp Desk:"} /></div>
                      <a
                        href={contactInfo.whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#25D366] hover:underline font-semibold"
                      >
                        {contactInfo.phone}<ContentText field="contact.click-to-chat" fallback={" (Click to chat)"} />
                      </a>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {socialLinks
                      .filter((s) => s.isActive && s.showInContact)
                      .map((item) => (
                        <a
                          key={item.id}
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold text-gray-700 hover:text-brand-600 bg-gray-50 hover:bg-orange-50 px-3 py-2.5 rounded-xl border border-gray-200 transition-colors min-w-0"
                        >
                          {item.platform === "instagram" ? (
                            <Instagram className="w-4 h-4 text-[#EB5425] shrink-0" />
                          ) : item.platform === "facebook" ? (
                            <Facebook className="w-4 h-4 text-[#1877F2] shrink-0" />
                          ) : item.platform === "whatsapp" ? (
                            <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                          ) : item.platform === "linkedin" ? (
                            <Linkedin className="w-4 h-4 text-[#0A66C2] shrink-0" />
                          ) : item.platform === "youtube" ? (
                            <Youtube className="w-4 h-4 text-red-600 shrink-0" />
                          ) : (
                            <Globe className="w-4 h-4 text-[#EB5425] shrink-0" />
                          )}
                          <span className="truncate">{item.label}</span>
                        </a>
                      ))}
                  </div>
                </div>
              </div>

              {donationInfo.placements.showOnContactPage && (
                <DonationInfoCard info={donationInfo} />
              )}

              {/* Grievance Note */}
              <div className="p-6 rounded-3xl bg-slate-900 text-white shadow-xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span><ContentText field="contact.grievance-redressal" fallback={"Grievance Redressal"} /></span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  <ContentText field="contact.for-donor-receipt-inquiries-or-data" fallback={"For donor receipt inquiries or data requests, write directly to"} />{" "}
                  <code className="text-brand-300 font-mono"><ContentText field="contact.grievance-groptofoundation-org" fallback={"grievance@groptofoundation.org"} /></code>
                  <ContentText field="contact.every-query-is-formally-tracked-and" fallback={". Every query is formally tracked and resolved within 48 business hours."} />
                </p>
              </div>
            </div>

            {/* Right: Interactive Message Form */}
            <div className="lg:col-span-7">
              <div className="bg-white rounded-3xl p-8 sm:p-10 border border-gray-200 shadow-xl shadow-brand-500/5">
                {submitted ? (
                  <div className="text-center py-12 space-y-4 animate-in zoom-in-95">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h2 className="text-2xl font-extrabold text-gray-900">
                      <ContentText field="contact.message-dispatched" fallback={"Message Dispatched!"} />
                    </h2>
                    <p className="text-sm text-gray-600 max-w-sm mx-auto">
                      <ContentText field="contact.thank-you-for-contacting-gropto-foundation" fallback={"Thank you for contacting Gropto Foundation. Your enquiry has been routed to our secretariat. A representative will contact you shortly."} />
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-4 text-xs font-bold text-brand-600 hover:underline"
                    >
                      <ContentText field="contact.send-another-message" fallback={"Send another message →"} />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <h3 className="text-xl font-extrabold text-gray-900 mb-2">
                      <ContentText field="contact.send-us-a-direct-message" fallback={"Send Us a Direct Message"} />
                    </h3>

                    {errorMsg && (
                      <div className="p-3.5 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                        {errorMsg}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          <ContentText field="contact.full-name" fallback={"Full Name *"} />
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Your Name"
                          className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          <ContentText field="contact.email-address" fallback={"Email Address *"} />
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="name@example.com"
                          className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          <ContentText field="contact.phone-number-optional" fallback={"Phone Number (Optional)"} />
                        </label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="+91 98765 43210"
                          className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          <ContentText field="contact.subject-topic" fallback={"Subject / Topic"} />
                        </label>
                        <select
                          value={formData.subject}
                          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                          className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                        >
                          <option value="General Inquiry"><ContentText field="contact.general-inquiry" fallback={"General Inquiry"} /></option>
                          <option value="Donation Receipt Assistance"><ContentText field="contact.donation-receipt-query" fallback={"Donation & Receipt Query"} /></option>
                          <option value="Volunteer Programs"><ContentText field="contact.volunteer-opportunities" fallback={"Volunteer Opportunities"} /></option>
                          <option value="Corporate CSR"><ContentText field="contact.csr-collaboration" fallback={"CSR Collaboration"} /></option>
                          <option value="Media & Press"><ContentText field="contact.media-press" fallback={"Media & Press"} /></option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        <ContentText field="contact.message" fallback={"Message *"} />
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Write your message here..."
                        className="w-full rounded-xl border-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-500 focus:ring-brand-500 bg-gray-50/50"
                      ></textarea>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold text-sm py-3.5 rounded-xl shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
                      >
                        {loading ? "Sending..." : "Send Message"}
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

