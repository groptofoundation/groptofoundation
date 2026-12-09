"use client";

import { ContentText } from "@/components/WebsiteContent";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  MessageCircle,
  Phone,
  Heart,
  ArrowUp,
  Instagram,
  Facebook,
  Linkedin,
  Youtube,
  Globe,
} from "lucide-react";
import {
  DEFAULT_CONTACT_INFO,
  DEFAULT_SOCIAL_LINKS,
  type ContactInfoConfig,
  type SocialLinkItem,
} from "@/lib/site-config";

function renderRailIcon(platform: string) {
  switch (platform) {
    case "instagram":
      return <Instagram className="w-5 h-5 text-white" />;
    case "facebook":
      return <Facebook className="w-5 h-5 text-white" />;
    case "linkedin":
      return <Linkedin className="w-5 h-5 text-white" />;
    case "youtube":
      return <Youtube className="w-5 h-5 text-white" />;
    case "whatsapp":
      return <MessageCircle className="w-5 h-5 text-white fill-white" />;
    default:
      return <Globe className="w-5 h-5 text-white" />;
  }
}

function getRailClass(platform: string) {
  if (platform === "instagram") return "instagram";
  if (platform === "facebook") return "facebook";
  if (platform === "linkedin") return "linkedin";
  if (platform === "whatsapp") return "whatsapp";
  return "bg-[#EB5425]";
}

export default function FloatingWidgets() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>(DEFAULT_SOCIAL_LINKS);
  const [contactInfo, setContactInfo] = useState<ContactInfoConfig>(DEFAULT_CONTACT_INFO);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 350);
    };
    window.addEventListener("scroll", handleScroll);

    fetch("/api/site-config", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.socialLinks)) setSocialLinks(data.socialLinks);
        if (data.contactInfo) setContactInfo(data.contactInfo);
      })
      .catch(() => {});

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const railSocials = socialLinks.filter((s) => s.isActive && s.showInSocialRail);

  return (
    <>
      {/* 1. Left Vertical Social Rail (Matching reference site) */}
      <aside className="social-rail hidden md:flex" aria-label="Social links">
        {railSocials.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className={getRailClass(item.platform)}
            aria-label={item.label}
            title={item.label}
          >
            {renderRailIcon(item.platform)}
          </a>
        ))}
      </aside>

      <div className="fixed bottom-20 right-4 z-[900] flex flex-col items-center gap-3 sm:bottom-6 sm:right-6">
        {showBackToTop && (
          <button
            type="button"
            onClick={scrollToTop}
            className="grid h-10 w-10 place-items-center rounded-full border border-[#0D1B2A]/10 bg-white text-[#0D1B2A] shadow-lg transition hover:-translate-y-1 hover:bg-[#EB5425] hover:text-white"
            aria-label="Scroll to top"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        )}
        <a
          href={`tel:${contactInfo.phone.replace(/\s+/g, "")}`}
          className="contact-float border-2 border-[#EB5425] bg-[#0D1B2A]"
          aria-label="Call Gropto Foundation"
        >
          <Phone className="h-5 w-5" aria-hidden="true" />
        </a>
        <a
          href={`${contactInfo.whatsappUrl}?text=Hello%20Gropto%20Foundation,%20I%20would%20like%20to%20know%20more%20about%20your%20programmes.`}
          target="_blank"
          rel="noreferrer"
          className="contact-float bg-[#128653]"
          aria-label="Chat with us on WhatsApp"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.174.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.52-.075-.15-.669-1.612-.916-2.207-.242-.58-.487-.502-.67-.511-.173-.009-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479s1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.626.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 21.785h-.004a9.87 9.87 0 0 1-5.031-1.377l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.002-5.45 4.437-9.884 9.888-9.884a9.82 9.82 0 0 1 6.988 2.9 9.83 9.83 0 0 1 2.893 6.994c-.003 5.45-4.437 9.881-9.885 9.881m8.413-18.297A11.82 11.82 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.88 11.88 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 0 0-3.48-8.413Z" />
          </svg>
        </a>
      </div>

      {/* 4. Sticky Mobile Donate Bar (Small screens only) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FDFAF4]/95 backdrop-blur-md border-t border-gray-200 px-4 py-2.5 shadow-xl flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500 font-bold">
            <ContentText field="floating.direct-impact" fallback={"Direct Impact"} />
          </span>
          <span className="text-xs font-bold text-[#0D1B2A]"><ContentText field="floating.public-charitable-trust" fallback={"Public Charitable Trust"} /></span>
        </div>
        <Link
          href="/donate"
          className="flex items-center gap-1.5 bg-[#EB5425] hover:bg-[#d84417] active:scale-95 text-white font-extrabold text-xs px-4 py-2 rounded-full shadow-md shadow-orange-500/20 whitespace-nowrap shrink-0 border border-orange-400/30 transition-all"
        >
          <Heart className="w-3.5 h-3.5 fill-white shrink-0" />
          <span className="tracking-wide"><ContentText field="floating.donate-now" fallback={"Donate Now"} /></span>
        </Link>
      </div>
    </>
  );
}
