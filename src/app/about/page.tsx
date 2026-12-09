import { ContentImage, ContentText } from "@/components/WebsiteContent";
import Link from "next/link";
import PublicLayout from "@/components/PublicLayout";
import SocialWorkGallery from "@/components/SocialWorkGallery";
import { getSiteConfig } from "@/lib/site-config";
import {
  ShieldCheck,
  Eye,
  Target,
  Heart,
  CheckCircle2,
  Users,
  Award,
  ArrowRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const siteConfig = await getSiteConfig();
  const aboutMedia = siteConfig.workMedia.filter(
    (m) => m.isActive && m.placements?.includes("about")
  );
  return (
    <PublicLayout>
      <div className="bg-gray-50/70 min-h-screen py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto">
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-600">
              <ContentText field="about.our-identity-purpose" fallback={"Our Identity & Purpose"} />
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 mt-2">
              <ContentText field="about.transforming-lives-through-accountability" fallback={"Transforming Lives Through Accountability"} />
            </h1>
            <p className="mt-3 text-base text-gray-600">
              <ContentText field="about.gropto-foundation-is-an-indian-non" fallback={"Gropto Foundation is an Indian non-profit organization dedicated to closing the inequality gap through verifiable nutrition, digital education, and primary healthcare."} />
            </p>
          </div>

          {/* Story & Genesis */}
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs uppercase font-bold text-brand-600"><ContentText field="about.the-genesis" fallback={"The Genesis"} /></span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                <ContentText field="about.why-we-started-gropto-foundation" fallback={"Why We Started Gropto Foundation"} />
              </h2>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                <ContentText field="about.too-often-in-the-non-profit" fallback={"Too often in the non-profit sector, public faith is eroded by vague claims and lack of clear fund tracking. Gropto Foundation was conceived with a revolutionary promise:"} />
                <strong><ContentText field="about.zero-opacity" fallback={" zero opacity"} /></strong>.
              </p>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                <ContentText field="about.whether-distributing-10-000-thermal-winter" fallback={"Whether distributing 10,000 thermal winter kits or serving hot nutritious khichdi meals in urban settlements, our operations are tied to verifiable distribution logs, independent volunteer spot-audits, and live digital reconciliation."} />
              </p>
            </div>

            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden aspect-[4/3] shadow-md">
              <ContentImage
                field="about.feature-image"
                src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1000&q=80"
                alt="Gropto Foundation community action"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Vision & Mission */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-gradient-to-br from-brand-500 to-brand-700 text-white rounded-3xl p-8 sm:p-10 shadow-xl space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Eye className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-extrabold"><ContentText field="about.our-vision" fallback={"Our Vision"} /></h3>
              <p className="text-sm sm:text-base text-brand-50 leading-relaxed">
                <ContentText field="about.an-india-where-every-child-in" fallback={"An India where every child in informal settlements enjoys nutritious daily meals, unrestricted access to modern digital education, and immediate medical care during vulnerabilities."} />
              </p>
            </div>

            <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-8 sm:p-10 shadow-xl space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-extrabold"><ContentText field="about.our-mission" fallback={"Our Mission"} /></h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                <ContentText field="about.to-run-scalable-tech-backed-community" fallback={"To run scalable, tech-backed community interventions in partnership with corporate CSR and passionate citizens, delivering verifiable impact with complete transparency of funds."} />
              </p>
            </div>
          </div>

          {/* Core Governance Principles */}
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-200 shadow-sm space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <h3 className="text-2xl font-extrabold text-gray-900">
                <ContentText field="about.our-4-governance-commitments" fallback={"Our 4 Governance Commitments"} />
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                <ContentText field="about.the-non-negotiable-principles-that-guide" fallback={"The non-negotiable principles that guide every trustee, coordinator, and volunteer."} />
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  title: "Defensible Metrics",
                  desc: "Every public number on our site is linked to an audited register, date range, and verifiable source.",
                },
                {
                  title: "Tamper-Proof Giving",
                  desc: "Campaign progress is calculated solely from bank-cleared donations minus approved refunds.",
                },
                {
                  title: "Ethical Dignity",
                  desc: "We strictly respect beneficiary consent and never publish photographs of minors without verified permission.",
                },
                {
                  title: "Zero Waste Supply",
                  desc: "Direct field procurement ensures over 90% of budget reaches on-ground community provisions.",
                },
              ].map((p, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-brand-100 text-brand-600 font-bold flex items-center justify-center text-xs">
                    0{idx + 1}
                  </div>
                  <h4 className="font-bold text-sm text-gray-900">{p.title}</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Trust Deed & Official Charter */}
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
              <div>
                <span className="text-xs uppercase font-bold text-brand-600">
                  <ContentText field="about.trust-deed-charter" fallback={"Trust Deed & Charter"} />
                </span>
                <h3 className="text-2xl font-extrabold text-gray-900 mt-1">
                  <ContentText field="about.gropto-foundation-public-charitable-trust" fallback={"Gropto Foundation — Public Charitable Trust"} />
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold self-start sm:self-auto">
                <ShieldCheck className="w-4 h-4" />
                <span><ContentText field="about.non-communal-secular-trust" fallback={"Non-Communal & Secular Trust"} /></span>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-600">
              <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-2">
                <div className="font-bold text-gray-900"><ContentText field="about.registered-office-governance" fallback={"Registered Office & Governance"} /></div>
                <p className="text-xs leading-relaxed">
                  <strong><ContentText field="about.office-address" fallback={"Office Address:"} /></strong><ContentText field="about.b-230-trans-yamuna-colony-rambagh" fallback={" B-230, Trans Yamuna Colony, Rambagh, Agra-282006"} />
                </p>
                <p className="text-xs leading-relaxed">
                  <strong><ContentText field="about.trustees-deed-of-trust" fallback={"Trustees (Deed of Trust):"} /></strong><ContentText field="about.mr-arpit-gupta-author-managing-trustee" fallback={" Mr. Arpit Gupta (Author & Managing Trustee), Mr. Ramnivas Gupta, and Mrs. Radha Gupta."} />
                </p>
                <p className="text-xs leading-relaxed">
                  <ContentText field="about.established-as-an-irrevocable-public-educational" fallback={"Established as an irrevocable public educational, cultural, and charitable trust for the benefit of all communities irrespective of caste, creed, or religion, with annual accounts audited by a qualified Chartered Accountant."} />
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-2">
                <div className="font-bold text-gray-900"><ContentText field="about.core-objects-under-the-trust-deed" fallback={"Core Objects Under the Trust Deed"} /></div>
                <ul className="text-xs space-y-1.5 list-disc pl-4 leading-relaxed">
                  <li><ContentText field="about.healthcare-hospital-services-rural-health-clinics" fallback={"Healthcare & hospital services, rural health clinics, mobile health units, and traditional therapies (Yoga, Naturopathy, Ayurveda)."} /></li>
                  <li><ContentText field="about.schools-colleges-industrial-training-centres-teacher" fallback={"Schools, colleges, industrial training centres, teacher training, libraries, and science & technology education."} /></li>
                  <li><ContentText field="about.support-for-the-underprivileged-widows-elderly" fallback={"Support for the underprivileged, widows, elderly, orphans, differently-abled individuals, and employment generation centres."} /></li>
                  <li><ContentText field="about.animal-welfare-shelters-water-troughs-pinjrapols" fallback={"Animal welfare, shelters, water troughs (Pinjrapols), human rights awareness, and RTI Act 2005 public assistance."} /></li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {aboutMedia.length > 0 && (
          <div className="mt-12">
            <SocialWorkGallery
              items={aboutMedia}
              eyebrow="Community Impact"
              heading="Our Social Work Gallery"
            />
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

