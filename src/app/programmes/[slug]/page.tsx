import { ContentText } from "@/components/WebsiteContent";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PublicLayout from "@/components/PublicLayout";
import {
  Heart,
  Target,
  Activity,
  Award,
  MapPin,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export const revalidate = 60;

export default async function ProgrammeDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const programme = await prisma.programme.findUnique({
    where: { slug: params.slug, status: "PUBLISHED" },
    include: {
      campaigns: {
        where: { status: "ACTIVE" },
      },
      projects: {
        where: { status: "PUBLISHED" },
      },
    },
  });

  if (!programme) {
    notFound();
  }

  return (
    <PublicLayout>
      <div className="bg-gray-50/70 min-h-screen py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link
              href="/programmes"
              className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-brand-600"
            >
              <ArrowLeft className="w-4 h-4" />
              <span><ContentText field="programme-detail.back-to-all-programmes" fallback={"Back to all programmes"} /></span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Main Content */}
            <div className="lg:col-span-8 space-y-8">
              <div className="bg-white rounded-3xl overflow-hidden border border-gray-200 shadow-sm">
                <div className="relative h-72 sm:h-96 overflow-hidden">
                  <img
                    src={programme.image}
                    alt={programme.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-bold text-brand-600 shadow-md">
                    {programme.category}
                  </div>
                </div>

                <div className="p-6 sm:p-10 space-y-6">
                  <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 leading-tight">
                    {programme.title}
                  </h1>

                  {programme.tagline && (
                    <p className="text-base sm:text-lg text-brand-600 font-semibold italic">
                      "{programme.tagline}"
                    </p>
                  )}

                  <p className="text-base text-gray-700 leading-relaxed">
                    {programme.description}
                  </p>

                  {/* Structured PRD Sections: Objectives, Activities, Outcomes */}
                  <div className="space-y-6 pt-4 border-t border-gray-100">
                    {programme.objectives && (
                      <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-2">
                        <div className="flex items-center gap-2 font-bold text-sm text-amber-900">
                          <Target className="w-4 h-4 text-amber-600" />
                          <span><ContentText field="programme-detail.strategic-objectives" fallback={"Strategic Objectives"} /></span>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                          {programme.objectives}
                        </p>
                      </div>
                    )}

                    {programme.activities && (
                      <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-200/80 space-y-2">
                        <div className="flex items-center gap-2 font-bold text-sm text-blue-900">
                          <Activity className="w-4 h-4 text-blue-600" />
                          <span><ContentText field="programme-detail.key-on-ground-activities" fallback={"Key On-Ground Activities"} /></span>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                          {programme.activities}
                        </p>
                      </div>
                    )}

                    {programme.outcomes && (
                      <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-2">
                        <div className="flex items-center gap-2 font-bold text-sm text-emerald-900">
                          <Award className="w-4 h-4 text-emerald-600" />
                          <span><ContentText field="programme-detail.measurable-outcomes-audited-results" fallback={"Measurable Outcomes & Audited Results"} /></span>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                          {programme.outcomes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Support & Related Campaigns */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-gradient-to-br from-brand-500 to-brand-700 rounded-3xl p-8 text-white shadow-xl space-y-4">
                <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Heart className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-2xl font-extrabold">
                  <ContentText field="programme-detail.support" fallback={"Support "} />{programme.category}
                </h3>
                <p className="text-xs sm:text-sm text-brand-50 leading-relaxed">
                  <ContentText field="programme-detail.your-direct-gift-fuels-field-supplies" fallback={"Your direct gift fuels field supplies, nutrition kitchens, or digital modules for this specific initiative."} />
                </p>
                <Link
                  href="/donate"
                  className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-brand-50 text-brand-600 font-bold text-sm py-3.5 rounded-xl shadow-md transition-all"
                >
                  <Heart className="w-4 h-4 fill-brand-600" />
                  <span><ContentText field="programme-detail.donate-to-this-programme" fallback={"Donate to this Programme"} /></span>
                </Link>
              </div>

              {/* Geographic Reach */}
              {programme.location && (
                <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-gray-900">
                    <MapPin className="w-4 h-4 text-brand-500" />
                    <span><ContentText field="programme-detail.active-locations" fallback={"Active Locations"} /></span>
                  </div>
                  <p className="text-xs text-gray-600">{programme.location}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

