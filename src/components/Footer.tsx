"use client";

import { ContentImage, ContentText } from "@/components/WebsiteContent";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  Mail,
  Phone,
  MapPin,
  ArrowUp,
  ShieldCheck,
  Instagram,
  Facebook,
  Linkedin,
  Youtube,
  Globe,
  MessageCircle,
} from "lucide-react";
import {
  DEFAULT_CONTACT_INFO,
  DEFAULT_DONATION_INFO,
  DEFAULT_SOCIAL_LINKS,
  type ContactInfoConfig,
  type DonationInfoConfig,
  type SocialLinkItem,
} from "@/lib/site-config";

function renderSocialIcon(platform: string) {
  switch (platform) {
    case "instagram":
      return <Instagram className="w-4 h-4" />;
    case "facebook":
      return <Facebook className="w-4 h-4" />;
    case "whatsapp":
      return <MessageCircle className="w-4 h-4" />;
    case "linkedin":
      return <Linkedin className="w-4 h-4" />;
    case "youtube":
      return <Youtube className="w-4 h-4" />;
    default:
      return <Globe className="w-4 h-4" />;
  }
}

export default function Footer() {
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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const footerSocials = socialLinks.filter((s) => s.isActive && s.showInFooter);

  return (
    <footer className="bg-[#0D1B2A] text-slate-300 pt-16 pb-12 border-t border-[#0D1B2A]/40 lg:pb-4">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 border-b border-slate-800/80 pb-12 md:gap-x-10 lg:grid-cols-5 lg:pb-4">
          {/* Brand Column */}
          <div className="col-span-2 space-y-4 md:col-span-1 lg:col-span-2">
            <Link href="/" className="flex items-center group">
              <ContentImage
                field="footer.logo"
                src="/logo.png"
                alt="Gropto Foundation"
                className="h-11 sm:h-12 w-auto object-contain transition-transform group-hover:scale-[1.02]"
              />
            </Link>

            <p className="text-xs sm:text-sm text-slate-400 max-w-sm leading-relaxed">
              <ContentText field="footer.headquartered-in-agra-and-serving-communities" fallback={"Headquartered in Agra and serving communities across India as an irrevocable public educational, cultural, and charitable trust."} />
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              {footerSocials.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-[#EB5425] hover:text-white flex items-center justify-center text-slate-400 transition-all border border-slate-800"
                  aria-label={item.label}
                  title={item.label}
                >
                  {renderSocialIcon(item.platform)}
                </a>
              ))}
            </div>

            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-[11px] font-mono text-emerald-400 border border-slate-800 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <ContentText field="footer.registered-public-charitable-trust" fallback={"Registered Public Charitable Trust"} />
              </span>
            </div>
          </div>

          {/* Explore Links */}
          <div className="space-y-3">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
              <ContentText field="footer.explore" fallback={"Explore"} />
            </h4>
            <ul className="space-y-2 text-xs font-medium text-slate-400">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  <ContentText field="footer.about-our-vision" fallback={"About Our Vision"} />
                </Link>
              </li>
              <li>
                <Link href="/programmes" className="hover:text-white transition-colors">
                  <ContentText field="footer.our-focus-programmes" fallback={"Our Focus Programmes"} />
                </Link>
              </li>
              <li>
                <Link href="/campaigns" className="hover:text-white transition-colors">
                  <ContentText field="footer.live-campaigns" fallback={"Live Campaigns"} />
                </Link>
              </li>
              <li>
                <Link href="/impact" className="hover:text-white transition-colors">
                  <ContentText field="footer.audited-impact" fallback={"Audited Impact"} />
                </Link>
              </li>
              <li>
                <Link href="/team" className="hover:text-white transition-colors">
                  <ContentText field="footer.changemakers-team" fallback={"Changemakers Team"} />
                </Link>
              </li>
              <li>
                <Link href="/verify" className="text-[#EB5425] hover:text-[#ff7a1a] transition-colors font-bold">
                  <ContentText field="footer.verify-certificate" fallback={"Verify Certificate"} />
                </Link>
              </li>
            </ul>
          </div>

          {/* Get Involved */}
          <div className="space-y-3">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
              <ContentText field="footer.get-involved" fallback={"Get Involved"} />
            </h4>
            <ul className="space-y-2 text-xs font-medium text-slate-400">
              <li>
                <Link href="/donate" className="text-[#EB5425] hover:text-[#ff7a1a] transition-colors font-bold">
                  <ContentText field="footer.make-a-donation" fallback={"Make a Donation"} />
                </Link>
              </li>
              <li>
                <Link href="/volunteer" className="hover:text-white transition-colors">
                  <ContentText field="footer.volunteer-internship" fallback={"Volunteer & Internship"} />
                </Link>
              </li>
              <li>
                <Link href="/celebrate" className="hover:text-white transition-colors">
                  <ContentText field="footer.celebrate-with-us-sponsor-meals" fallback={"Celebrate With Us (Sponsor Meals)"} />
                </Link>
              </li>
              <li>
                <Link href="/csr" className="hover:text-white transition-colors">
                  <ContentText field="footer.csr-partnerships" fallback={"CSR Partnerships"} />
                </Link>
              </li>
              <li>
                <Link href="/locations" className="hover:text-white transition-colors">
                  <ContentText field="footer.city-chapters" fallback={"City Chapters"} />
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  <ContentText field="footer.grievance-redressal" fallback={"Grievance Redressal"} />
                </Link>
              </li>
            </ul>
          </div>

          {/* Headquarters Info */}
          <div className="col-span-2 space-y-3 md:col-span-1">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
              <ContentText field="footer.headquarters" fallback={"Headquarters"} />
            </h4>
            <div className="space-y-2.5 text-xs text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#EB5425] shrink-0 mt-0.5" />
                <span>{contactInfo.officeAddress}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#EB5425] shrink-0" />
                <a
                  href={contactInfo.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white"
                >
                  {contactInfo.phone}<ContentText field="footer.whatsapp" fallback={" (WhatsApp)"} />
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#EB5425] shrink-0" />
                <a href={`mailto:${contactInfo.email}`} className="hover:text-white">
                  {contactInfo.email}
                </a>
              </div>
            </div>

            {donationInfo.placements.showInFooter && (
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] space-y-1">
                <div className="font-bold text-white">{donationInfo.headline}</div>
                {donationInfo.accountNumber && (
                  <div className="text-slate-400">
                    A/C: {donationInfo.accountNumber} ({donationInfo.ifscCode})
                  </div>
                )}
                {donationInfo.instructions && (
                  <div className="text-slate-400 line-clamp-2">{donationInfo.instructions}</div>
                )}
              </div>
            )}

            <div className="pt-2">
              <Link
                href={donationInfo.paymentLinkUrl || "/donate"}
                className="inline-flex items-center gap-1.5 bg-[#EB5425] hover:bg-[#d94214] text-white font-bold text-xs px-4 py-2 rounded-full transition-all shadow-md"
              >
                <Heart className="w-3.5 h-3.5 fill-white" />
                <span>{donationInfo.paymentLinkLabel || "Donate to a Cause"}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 lg:pt-3">
          <div>
            © {new Date().getFullYear()}<ContentText field="footer.gropto-foundation-all-rights-reserved-v2" fallback={" Gropto Foundation. All Rights Reserved. (v2.0)"} />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-slate-400 font-medium">
            <Link href="/legal/privacy" className="hover:text-white transition-colors">
              <ContentText field="footer.privacy-policy" fallback={"Privacy Policy"} />
            </Link>
            <span>•</span>
            <Link href="/legal/terms" className="hover:text-white transition-colors">
              <ContentText field="footer.terms-conditions" fallback={"Terms & Conditions"} />
            </Link>
            <span>•</span>
            <Link href="/legal/refund" className="hover:text-white transition-colors">
              <ContentText field="footer.donation-refund-policy" fallback={"Donation & Refund Policy"} />
            </Link>
            <span>•</span>
            <Link href="/admin/login" className="text-amber-400 hover:text-amber-300 font-bold">
              <ContentText field="footer.staff-portal" fallback={"Staff Portal"} />
            </Link>
          </div>

          <button
            onClick={scrollToTop}
            className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors text-xs font-bold"
            aria-label="Back to top"
          >
            <span><ContentText field="footer.top" fallback={"Top"} /></span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
