import { ContentText } from "@/components/WebsiteContent";
import { prisma } from "@/lib/prisma";
import PublicLayout from "@/components/PublicLayout";
import { formatDate } from "@/lib/utils";
import {
  BarChart3,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  FileCheck2,
  TrendingUp,
} from "lucide-react";

export const revalidate = 60;

export default async function ImpactPage() {
  const indicators = await prisma.impactIndicator.findMany({
    where: { isApproved: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <PublicLayout>
      <div className="bg-gray-50/70 min-h-screen py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto">
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-600">
              <ContentText field="impact.evidence-audits" fallback={"Evidence & Audits"} />
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 mt-2">
              <ContentText field="impact.audited-impact-metrics" fallback={"Audited Impact Metrics"} />
            </h1>
            <p className="mt-3 text-base text-gray-600">
              <ContentText field="impact.in-accordance-with-prd-section-14" fallback={"In accordance with PRD Section 14, every figure below is backed by field registers, sampling logs, and verifier sign-offs for the current reporting period."} />
            </p>
          </div>

          {/* Indicators Table / Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {indicators.map((ind) => {
              const progressPct = Math.min(
                Math.round((ind.actual / ind.target) * 100),
                100
              );
              return (
                <div
                  key={ind.id}
                  className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm space-y-5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                        <ContentText field="impact.reporting-period" fallback={"Reporting Period: "} />{ind.reportingPeriod}
                      </span>
                      <h3 className="text-2xl font-extrabold text-gray-900 mt-1">
                        {ind.metric}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <ContentText field="impact.verified" fallback={"Verified"} />
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl sm:text-5xl font-black text-brand-500">
                      {ind.actual.toLocaleString("en-IN")}{ind.unit}
                    </span>
                    <span className="text-xs text-gray-500 font-semibold">
                      <ContentText field="impact.target" fallback={"/ Target: "} />{ind.target.toLocaleString("en-IN")}{ind.unit} ({progressPct}%)
                    </span>
                  </div>

                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-brand-500 to-brand-600 rounded-full"
                      style={{ width: `${progressPct}%` }}
                    ></div>
                  </div>

                  <div className="pt-4 border-t border-gray-100 space-y-1.5 text-xs text-gray-500">
                    <div className="flex items-center gap-2">
                      <FileCheck2 className="w-4 h-4 text-gray-400" />
                      <span className="font-semibold text-gray-700"><ContentText field="impact.audit-source" fallback={"Audit Source:"} /></span>
                      <span className="truncate">{ind.evidenceSource}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="font-semibold text-gray-700"><ContentText field="impact.signed-off-by" fallback={"Signed off by:"} /></span>
                      <span>{ind.verifier}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="font-semibold text-gray-700"><ContentText field="impact.last-verified" fallback={"Last Verified:"} /></span>
                      <span>{formatDate(ind.lastVerifiedDate)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

