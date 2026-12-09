import { ContentText } from "@/components/WebsiteContent";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PublicLayout from "@/components/PublicLayout";
import {
  MapPin,
  Phone,
  Mail,
  User,
  Heart,
  Users,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

export const revalidate = 60;

export default async function LocationDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const location = await prisma.location.findUnique({
    where: { slug: params.slug, isActive: true },
  });

  if (!location) {
    notFound();
  }

  return (
    <PublicLayout>
      <div className="bg-gray-50/70 min-h-screen py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link
              href="/locations"
              className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-brand-600"
            >
              <ArrowLeft className="w-4 h-4" />
              <span><ContentText field="location-detail.back-to-all-locations" fallback={"Back to all locations"} /></span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left: Location Profile & Activities */}
            <div className="lg:col-span-7 space-y-8">
              <div className="bg-white rounded-3xl p-8 sm:p-10 border border-gray-200 shadow-sm space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 text-brand-600 text-xs font-bold">
                  <MapPin className="w-3.5 h-3.5" />
                  <span><ContentText field="location-detail.gropto-regional-chapter" fallback={"Gropto Regional Chapter • "} />{location.state}</span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900">
                  {location.name}<ContentText field="location-detail.chapter" fallback={" Chapter"} />
                </h1>

                <p className="text-base text-gray-600 leading-relaxed">
                  <ContentText field="location-detail.our" fallback={"Our "} />{location.name}
                  <ContentText field="location-detail.chapter-operates-community-nutrition-distribution-after" fallback={" chapter operates community nutrition distribution, after-school educational pods, and emergency disaster assistance. All local field operations are coordinated through verified on-ground personnel."} />
                </p>

                <div className="p-6 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-3">
                  <h3 className="font-bold text-sm text-gray-900 border-b border-gray-200 pb-2">
                    <ContentText field="location-detail.verified-chapter-contact-details" fallback={"Verified Chapter Contact Details"} />
                  </h3>
                  <div className="flex items-start gap-3 text-sm text-gray-700">
                    <MapPin className="w-4 h-4 text-brand-500 mt-1 flex-shrink-0" />
                    <span>{location.address}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-700">
                    <Phone className="w-4 h-4 text-brand-500 flex-shrink-0" />
                    <a href={`tel:${location.phone}`} className="hover:text-brand-600">
                      {location.phone}
                    </a>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-700">
                    <Mail className="w-4 h-4 text-brand-500 flex-shrink-0" />
                    <a href={`mailto:${location.email}`} className="hover:text-brand-600">
                      {location.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-700">
                    <User className="w-4 h-4 text-brand-500 flex-shrink-0" />
                    <span><ContentText field="location-detail.lead-officer" fallback={"Lead Officer: "} />{location.leadPerson || "Zonal Director"}</span>
                  </div>
                </div>

                {/* Local Action Highlights */}
                <div className="space-y-4 pt-4">
                  <h3 className="font-extrabold text-lg text-gray-900">
                    <ContentText field="location-detail.key-on-ground-operations-in" fallback={"Key On-Ground Operations in "} />{location.name}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl border border-gray-200 bg-white shadow-xs">
                      <div className="font-bold text-sm text-gray-900">
                        <ContentText field="location-detail.daily-nutrition-kitchen" fallback={"Daily Nutrition Kitchen"} />
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        <ContentText field="location-detail.serving-warm-khichdi-and-fresh-milk" fallback={"Serving warm khichdi and fresh milk to 800+ kids every weekday."} />
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl border border-gray-200 bg-white shadow-xs">
                      <div className="font-bold text-sm text-gray-900">
                        <ContentText field="location-detail.weekend-learning-pods" fallback={"Weekend Learning Pods"} />
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        <ContentText field="location-detail.active-volunteer-tutoring-clusters-across-local" fallback={"Active volunteer tutoring clusters across local urban settlements."} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: City Actions & Volunteer CTA */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-gradient-to-br from-brand-500 to-brand-700 rounded-3xl p-8 text-white shadow-xl space-y-5">
                <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-extrabold">
                  <ContentText field="location-detail.volunteer-in" fallback={"Volunteer in "} />{location.name}
                </h3>
                <p className="text-sm text-brand-50 leading-relaxed">
                  <ContentText field="location-detail.join-the-local-action-team-in" fallback={"Join the local action team in "} />{location.name}
                  <ContentText field="location-detail.whether-you-can-contribute-3-hours" fallback={". Whether you can contribute 3 hours on weekends or assist with logistics, your presence matters."} />
                </p>
                <Link
                  href="/volunteer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-brand-50 text-brand-600 font-bold text-sm py-3.5 rounded-xl shadow-md transition-all"
                >
                  <span><ContentText field="location-detail.apply-for" fallback={"Apply for "} />{location.name}<ContentText field="location-detail.chapter-2" fallback={" Chapter"} /></span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm space-y-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Heart className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">
                  <ContentText field="location-detail.support" fallback={"Support "} />{location.name}<ContentText field="location-detail.missions" fallback={" Missions"} />
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  <ContentText field="location-detail.target-your-donations-directly-towards-groceries" fallback={"Target your donations directly towards groceries, medicine kits, and digital tablets distributed in "} />{location.name}.
                </p>
                <Link
                  href="/donate"
                  className="w-full inline-flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white font-bold text-xs py-3 rounded-xl transition-colors"
                >
                  <Heart className="w-3.5 h-3.5 fill-white" />
                  <span><ContentText field="location-detail.donate-to-local-chapter" fallback={"Donate to Local Chapter"} /></span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

