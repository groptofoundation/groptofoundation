import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Settings, ShieldAlert, CreditCard, Building, CheckCircle2 } from "lucide-react";

export const revalidate = 0;

export default async function AdminSettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  const settingsList = await prisma.setting.findMany();
  const settingsMap = settingsList.reduce((acc, s) => {
    acc[s.key] = s.value;
    return acc;
  }, {} as Record<string, string>);

  return (
    <div className="min-h-full flex flex-col bg-white text-gray-900">
      {/* Header - Sticky */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 px-6 sm:px-10 pt-6 pb-4 shadow-2xs">
        <div className="max-w-7xl mx-auto w-full">
          <div className="text-xs uppercase font-extrabold tracking-wider text-[#EB5425]">
            System Configuration (PRD Section 16 & 27)
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-0.5">
            Platform Settings & Integrations
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Payment gateway parameters • Compliance badges safeguard • Organization contacts
          </p>
        </div>
      </header>

      {/* Scrollable Content */}
      <div className="flex-1 px-6 sm:px-10 py-6 max-w-7xl w-full mx-auto space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Compliance Guard (PRD Section 9 & 27) */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex items-center gap-2 text-amber-600 font-bold text-sm">
            <ShieldAlert className="w-5 h-5" />
            <span>Compliance Badges Safeguard (Section 9)</span>
          </div>

          <p className="text-xs text-gray-500 leading-relaxed">
            Per PRD v2.0 instruction: Do not display 80G, 12A, CSR-1, or NGO Darpan badges on the
            public website until the Foundation supplies verified statutory documentation.
          </p>

          <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between">
            <div>
              <div className="font-bold text-xs text-gray-900">Public Compliance Badges</div>
              <div className="text-[11px] text-gray-400">Currently: Disabled by default</div>
            </div>
            <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-600 font-mono text-xs font-bold border border-gray-200">
              {settingsMap["compliance_badges_enabled"] === "true" ? "ACTIVE" : "DISABLED (SAFE)"}
            </span>
          </div>
        </div>

        {/* Payment Gateway Mode */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex items-center gap-2 text-[#EB5425] font-bold text-sm">
            <CreditCard className="w-5 h-5" />
            <span>Payment Gateway Setup (Section 16)</span>
          </div>

          <p className="text-xs text-gray-500 leading-relaxed">
            Built-in checkout is currently unavailable. Manage approved payment links and transfer details in Website CMS.
          </p>

          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-xs text-gray-900">Saved Provider</div>
              </div>
              <span className="font-bold text-xs text-[#EB5425] uppercase">
                {settingsMap["gateway_provider"] || "Unconfigured"}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-xs text-gray-900">Saved Gateway Mode</div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase border border-emerald-200">
                {settingsMap["gateway_mode"] || "Unconfigured"}
              </span>
            </div>
          </div>
        </div>

        {/* Verified Headquarters Contact */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 text-gray-900 font-bold text-sm">
            <Building className="w-5 h-5 text-[#EB5425]" />
            <span>Official Foundation Contact Details</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-2">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-gray-400 font-semibold">Official Helpline</span>
              <div className="font-bold text-gray-900 text-sm mt-1">
                {settingsMap["contact_phone"]}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-gray-400 font-semibold">Contact Email</span>
              <div className="font-bold text-gray-900 text-sm mt-1">
                {settingsMap["contact_email"]}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-gray-400 font-semibold">WhatsApp Desk</span>
              <div className="font-bold text-emerald-600 text-sm mt-1">
                {settingsMap["contact_whatsapp"]}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
