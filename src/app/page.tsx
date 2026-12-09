import { verifiedDonationFilter } from "@/lib/verified-donations";
import { ContentImage, ContentText } from "@/components/WebsiteContent";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PublicLayout from "@/components/PublicLayout";
import DonationInfoCard from "@/components/DonationInfoCard";
import { DEFAULT_INSTAGRAM_URL, getSiteConfig } from "@/lib/site-config";
import { formatCurrency } from "@/lib/utils";
import {
  Heart,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Users,
  CalendarHeart,
  Utensils,
  GraduationCap,
  HeartPulse,
  Briefcase,
  ShieldAlert,
  Star,
  Quote,
  ExternalLink,
  Sparkles,
} from "lucide-react";

export const dynamic = "force-dynamic";

const iconMap: Record<string, any> = {
  Utensils,
  GraduationCap,
  HeartPulse,
  Briefcase,
  ShieldAlert,
  HeartHandshake: Heart,
};

export default async function HomePage() {
  const siteConfig = await getSiteConfig();
  const homepageMedia = siteConfig.workMedia.filter(
    (m) => m.isActive && m.placements?.includes("homepage")
  );
  const instagramLink =
    siteConfig.socialLinks.find((s) => s.platform === "instagram" && s.isActive)?.url ||
    DEFAULT_INSTAGRAM_URL;

  // 1. Fetch Impact Indicators
  const impactCounters = await prisma.impactIndicator.findMany({
    where: { isApproved: true },
    orderBy: { sortOrder: "asc" },
    take: 4,
  });

  // 2. Fetch Programmes
  const programmes = await prisma.programme.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { sortOrder: "asc" },
    take: 6,
  });

  // 3. Fetch Active Campaigns with server-verified raised totals
  const rawCampaigns = await prisma.campaign.findMany({
    where: { status: "ACTIVE" },
    include: {
      donations: {
        where: verifiedDonationFilter,
        select: { amount: true },
      },
    },
    take: 3,
  });

  const campaigns = rawCampaigns.map((camp) => {
    const verifiedRaised = camp.donations.reduce((acc, d) => acc + d.amount, 0);
    const progress = Math.min(Math.round((verifiedRaised / camp.goalAmount) * 100), 100);
    return {
      ...camp,
      verifiedRaised,
      progress,
    };
  });

  // 4. Fetch Institutional Partners
  const partners = await prisma.partnerOrganisation.findMany({
    where: { permissionOnFile: true, isFeatured: true },
    orderBy: { name: "asc" },
    take: 8,
  });

  // 5. Fetch Team Members
  const teamMembers = await prisma.teamMember.findMany({
    where: { isApproved: true },
    orderBy: { sortOrder: "asc" },
    take: 4,
  });

  // 6. Fetch Testimonials
  const testimonials = await prisma.testimonial.findMany({
    where: { isApproved: true },
    orderBy: { sortOrder: "asc" },
    take: 3,
  });

  return (
    <PublicLayout>
      {/* ========================================================
          HERO SECTION (Matching bhartekadamfoundation.org structure)
      ======================================================== */}
      <section className="relative w-full overflow-hidden pt-8 pb-14 sm:pt-12 sm:pb-20">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column: Eyebrow, H1, Description, Dual CTAs, Trust Badges */}
            <div className="lg:col-span-7 space-y-6">
              <div className="eyebrow">
                <ContentText field="home.verified-social-mission" fallback={"Verified Social Mission"} />
              </div>

              <h1 className="font-display text-[44px] sm:text-[60px] lg:text-[72px] font-extrabold text-[#0D1B2A] leading-[1.0] tracking-[-0.045em]">
                <ContentText field="home.transforming-lives" fallback={"Transforming lives"} /><br />
                <ContentText field="home.with" fallback={"with "} /><em className="text-[#EB5425] not-italic italic"><ContentText field="home.radical" fallback={"radical"} /></em><br />
                <ContentText field="home.transparency" fallback={"transparency."} />
              </h1>

              <p className="text-base sm:text-[17px] text-[#667085] leading-[1.72] max-w-[530px]">
                <ContentText field="home.headquartered-in-agra-b-230-trans" fallback={"Headquartered in Agra (B-230, Trans Yamuna Colony, Rambagh), Gropto Foundation is an irrevocable public educational, cultural, and charitable trust empowering communities through healthcare, education, social welfare, animal care, and public awareness."} />
              </p>

              {/* Dual Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/donate"
                  className="premium-btn primary"
                >
                  <Heart className="w-4 h-4 fill-white" />
                  <span><ContentText field="home.donate-now" fallback={"Donate Now"} /></span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/volunteer"
                  className="premium-btn secondary"
                >
                  <Users className="w-4 h-4 text-[#EB5425]" />
                  <span><ContentText field="home.join-as-volunteer" fallback={"Join as Volunteer"} /></span>
                </Link>
              </div>

              {/* Trust Badges Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-4 max-w-[560px]">
                <div className="trust-badge">
                  <i>✓</i>
                  <span><ContentText field="home.direct-field-execution" fallback={"Direct Field Execution"} /></span>
                </div>
                <div className="trust-badge">
                  <i>✓</i>
                  <span><ContentText field="home.audited-evidence" fallback={"Audited Evidence"} /></span>
                </div>
                <div className="trust-badge">
                  <i>✓</i>
                  <span><ContentText field="home.verifiable-e-receipts" fallback={"Verifiable E-Receipts"} /></span>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Photo & Floating Stat Chips */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-[480px]">
                {/* Main Hero Photo */}
                <div className="relative rounded-[32px] overflow-hidden shadow-[0_24px_50px_rgba(13,27,42,0.16)] border-4 border-white aspect-[4/3] sm:aspect-square">
                  <ContentImage
                    field="home.hero-image"
                    src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1000&q=80"
                    alt="Gropto Foundation Nutrition Drive"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-[#FF7A1A] block">
                      <ContentText field="home.field-intervention" fallback={"Field Intervention"} />
                    </span>
                    <p className="font-display text-lg font-bold">
                      <ContentText field="home.daily-nutritious-meal-distribution-in-informal" fallback={"Daily nutritious meal distribution in informal urban settlements"} />
                    </p>
                  </div>
                </div>

                {/* Floating Stat Chip A (Top Left) */}
                <div className="floating-stat -top-5 -left-4 sm:-left-8">
                  <b>100%</b>
                  <small><ContentText field="home.server-verified-progress" fallback={"Server-Verified Progress"} /></small>
                </div>

                {/* Floating Stat Chip B (Bottom Right) */}
                <div className="floating-stat -bottom-5 -right-4 sm:-right-8">
                  <b><ContentText field="home.3-8-lakh" fallback={"3.8 Lakh+"} /></b>
                  <small><ContentText field="home.nutri-meals-delivered" fallback={"Nutri-Meals Delivered"} /></small>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* HERO STATS BAR (Counters Strip) */}
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 mt-16">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-5 sm:p-7 rounded-[28px] bg-[#F5EFE6] border border-[#0D1B2A]/10 shadow-[0_8px_25px_rgba(13,27,42,0.04)]">
            {impactCounters.map((counter) => (
              <article key={counter.id} className="text-center p-3">
                <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#EB5425] tracking-tight">
                  {counter.actual.toLocaleString("en-IN")}{counter.unit}
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#0D1B2A] mt-1.5 leading-snug">
                  {counter.metric}
                </div>
                <div className="font-mono text-[10px] text-[#667085] mt-1">
                  {counter.reportingPeriod}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 2: ABOUT THE FOUNDATION (home-about-premium)
      ======================================================== */}
      <section className="py-16 sm:py-24 bg-white border-y border-[#0D1B2A]/5">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Visual with Main Photo + Overlapping Inset */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-[28px] overflow-hidden shadow-xl aspect-[4/3] border-4 border-[#F5EFE6]">
                <ContentImage
                  field="home.about-image"
                  src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1000&q=80"
                  alt="Gropto Foundation community action"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-bold text-[#0D1B2A] shadow-md">
                  <span className="text-[#EB5425] font-mono uppercase mr-1"><ContentText field="home.audited" fallback={"Audited"} /></span>
                  <span><ContentText field="home.rising-with-communities" fallback={"Rising with Communities"} /></span>
                </div>
              </div>
            </div>

            {/* Copy Side */}
            <div className="lg:col-span-6 space-y-5">
              <div className="eyebrow">
                <ContentText field="home.about-the-foundation" fallback={"About the Foundation"} />
              </div>
              <h2 className="section-title">
                <ContentText field="home.small-actions" fallback={"Small actions. "} /><em className="text-[#EB5425]"><ContentText field="home.lasting-change" fallback={"Lasting change."} /></em>
              </h2>
              <p className="text-base sm:text-[17px] text-[#667085] leading-[1.72]">
                <ContentText field="home.gropto-foundation-was-established-with-a" fallback={"Gropto Foundation was established with a singular conviction: philanthropic work must be defensible, transparent, and direct. We partner with grassroots leaders, schools, healthcare workers, and corporate entities to eradicate childhood hunger, bring first-generation learners into smart classrooms, and provide immediate relief during climatic disasters."} />
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-bold text-[#0D1B2A]">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#EB5425]"></span>
                  <span><ContentText field="home.100-public-fund-tracking" fallback={"100% Public Fund Tracking"} /></span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#EB5425]"></span>
                  <span><ContentText field="home.consented-beneficiary-dignity" fallback={"Consented Beneficiary Dignity"} /></span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#EB5425]"></span>
                  <span><ContentText field="home.multi-city-zonal-chapters" fallback={"Multi-City Zonal Chapters"} /></span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#EB5425]"></span>
                  <span><ContentText field="home.non-sequential-qr-certificates" fallback={"Non-Sequential QR Certificates"} /></span>
                </div>
              </div>

              <div className="pt-4">
                <Link
                  href="/about"
                  className="premium-btn secondary"
                >
                  <span><ContentText field="home.discover-our-story" fallback={"Discover Our Story"} /></span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 3: OUR IMPACT PROGRAMMES (programs-section)
      ======================================================== */}
      <section className="py-16 sm:py-24 bg-[#FDFAF4]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <div className="eyebrow">
                <ContentText field="home.our-impact-programmes" fallback={"Our Impact Programmes"} />
              </div>
              <h2 className="section-title">
                <ContentText field="home.our-work-on-the" fallback={"Our Work on the "} /><em className="text-[#EB5425]"><ContentText field="home.ground" fallback={"Ground"} /></em>
              </h2>
              <p className="text-sm sm:text-base text-[#667085] mt-2 max-w-xl">
                <ContentText field="home.impact-created-through-action-compassion-and" fallback={"Impact created through action, compassion and meaningful community participation."} />
              </p>
            </div>

            <Link
              href="/programmes"
              className="mt-4 md:mt-0 text-xs font-bold font-mono uppercase tracking-wider text-[#EB5425] hover:text-[#d94214] flex items-center gap-1.5"
            >
              <span><ContentText field="home.view-all-focus-areas" fallback={"View All Focus Areas"} /></span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programmes.map((prog) => {
              const IconComp = iconMap[prog.iconName] || Heart;
              return (
                <article
                  key={prog.id}
                  className="bkf-card p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-[#F5EFE6] text-[#EB5425] flex items-center justify-center mb-5 shadow-xs">
                      <IconComp className="w-6 h-6" />
                    </div>

                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#EB5425] block">
                      {prog.category}
                    </span>

                    <h3 className="font-display text-xl font-bold text-[#0D1B2A] mt-1.5 leading-snug">
                      {prog.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#667085] mt-2.5 leading-relaxed line-clamp-3">
                      {prog.description}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#0D1B2A]/5 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[#667085]">
                      {prog.location || "Pan-India"}
                    </span>
                    <Link
                      href={`/programmes/${prog.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#EB5425] hover:underline"
                    >
                      <span><ContentText field="home.explore" fallback={"Explore"} /></span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 5: LIVE CAMPAIGNS (campaign-section)
      ======================================================== */}
      <section className="py-16 sm:py-24 bg-white border-y border-[#0D1B2A]/5">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <div className="eyebrow">
                <ContentText field="home.live-campaigns" fallback={"Live Campaigns"} />
              </div>
              <h2 className="section-title">
                <ContentText field="home.support-active" fallback={"Support Active "} /><em className="text-[#EB5425]"><ContentText field="home.causes" fallback={"Causes"} /></em>
              </h2>
              <p className="text-sm sm:text-base text-[#667085] mt-2 max-w-xl">
                <ContentText field="home.every-rupee-shown-below-is-aggregated" fallback={"Every rupee shown below is aggregated solely from verified bank/gateway transactions."} />
              </p>
            </div>

            <Link
              href="/campaigns"
              className="mt-4 md:mt-0 text-xs font-bold font-mono uppercase tracking-wider text-[#EB5425] hover:text-[#d94214] flex items-center gap-1.5"
            >
              <span><ContentText field="home.view-all-appeals" fallback={"View All Appeals"} /></span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {campaigns.map((camp) => (
              <div
                key={camp.id}
                className="bkf-card overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={camp.image}
                      alt={camp.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 right-3 bg-emerald-600 text-white font-mono text-[10px] font-bold px-3 py-1 rounded-full shadow-md">
                      <ContentText field="home.verified-campaign" fallback={"Verified Campaign"} />
                    </div>
                  </div>

                  <div className="p-6">
                    <span className="font-mono text-[10px] font-bold text-[#EB5425] uppercase tracking-wider">
                      {camp.category}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#0D1B2A] mt-1 leading-snug hover:text-[#EB5425] transition-colors">
                      <Link href={`/campaigns/${camp.slug}`}>{camp.title}</Link>
                    </h3>
                    <p className="mt-2 text-xs text-[#667085] line-clamp-2 leading-relaxed">
                      {camp.description}
                    </p>

                    {/* Progress Bar (Strictly server calculated) */}
                    <div className="mt-5 space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="text-[#EB5425]">
                          {formatCurrency(camp.verifiedRaised)}
                          <span className="font-normal text-[#667085]"><ContentText field="home.raised" fallback={" raised"} /></span>
                        </span>
                        <span className="text-[#0D1B2A]">{camp.progress}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#FF7A1A] to-[#EB5425] rounded-full"
                          style={{ width: `${camp.progress}%` }}
                        ></div>
                      </div>
                      <div className="font-mono text-[10px] text-[#667085] text-right">
                        <ContentText field="home.target" fallback={"Target: "} />{formatCurrency(camp.goalAmount)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <Link
                    href={`/donate?campaign=${camp.slug}`}
                    className="w-full flex items-center justify-center gap-2 bg-[#EB5425] hover:bg-[#d94214] text-white font-black text-xs py-3.5 rounded-full shadow-md shadow-[#EB5425]/25 transition-all"
                  >
                    <Heart className="w-4 h-4 fill-white" />
                    <span><ContentText field="home.donate-to-this-campaign" fallback={"Donate to this Campaign"} /></span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 6: INSTITUTIONAL NETWORK MARQUEE (units-section)
      ======================================================== */}
      <section className="py-12 bg-[#F5EFE6] border-b border-[#0D1B2A]/10 overflow-hidden">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 mb-6 text-center">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#667085]">
            <ContentText field="home.approved-institutional-network-partner-entities" fallback={"Approved Institutional Network & Partner Entities"} />
          </span>
        </div>

        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          {partners.length ? (
            <ul className="flex flex-wrap justify-center gap-3">
              {partners.map((partner) => (
                <li key={partner.id} className="rounded-2xl border border-[#0D1B2A]/10 bg-white px-5 py-3 text-center">
                  <div className="text-sm font-bold text-[#0D1B2A]">{partner.name}</div>
                  <div className="mt-1 text-xs text-[#667085]">{partner.sector}</div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center">
              <Link href="/csr" className="inline-flex items-center gap-2 rounded-full border border-[#0D1B2A]/10 bg-white px-5 py-3 text-sm font-bold text-[#0D1B2A] hover:text-[#EB5425]">
                <ContentText field="home.explore-csr-partnerships" fallback="Explore CSR partnerships" />
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================
          SECTION 7: OUR CHANGEMAKERS TEAM (members-section)
      ======================================================== */}
      <section className="py-16 sm:py-24 bg-[#FDFAF4]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <div className="eyebrow justify-center">
              <ContentText field="home.our-changemakers" fallback={"Our Changemakers"} />
            </div>
            <h2 className="section-title">
              <ContentText field="home.the-heart-of" fallback={"The Heart of "} /><em className="text-[#EB5425]"><ContentText field="home.gropto-foundation" fallback={"Gropto Foundation"} /></em>
            </h2>
            <p className="text-sm text-[#667085] mt-2">
              <ContentText field="home.leadership-field-managers-and-coordinators-dedicated" fallback={"Leadership, field managers and coordinators dedicated to accountable social action."} />
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {teamMembers.map((member) => (
              <article
                key={member.id}
                className="bkf-card p-6 text-center flex flex-col items-center justify-between"
              >
                <div>
                  <div className="mx-auto mb-4 grid h-24 w-24 place-items-center overflow-hidden rounded-full border-2 border-[#EB5425]/30 bg-brand-50 text-brand-600 shadow-md">
                    {member.photoUrl ? (
                      <img src={member.photoUrl} alt={member.name} className="h-full w-full object-cover" />
                    ) : (
                      <Users className="h-9 w-9" aria-hidden="true" />
                    )}
                  </div>
                  <h3 className="font-display font-bold text-base text-[#0D1B2A]">{member.name}</h3>
                  <div className="text-[11px] font-bold text-[#EB5425] font-mono uppercase mt-1">
                    {member.designation}
                  </div>
                  <p className="mt-2.5 text-xs text-[#667085] leading-relaxed line-clamp-3">
                    {member.bio}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#0D1B2A]/5 w-full">
                  <Link
                    href={`/team#member-${member.id}`}
                    className="text-[11px] font-bold text-[#0D1B2A] hover:text-[#EB5425] transition-colors"
                  >
                    <ContentText field="home.view-profile" fallback={"View Profile →"} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 8: DUAL CTA GRID (Join the Movement & Celebrate)
      ======================================================== */}
      <section className="py-16 sm:py-20 bg-white border-y border-[#0D1B2A]/5">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* CTA 1: Volunteer */}
            <article className="rounded-[32px] p-8 sm:p-12 text-white bg-gradient-to-br from-[#FF7A1A] to-[#c94312] shadow-xl flex flex-col justify-between">
              <div className="space-y-3">
                <div className="font-mono text-xs font-bold uppercase tracking-wider text-orange-100">
                  <ContentText field="home.join-the-movement" fallback={"Join the Movement"} />
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                  <ContentText field="home.volunteer-or-intern-with-gropto-foundation" fallback={"Volunteer or intern with Gropto Foundation"} />
                </h3>
                <p className="text-xs sm:text-sm text-orange-50/90 leading-relaxed max-w-md">
                  <ContentText field="home.work-with-children-support-nutrition-logistics" fallback={"Work with children, support nutrition logistics, lead awareness drives, build leadership and earn cryptographically verified certificates."} />
                </p>
              </div>

              <div className="pt-8">
                <Link
                  href="/volunteer"
                  className="inline-flex items-center gap-2 bg-white text-[#0D1B2A] font-extrabold text-xs px-6 py-3.5 rounded-full shadow-md hover:bg-orange-50 transition-all"
                >
                  <span><ContentText field="home.start-volunteering" fallback={"Start Volunteering"} /></span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>

            {/* CTA 2: Celebrate */}
            <article className="rounded-[32px] p-8 sm:p-12 text-white bg-gradient-to-br from-[#0D1B2A] to-[#1A4A7A] shadow-xl flex flex-col justify-between">
              <div className="space-y-3">
                <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#FF7A1A]">
                  <ContentText field="home.celebrate-with-purpose" fallback={"Celebrate with Purpose"} />
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                  <ContentText field="home.sponsor-meals-kits-groceries-or-a" fallback={"Sponsor meals, kits, groceries, or a special day"} />
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
                  <ContentText field="home.make-birthdays-anniversaries-and-milestones-memorable" fallback={"Make birthdays, anniversaries and milestones memorable by sharing hot nutritious feasts and school kits with hundreds of underprivileged children."} />
                </p>
              </div>

              <div className="pt-8">
                <Link
                  href="/celebrate"
                  className="inline-flex items-center gap-2 bg-[#EB5425] text-white font-extrabold text-xs px-6 py-3.5 rounded-full shadow-md hover:bg-[#d94214] transition-all"
                >
                  <span><ContentText field="home.sponsor-a-celebration" fallback={"Sponsor a Celebration"} /></span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 9: TESTIMONIALS & REVIEWS SHOWCASE
      ======================================================== */}
      <section className="py-16 sm:py-24 bg-[#FDFAF4]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <div className="eyebrow justify-center">
              <ContentText field="home.supporter-reviews" fallback={"Supporter Reviews"} />
            </div>
            <h2 className="section-title">
              <ContentText field="home.what-people" fallback={"What People "} /><em className="text-[#EB5425]"><ContentText field="home.say" fallback={"Say"} /></em>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((test) => (
              <div
                key={test.id}
                className="bkf-card p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-3">
                    {[...Array(test.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="font-display text-sm text-[#1A2332] italic leading-relaxed">
                    "{test.reviewText}"
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#0D1B2A]/5">
                  <div className="font-bold text-sm text-[#0D1B2A]">{test.reviewerName}</div>
                  <div className="text-xs text-[#EB5425] font-semibold">{test.roleOrTitle}</div>
                  <div className="font-mono text-[9px] text-[#667085] mt-0.5"><ContentText field="home.source" fallback={"Source: "} />{test.source}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {siteConfig.donationInfo.placements.showOnHomepage && (
        <section className="py-12 bg-[#FDFAF4] border-t border-[#0D1B2A]/5">
          <div className="max-w-[960px] mx-auto px-5 sm:px-8">
            <DonationInfoCard info={siteConfig.donationInfo} />
          </div>
        </section>
      )}

      {/* ========================================================
          SECTION 10: FROM INSTAGRAM & SOCIAL WORK MEDIA
      ======================================================== */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#0D1B2A]/5">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
            <div>
              <div className="eyebrow">
                <ContentText field="home.from-instagram-field-gallery" fallback={"From Instagram & Field Gallery"} />
              </div>
              <h2 className="section-title">
                <ContentText field="home.follow-our-work-in" fallback={"Follow Our Work in "} /><em className="text-[#EB5425]"><ContentText field="home.action" fallback={"Action"} /></em>
              </h2>
            </div>
            <a
              href={instagramLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#EB5425] hover:underline"
            >
              <span><ContentText field="home.follow-gropto-officials-on-instagram" fallback={"Follow @gropto.officials on Instagram"} /></span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {homepageMedia.map((post) => (
              <div
                key={post.id}
                className="group relative rounded-2xl overflow-hidden shadow-xs border border-gray-100 aspect-square bg-gray-900"
              >
                {post.type === "video" ? (
                  <video
                    src={post.url}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={post.url}
                    alt={post.title || post.caption || "Gropto field update"}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                )}
                {post.type !== "video" && post.caption && (
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-90 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end text-white pointer-events-none">
                    <p className="text-xs leading-snug line-clamp-3">{post.caption}</p>
                  </div>
                )}
                {post.type === "video" && post.caption && (
                  <div className="absolute top-2.5 left-2.5 right-2.5 bg-black/70 backdrop-blur-xs text-white text-[11px] px-2.5 py-1.5 rounded-lg line-clamp-2 pointer-events-none">
                    {post.caption}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
