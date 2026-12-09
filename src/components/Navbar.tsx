"use client";

import { ContentImage, ContentText } from "@/components/WebsiteContent";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "./LanguageContext";
import {
  Heart,
  ChevronDown,
  Menu,
  X,
  Lock,
  Globe,
  Users,
  Building2,
  CalendarHeart,
  Award,
} from "lucide-react";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [getInvolvedOpen, setGetInvolvedOpen] = useState(false);
  const { lang, toggleLang } = useLanguage();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FDFAF4]/95 backdrop-blur-md border-b border-[#0D1B2A]/10 shadow-[0_5px_25px_rgba(13,27,42,0.06)] transition-all">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-[70px] flex items-center justify-between gap-4">
        {/* Brand Logo - Official Original Wordmark & Emblem */}
        <Link href="/" className="flex items-center group shrink-0" aria-label="Gropto Foundation Home">
          <ContentImage
            field="header.logo"
            src="/logo.png"
            alt="Gropto Foundation"
            className="h-8 sm:h-10 w-auto object-contain transition-transform group-hover:scale-[1.02]"
          />
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-1.5 font-bold text-[11.5px] text-[#526071]">
          <Link
            href="/"
            className={`px-2.5 py-2 rounded-lg transition-colors hover:text-[#EB5425] hover:bg-[#EB5425]/10 ${
              pathname === "/" ? "text-[#EB5425] bg-[#EB5425]/10" : ""
            }`}
          >
            <ContentText field="header.home" fallback={"Home"} />
          </Link>

          <Link
            href="/about"
            className={`px-2.5 py-2 rounded-lg transition-colors hover:text-[#EB5425] hover:bg-[#EB5425]/10 ${
              pathname === "/about" ? "text-[#EB5425] bg-[#EB5425]/10" : ""
            }`}
          >
            <ContentText field="header.about" fallback={"About"} />
          </Link>

          <Link
            href="/programmes"
            className={`px-2.5 py-2 rounded-lg transition-colors hover:text-[#EB5425] hover:bg-[#EB5425]/10 ${
              pathname.startsWith("/programmes") ? "text-[#EB5425] bg-[#EB5425]/10" : ""
            }`}
          >
            <ContentText field="header.our-work" fallback={"Our Work"} />
          </Link>

          <Link
            href="/campaigns"
            className={`px-2.5 py-2 rounded-lg transition-colors hover:text-[#EB5425] hover:bg-[#EB5425]/10 ${
              pathname.startsWith("/campaigns") ? "text-[#EB5425] bg-[#EB5425]/10" : ""
            }`}
          >
            <ContentText field="header.campaigns" fallback={"Campaigns"} />
          </Link>

          <Link
            href="/impact"
            className={`px-2.5 py-2 rounded-lg transition-colors hover:text-[#EB5425] hover:bg-[#EB5425]/10 ${
              pathname === "/impact" ? "text-[#EB5425] bg-[#EB5425]/10" : ""
            }`}
          >
            <ContentText field="header.impact" fallback={"Impact"} />
          </Link>

          {/* Get Involved Dropdown */}
          <div
            className="relative"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setGetInvolvedOpen(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && getInvolvedOpen) {
                event.currentTarget.querySelector("button")?.focus();
                setGetInvolvedOpen(false);
              }
            }}
          >
            <button
              type="button"
              aria-expanded={getInvolvedOpen}
              onClick={() => setGetInvolvedOpen((open) => !open)}
              className="flex items-center gap-1 px-2.5 py-2 rounded-lg transition-colors hover:text-[#EB5425] hover:bg-[#EB5425]/10"
            >
              <span><ContentText field="header.get-involved" fallback={"Get Involved"} /></span>
              <ChevronDown className="w-3 h-3 text-gray-400" />
            </button>

            {getInvolvedOpen && (
              <div className="absolute top-full left-0 mt-2 w-64 bg-[#FDFAF4] rounded-2xl shadow-xl border border-[#0D1B2A]/10 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                <Link
                  href="/volunteer"
                  onClick={() => setGetInvolvedOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-[#1A2332] hover:bg-[#EB5425]/10 hover:text-[#EB5425]"
                >
                  <Users className="w-4 h-4 text-[#EB5425]" />
                  <div>
                    <div className="font-bold"><ContentText field="header.volunteer-intern" fallback={"Volunteer / Intern"} /></div>
                    <div className="text-[10px] text-gray-500 font-normal"><ContentText field="header.join-field-team" fallback={"Join field team"} /></div>
                  </div>
                </Link>

                <Link
                  href="/celebrate"
                  onClick={() => setGetInvolvedOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-[#1A2332] hover:bg-[#EB5425]/10 hover:text-[#EB5425]"
                >
                  <CalendarHeart className="w-4 h-4 text-emerald-600" />
                  <div>
                    <div className="font-bold"><ContentText field="header.celebrate-with-us" fallback={"Celebrate with Us"} /></div>
                    <div className="text-[10px] text-gray-500 font-normal"><ContentText field="header.sponsor-milestone-meals" fallback={"Sponsor milestone meals"} /></div>
                  </div>
                </Link>

                <Link
                  href="/csr"
                  onClick={() => setGetInvolvedOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-[#1A2332] hover:bg-[#EB5425]/10 hover:text-[#EB5425]"
                >
                  <Building2 className="w-4 h-4 text-blue-600" />
                  <div>
                    <div className="font-bold"><ContentText field="header.csr-partnerships" fallback={"CSR Partnerships"} /></div>
                    <div className="text-[10px] text-gray-500 font-normal"><ContentText field="header.corporate-social-impact" fallback={"Corporate social impact"} /></div>
                  </div>
                </Link>
              </div>
            )}
          </div>

          <Link
            href="/verify"
            className={`px-2.5 py-2 rounded-lg transition-colors hover:text-[#EB5425] hover:bg-[#EB5425]/10 font-bold ${
              pathname.startsWith("/verify") ? "text-[#EB5425] bg-[#EB5425]/10" : ""
            }`}
          >
            <ContentText field="header.verify-certificate" fallback={"Verify Certificate"} />
          </Link>

          <Link
            href="/contact"
            className={`px-2.5 py-2 rounded-lg transition-colors hover:text-[#EB5425] hover:bg-[#EB5425]/10 ${
              pathname === "/contact" ? "text-[#EB5425] bg-[#EB5425]/10" : ""
            }`}
          >
            <ContentText field="header.contact" fallback={"Contact"} />
          </Link>
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Language Toggle - Desktop */}
          <button
            type="button"
            onClick={toggleLang}
            className="notranslate hidden sm:flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#526071] hover:text-[#EB5425] px-2.5 py-1.5 rounded-full border border-gray-300 hover:border-[#EB5425] transition-colors cursor-pointer"
            title={lang === "EN" ? "Switch to Hindi (हिन्दी)" : "Switch to English"}
          >
            <Globe className="w-3 h-3 text-[#EB5425]" />
            <span>{lang === "EN" ? "EN" : "हिं"}</span>
          </button>

          {/* Admin Portal Pill */}
          <Link
            href="/admin/login"
            className="hidden lg:inline-flex items-center gap-1.5 bg-[#0D1B2A] hover:bg-[#1a2e45] text-white font-bold text-[11px] px-3.5 py-2 rounded-full transition-all shadow-sm"
          >
            <Lock className="w-3 h-3 text-amber-400" />
            <span><ContentText field="header.staff-portal" fallback={"Staff Portal"} /></span>
          </Link>

          {/* Primary Donate Button - Sleek, single-line, perfectly balanced */}
          <Link
            href="/donate"
            className="inline-flex items-center justify-center gap-1.5 bg-[#EB5425] hover:bg-[#d84417] active:scale-95 text-white font-extrabold text-xs sm:text-sm px-4 py-2 sm:px-5 sm:py-2.5 rounded-full shadow-md shadow-orange-500/20 hover:shadow-orange-500/30 transition-all whitespace-nowrap shrink-0 border border-orange-400/30"
          >
            <Heart className="w-3.5 h-3.5 fill-white shrink-0" />
            <span className="tracking-wide"><ContentText field="header.donate-now" fallback={"Donate Now"} /></span>
          </Link>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 text-[#0D1B2A] rounded-lg hover:bg-gray-100 transition-colors shrink-0"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-[#FDFAF4] border-b border-[#0D1B2A]/10 px-5 pt-3 pb-6 animate-in slide-in-from-top-3">
          <div className="flex flex-col space-y-2.5 font-bold text-sm text-[#1A2332]">
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="py-1.5 border-b border-gray-200/60">
              <ContentText field="header.home-2" fallback={"Home"} />
            </Link>
            <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="py-1.5 border-b border-gray-200/60">
              <ContentText field="header.about-2" fallback={"About"} />
            </Link>
            <Link href="/programmes" onClick={() => setMobileMenuOpen(false)} className="py-1.5 border-b border-gray-200/60">
              <ContentText field="header.our-work-programmes" fallback={"Our Work & Programmes"} />
            </Link>
            <Link href="/campaigns" onClick={() => setMobileMenuOpen(false)} className="py-1.5 border-b border-gray-200/60">
              <ContentText field="header.live-campaigns" fallback={"Live Campaigns"} />
            </Link>
            <Link href="/impact" onClick={() => setMobileMenuOpen(false)} className="py-1.5 border-b border-gray-200/60">
              <ContentText field="header.impact-evidence" fallback={"Impact & Evidence"} />
            </Link>
            <Link href="/volunteer" onClick={() => setMobileMenuOpen(false)} className="py-1.5 border-b border-gray-200/60">
              <ContentText field="header.volunteer-intern-2" fallback={"Volunteer / Intern"} />
            </Link>
            <Link href="/celebrate" onClick={() => setMobileMenuOpen(false)} className="py-1.5 border-b border-gray-200/60">
              <ContentText field="header.celebrate-with-us-2" fallback={"Celebrate with Us"} />
            </Link>
            <Link href="/csr" onClick={() => setMobileMenuOpen(false)} className="py-1.5 border-b border-gray-200/60">
              <ContentText field="header.csr-initiatives" fallback={"CSR Initiatives"} />
            </Link>
            <Link href="/verify" onClick={() => setMobileMenuOpen(false)} className="py-1.5 border-b border-gray-200/60 text-[#EB5425]">
              <ContentText field="header.verify-certificate-2" fallback={"Verify Certificate"} />
            </Link>
            <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="py-1.5 border-b border-gray-200/60">
              <ContentText field="header.contact-2" fallback={"Contact"} />
            </Link>

            {/* Language switch in mobile drawer */}
            <div className="notranslate flex items-center justify-between py-2 border-b border-gray-200/60">
              <span className="text-xs text-gray-500 font-semibold"><ContentText field="header.language" fallback={"Language / भाषा"} /></span>
              <button
                type="button"
                onClick={toggleLang}
                className="flex items-center gap-1.5 text-xs font-bold text-[#EB5425] bg-orange-50 px-3 py-1 rounded-full border border-orange-200"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{lang === "EN" ? "English → हिन्दी" : "हिन्दी → English"}</span>
              </button>
            </div>

            <Link href="/admin/login" onClick={() => setMobileMenuOpen(false)} className="py-1.5 text-xs text-[#0D1B2A] font-bold">
              <ContentText field="header.staff-portal-login" fallback={"Staff Portal Login →"} />
            </Link>

            <div className="pt-3">
              <Link
                href="/donate"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 bg-[#EB5425] hover:bg-[#d84417] active:scale-98 text-white font-extrabold text-sm py-3.5 rounded-full shadow-md shadow-orange-500/20 text-center tracking-wide transition-all"
              >
                <Heart className="w-4 h-4 fill-white" />
                <span><ContentText field="header.donate-now-2" fallback={"Donate Now"} /></span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
