import { ContentText } from "@/components/WebsiteContent";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PublicLayout from "@/components/PublicLayout";
import SocialWorkGallery from "@/components/SocialWorkGallery";
import { getSiteConfig } from "@/lib/site-config";
import {
  Heart,
  ArrowRight,
  Utensils,
  GraduationCap,
  HeartPulse,
  Briefcase,
  ShieldAlert,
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

export default async function ProgrammesIndexPage() {
  const [programmes, siteConfig] = await Promise.all([
    prisma.programme.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
    }),
    getSiteConfig(),
  ]);
  const programmesMedia = siteConfig.workMedia.filter(
    (m) => m.isActive && m.placements?.includes("programmes")
  );

  return (
    <PublicLayout>
      <div className="bg-gray-50/70 min-h-screen py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-600">
              <ContentText field="programmes.intervention-pillars" fallback={"Intervention Pillars"} />
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 mt-2">
              <ContentText field="programmes.our-programmes-focus-areas" fallback={"Our Programmes & Focus Areas"} />
            </h1>
            <p className="mt-3 text-base text-gray-600">
              <ContentText field="programmes.structured-community-programmes-designed-for-verifiable" fallback={"Structured community programmes designed for verifiable grassroots outcomes. Explore our core focus areas in nutrition, education, health, and livelihood."} />
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {programmes.map((prog) => {
              const IconComp = iconMap[prog.iconName] || Heart;
              return (
                <div
                  key={prog.id}
                  className="bg-white rounded-3xl overflow-hidden border border-gray-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-56 overflow-hidden">
                      <img
                        src={prog.image}
                        alt={prog.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-brand-600 shadow-md">
                        {prog.category}
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
                        <IconComp className="w-5 h-5" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 hover:text-brand-600 transition-colors">
                        <Link href={`/programmes/${prog.slug}`}>{prog.title}</Link>
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-gray-600 line-clamp-3 leading-relaxed">
                        {prog.description}
                      </p>

                      {prog.location && (
                        <div className="mt-4 text-xs font-semibold text-gray-500">
                          <ContentText field="programmes.active-chapters" fallback={"Active Chapters: "} />{prog.location}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-6 pt-0">
                    <Link
                      href={`/programmes/${prog.slug}`}
                      className="w-full inline-flex items-center justify-center gap-1.5 bg-gray-50 hover:bg-brand-50 text-brand-600 hover:text-brand-700 font-bold text-xs py-3 rounded-xl border border-gray-200 transition-colors"
                    >
                      <span><ContentText field="programmes.explore-objectives-outcomes" fallback={"Explore Objectives & Outcomes"} /></span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {programmesMedia.length > 0 && (
          <div className="mt-14">
            <SocialWorkGallery
              items={programmesMedia}
              eyebrow="Field Documentation"
              heading="Photos & Videos from Our Programmes"
            />
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

