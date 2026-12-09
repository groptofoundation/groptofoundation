import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Heart, LockKeyhole } from "lucide-react";
import { ContentImage, ContentText } from "@/components/WebsiteContent";
import DonationInfoCard from "@/components/DonationInfoCard";
import PublicLayout from "@/components/PublicLayout";
import SocialWorkGallery from "@/components/SocialWorkGallery";
import { prisma } from "@/lib/prisma";
import { getSiteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export default async function DonatePage({ searchParams }: { searchParams: { campaign?: string } }) {
  const slug = typeof searchParams.campaign === "string" ? searchParams.campaign : undefined;
  const [config, campaign] = await Promise.all([
    getSiteConfig(),
    slug ? prisma.campaign.findUnique({
      where: { slug, status: "ACTIVE" },
      select: { title: true, slug: true, image: true },
    }) : null,
  ]);
  const { donationInfo } = config;
  const media = config.workMedia.filter((item) => item.isActive && item.placements?.includes("donate"));
  const savedLink = donationInfo.paymentLinkUrl.trim();
  const hostedCheckout = URL.canParse(savedLink) ? new URL(savedLink) : null;
  const paymentUrl = hostedCheckout?.protocol === "https:" && !hostedCheckout.username && !hostedCheckout.password
    ? hostedCheckout.href : "";
  const bankTransfer = Boolean(donationInfo.accountNumber && donationInfo.ifscCode);

  return (
    <PublicLayout>
      <div className="bg-[#FBF7F0]">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-8 sm:py-14 lg:px-10">
          <section className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-stretch" aria-labelledby="donate-title">
            <div className="flex flex-col overflow-hidden rounded-3xl bg-[#0D1B2A] text-white">
              <header className="p-7 sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFB491]">
                  <ContentText field="donate.direct-social-contribution" fallback="Direct Social Contribution" />
                </p>
                <h1 id="donate-title" className="mt-3 max-w-xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                  <ContentText field="donate.empower-lives-with-every-rupee" fallback="Empower Lives with Every Rupee" />
                </h1>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-200 sm:text-base">
                  <ContentText field="donate.intro" fallback="Support community programmes in nutrition, education and healthcare across India." />
                </p>
              </header>
              {campaign ? (
                <img src={campaign.image} alt={campaign.title} className="aspect-[16/9] w-full flex-1 object-cover sm:max-h-80" />
              ) : (
                <ContentImage field="donate.hero-image" src="/donate/community.jpg" alt="Children smiling together" className="aspect-[16/9] w-full flex-1 object-cover object-center sm:max-h-80" />
              )}
            </div>

            <div className="flex flex-col rounded-3xl border border-[#E9E1D6] bg-white p-6 shadow-sm sm:p-8 lg:p-9">
              <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Heart className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[#0D1B2A] sm:text-3xl">
                <ContentText field="donate.make-a-donation" fallback="Make a donation" />
              </h2>

              {campaign && (
                <Link href={`/campaigns/${campaign.slug}`} className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#E9E1D6] bg-[#FBF7F0] px-4 py-3 text-sm font-semibold text-[#0D1B2A] hover:text-brand-700">
                  <span className="min-w-0 break-words">{campaign.title}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              )}

              {paymentUrl ? (
                <div className="mt-5 space-y-4">
                  <p className="text-sm leading-relaxed text-slate-600">
                    <ContentText field="donate.hosted-checkout" fallback="Continue to the payment page to make your donation." />
                  </p>
                  <a href={paymentUrl} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-center text-sm font-bold text-white hover:bg-brand-700">
                    <LockKeyhole className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {donationInfo.paymentLinkLabel.trim() || "Continue to payment"}
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  <div className="rounded-xl bg-[#FBF7F0] px-4 py-3">
                    <p className="text-sm font-semibold text-[#0D1B2A]">
                      <ContentText field="donate.payment-unavailable" fallback="Online checkout is currently unavailable" />
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      <ContentText field="donate.contact-donation" fallback="Contact Gropto Foundation for current donation options." />
                    </p>
                  </div>
                  <Link href="/contact" className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-center text-sm font-bold text-white hover:bg-brand-700">
                    <ContentText field="donate.contact-team" fallback="Contact the team" />
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              )}

              {bankTransfer && (
                <a href="#bank-transfer" className="mt-4 inline-flex items-center gap-2 self-start text-sm font-semibold text-brand-700 hover:underline">
                  <ContentText field="donate.bank-transfer" fallback="View bank transfer details" />
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              )}

              <div className="mt-auto pt-6">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-sm font-semibold text-slate-600">
                  <Link href="/programmes" className="hover:text-brand-700">
                    <ContentText field="donate.our-work" fallback="Explore our work" />
                  </Link>
                  <Link href="/contact" className="hover:text-brand-700">
                    <ContentText field="donate.receipt-help" fallback="Receipt help" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {bankTransfer && (
            <section id="bank-transfer" className="mx-auto mt-8 max-w-3xl scroll-mt-28">
              <DonationInfoCard info={{ ...donationInfo, paymentLinkUrl: "" }} />
            </section>
          )}
        </div>

        {media.length > 0 && (
          <div className="mt-12">
            <SocialWorkGallery items={media} eyebrow="Where Your Support Goes" heading="See Our Field Work in Action" />
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
