import { verifiedDonationFilter } from "@/lib/verified-donations";
import { ContentText } from "@/components/WebsiteContent";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PublicLayout from "@/components/PublicLayout";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Heart,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowLeft,
  Share2,
  Users,
} from "lucide-react";

export const revalidate = 60;

export default async function CampaignDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const campaign = await prisma.campaign.findUnique({
    where: { slug: params.slug, status: { in: ["ACTIVE", "PAUSED", "COMPLETED"] } },
    include: {
      donations: {
        where: verifiedDonationFilter,
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      updates: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!campaign) {
    notFound();
  }

  const verifiedRaised = campaign.donations.reduce((acc, d) => acc + d.amount, 0);
  const progress = Math.min(Math.round((verifiedRaised / campaign.goalAmount) * 100), 100);

  return (
    <PublicLayout>
      <div className="bg-gray-50/70 min-h-screen py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link
              href="/campaigns"
              className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-brand-600"
            >
              <ArrowLeft className="w-4 h-4" />
              <span><ContentText field="campaign-detail.back-to-all-campaigns" fallback={"Back to all campaigns"} /></span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column: Image, Story, Use of Funds, Updates */}
            <div className="lg:col-span-8 space-y-8">
              <div className="bg-white rounded-3xl overflow-hidden border border-gray-200 shadow-sm">
                <div className="relative h-72 sm:h-96 overflow-hidden">
                  <img
                    src={campaign.image}
                    alt={campaign.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-bold text-brand-600 shadow-md">
                    {campaign.category}
                  </div>
                </div>

                <div className="p-6 sm:p-10 space-y-6">
                  <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 leading-tight">
                    {campaign.title}
                  </h1>

                  {/* Mobile Progress Bar (Visible on mobile) */}
                  <div className="lg:hidden p-5 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
                    <div className="flex justify-between items-center text-sm font-bold">
                      <span className="text-brand-600">
                        {formatCurrency(verifiedRaised)}
                        <span className="font-normal text-gray-500"><ContentText field="campaign-detail.raised" fallback={" raised"} /></span>
                      </span>
                      <span className="text-gray-900">{progress}%</span>
                    </div>
                    <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-500 rounded-full"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-500 text-right">
                      <ContentText field="campaign-detail.target" fallback={"Target: "} />{formatCurrency(campaign.goalAmount)}
                    </div>
                    <Link
                      href={`/donate?campaign=${campaign.slug}`}
                      className="w-full inline-flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm py-3 rounded-xl shadow-md"
                    >
                      <Heart className="w-4 h-4 fill-white" />
                      <span><ContentText field="campaign-detail.donate-to-this-cause" fallback={"Donate to this Cause"} /></span>
                    </Link>
                  </div>

                  {/* Campaign Story */}
                  <div className="space-y-4">
                    <h2 className="text-xl font-extrabold text-gray-900">
                      <ContentText field="campaign-detail.about-the-campaign" fallback={"About the Campaign"} />
                    </h2>
                    <p className="text-base text-gray-700 leading-relaxed whitespace-pre-line">
                      {campaign.story || campaign.description}
                    </p>
                  </div>

                  {/* PRD Section 9 Requirement: Clear Use of Funds Statement */}
                  {campaign.useOfFunds && (
                    <div className="p-6 rounded-2xl bg-brand-50/60 border border-brand-200/80 space-y-3">
                      <div className="flex items-center gap-2 text-brand-700 font-extrabold text-sm">
                        <Layers className="w-4 h-4" />
                        <span><ContentText field="campaign-detail.verifiable-use-of-funds-statement" fallback={"Verifiable Use-of-Funds Statement"} /></span>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-800 leading-relaxed font-medium">
                        {campaign.useOfFunds}
                      </p>
                    </div>
                  )}

                  {/* Recent Verified Backers */}
                  <div className="pt-6 border-t border-gray-100 space-y-4">
                    <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
                      <Users className="w-4 h-4 text-brand-500" />
                      <span><ContentText field="campaign-detail.recent-verified-backers" fallback={"Recent Verified Backers ("} />{campaign.donations.length})</span>
                    </h3>

                    {campaign.donations.length === 0 ? (
                      <p className="text-xs text-gray-500 italic">
                        <ContentText field="campaign-detail.be-the-first-supporter-for-this" fallback={"Be the first supporter for this verified campaign."} />
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {campaign.donations.map((d) => (
                          <div
                            key={d.id}
                            className="flex items-center justify-between p-3 rounded-xl bg-gray-50 text-xs text-gray-700"
                          >
                            <span className="font-semibold text-gray-900">
                              {d.donorName.slice(0, 1)}*** {d.donorName.split(" ").slice(-1)[0] || ""}
                            </span>
                            <span className="font-bold text-brand-600">
                              {formatCurrency(d.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Sticky Donation Card */}
            <div className="lg:col-span-4 sticky top-24 space-y-6">
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xl shadow-brand-500/5 space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    <ContentText field="campaign-detail.campaign-progress" fallback={"Campaign Progress"} />
                  </span>
                  <div className="mt-2 text-3xl font-black text-brand-600">
                    {formatCurrency(verifiedRaised)}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    <ContentText field="campaign-detail.pledged-of" fallback={"pledged of "} />{formatCurrency(campaign.goalAmount)}<ContentText field="campaign-detail.goal" fallback={" goal ("} />{progress}%)
                  </div>
                </div>

                <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-500 to-brand-600 rounded-full"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>

                <div className="space-y-3 pt-2">
                  <Link
                    href={`/donate?campaign=${campaign.slug}`}
                    className="w-full inline-flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-extrabold text-base py-4 rounded-2xl shadow-lg shadow-brand-500/25 transition-all"
                  >
                    <Heart className="w-5 h-5 fill-white" />
                    <span><ContentText field="campaign-detail.support-this-campaign" fallback={"Support This Campaign"} /></span>
                  </Link>
                </div>

                <div className="pt-4 border-t border-gray-100 space-y-2.5 text-xs text-gray-500">
                  <div className="flex items-center gap-2 text-emerald-600 font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span><ContentText field="campaign-detail.100-verified-server-confirmed-total" fallback={"100% Verified Server-Confirmed Total"} /></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-gray-400" />
                    <span><ContentText field="campaign-detail.encrypted-payment-processing" fallback={"Encrypted Payment Processing"} /></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

