import { verifiedDonationFilter } from "@/lib/verified-donations";
import { ContentText } from "@/components/WebsiteContent";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PublicLayout from "@/components/PublicLayout";
import { formatCurrency } from "@/lib/utils";
import { Heart, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";

export const revalidate = 60;

export default async function CampaignsIndexPage() {
  const rawCampaigns = await prisma.campaign.findMany({
    where: { status: "ACTIVE" },
    include: {
      donations: {
        where: verifiedDonationFilter,
        select: { amount: true },
      },
    },
    orderBy: { createdAt: "desc" },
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

  return (
    <PublicLayout>
      <div className="bg-gray-50/70 min-h-screen py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-600">
              <ContentText field="campaigns.live-giving-opportunities" fallback={"Live Giving Opportunities"} />
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 mt-2">
              <ContentText field="campaigns.active-appeals-campaigns" fallback={"Active Appeals & Campaigns"} />
            </h1>
            <p className="mt-3 text-base text-gray-600">
              <ContentText field="campaigns.every-single-rupee-displayed-below-is" fallback={"Every single rupee displayed below is verified directly from bank and gateway settlement events. Zero simulated or manually typed figures."} />
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {campaigns.map((camp) => (
              <div
                key={camp.id}
                className="bg-white rounded-3xl overflow-hidden border border-gray-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={camp.image}
                      alt={camp.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-brand-600 shadow-md">
                      {camp.category}
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 hover:text-brand-600 transition-colors">
                      <Link href={`/campaigns/${camp.slug}`}>{camp.title}</Link>
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-gray-600 line-clamp-3 leading-relaxed">
                      {camp.description}
                    </p>

                    {/* Progress Bar */}
                    <div className="mt-6 space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="text-brand-600">
                          {formatCurrency(camp.verifiedRaised)}
                          <span className="font-normal text-gray-500"><ContentText field="campaigns.raised" fallback={" raised"} /></span>
                        </span>
                        <span className="text-gray-900">{camp.progress}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-brand-500 to-brand-600 rounded-full"
                          style={{ width: `${camp.progress}%` }}
                        ></div>
                      </div>
                      <div className="text-[11px] text-gray-500 text-right">
                        <ContentText field="campaigns.goal" fallback={"Goal: "} />{formatCurrency(camp.goalAmount)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0 flex items-center gap-3">
                  <Link
                    href={`/campaigns/${camp.slug}`}
                    className="flex-1 text-center py-3 rounded-xl border border-gray-200 hover:border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <ContentText field="campaigns.view-story" fallback={"View Story"} />
                  </Link>
                  <Link
                    href={`/donate?campaign=${camp.slug}`}
                    className="flex-1 text-center py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-md shadow-brand-500/20 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Heart className="w-3.5 h-3.5 fill-white" />
                    <span><ContentText field="campaigns.donate" fallback={"Donate"} /></span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

