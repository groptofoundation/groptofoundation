import { verifiedDonationFilter } from "@/lib/verified-donations";
import { canAccessAdminSection } from "@/lib/admin-access";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";
import {
  HeartHandshake,
  Heart,
  Users2,
  UserCheck,
  TrendingUp,
  ShieldCheck,
  Plus,
  ArrowRight,
  Clock,
  Award,
} from "lucide-react";

export const revalidate = 0; // Always fresh in admin

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/admin/login");
  }

  const financeAccess = canAccessAdminSection(user.roleName, "donations");
  const crmAccess = canAccessAdminSection(user.roleName, "crm");
  const auditAccess = canAccessAdminSection(user.roleName, "audit");

  // 1. Calculate Aggregate Financials strictly from server (PRD Section 9)
  const successfulDonations = await prisma.donation.findMany({
    where: verifiedDonationFilter,
    select: { amount: true },
  });
  const totalVerifiedRaised = successfulDonations.reduce((acc, d) => acc + d.amount, 0);

  // 2. Count Active Campaigns
  const activeCampaignsCount = await prisma.campaign.count({
    where: { status: "ACTIVE" },
  });

  // 3. Count Volunteer Applications
  const volunteerAppsCount = await prisma.volunteerApplication.count();

  // 4. Count CRM Leads & pipeline total
  const crmLeads = crmAccess ? await prisma.crmLead.findMany({
    select: { estimatedValue: true, stage: true },
  }) : [];
  const pipelineValue = crmLeads.reduce((acc, l) => acc + (l.estimatedValue || 0), 0);

  // 5. Recent 5 Donations
  const recentDonations = financeAccess ? await prisma.donation.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { campaign: true },
  }) : [];

  // 6. Recent 5 CRM Leads
  const recentLeads = crmAccess ? await prisma.crmLead.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { contact: true },
  }) : [];

  // 7. Recent 5 Audit Logs
  const recentLogs = auditAccess ? await prisma.auditLog.findMany({
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 5,
  }) : [];

  return (
    <div className="min-h-full flex flex-col bg-white text-gray-900">
      {/* Top Banner / Welcome - Sticky */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 px-6 sm:px-10 pt-6 pb-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-w-7xl mx-auto w-full">
          <div>
            <div className="text-xs uppercase font-extrabold tracking-wider text-[#EB5425]">
              Operations & Governance Portal
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-0.5">
              Welcome, {user.name}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Role: <span className="font-semibold text-gray-700">{user.roleLabel}</span> •
              Platform Status: <span className="text-emerald-600 font-semibold">Active & Audited</span>
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-3">
            {financeAccess && (
              <Link
                href="/admin/donations"
                className="inline-flex items-center gap-2 bg-[#EB5425] hover:bg-[#d44317] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Record Offline Gift</span>
              </Link>
            )}
            <Link
              href="/verify"
              target="_blank"
              className="inline-flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs px-4 py-2.5 rounded-xl border border-gray-200 transition-all"
            >
              <Award className="w-3.5 h-3.5 text-[#EB5425]" />
              <span>Verify Token</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Scrollable Page Section */}
      <div className="flex-1 px-6 sm:px-10 py-6 max-w-7xl w-full mx-auto space-y-8">
        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Metric 1 */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Verified Donations
            </span>
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#EB5425] flex items-center justify-center">
              <HeartHandshake className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            {formatCurrency(totalVerifiedRaised)}
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Net of verified refunds</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Active Appeals
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Heart className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            {activeCampaignsCount} Live
          </div>
          <div className="text-[11px] text-gray-500">
            Real-time server progress tracking
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Volunteer Pipeline
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            {volunteerAppsCount} Applications
          </div>
          <div className="text-[11px] text-gray-500">
            Across 5 regional city hubs
          </div>
        </div>

        {/* Metric 4 */}
        {crmAccess && (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                CSR & Leads Value
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Users2 className="w-5 h-5" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-gray-900">
              {formatCurrency(pipelineValue)}
            </div>
            <div className="text-[11px] text-gray-500">
              {crmLeads.length} active leads in pipeline
            </div>
          </div>
        )}
      </div>

      {/* Two Column Layout: Recent Donations & Recent CRM Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Recent Donations Table */}
        {financeAccess && (
          <div className="lg:col-span-7 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="font-extrabold text-base text-gray-900">Recent Transactions</h3>
                <p className="text-xs text-gray-500">Verified server-logged incoming donations</p>
              </div>
              <Link
                href="/admin/donations"
                className="text-xs font-bold text-[#EB5425] hover:underline flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-700">
                <thead className="text-[11px] uppercase tracking-wider text-gray-500 border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="py-2.5 px-3">Donor</th>
                    <th className="py-2.5 px-3">Reference</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Mode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {recentDonations.map((d) => (
                    <tr key={d.id} className="hover:bg-orange-50/20">
                      <td className="py-3 px-3">
                        <div className="font-bold text-gray-900">{d.donorName}</div>
                        <div className="text-[10px] text-gray-500">{d.donorEmail}</div>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-gray-500">{d.publicRef}</td>
                      <td className="py-3 px-3 font-bold text-[#EB5425]">
                        {formatCurrency(d.amount)}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            d.status === "SUCCESSFUL"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          {d.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[11px] text-gray-500">{d.paymentMode}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {/* Right Column: CRM Leads & Inquiries */}
        {crmAccess && (
          <div className="lg:col-span-5 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="font-extrabold text-base text-gray-900">Active CRM Leads</h3>
                <p className="text-xs text-gray-500">CSR, volunteer and donor pipeline</p>
              </div>
              <Link
                href="/admin/crm"
                className="text-xs font-bold text-[#EB5425] hover:underline flex items-center gap-1"
              >
                <span>Kanban</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {recentLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="p-3.5 rounded-xl border border-gray-200 hover:border-orange-200 hover:bg-orange-50/20 transition-colors flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-xs text-gray-900 truncate max-w-xs">
                      {lead.title}
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5">
                      {lead.contact.name} • {lead.contact.organization || lead.source}
                    </div>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-orange-50 text-[#EB5425] border border-orange-200">
                    {lead.stage}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Section: Audit Log Inspection (PRD Section 15 & 19) */}
      {auditAccess && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div>
              <h3 className="font-extrabold text-base text-gray-900">Immutable Audit Trail</h3>
              <p className="text-xs text-gray-500">Security and governance log of platform actions</p>
            </div>
            <Link
              href="/admin/audit"
              className="text-xs font-bold text-[#EB5425] hover:underline flex items-center gap-1"
            >
              <span>Full Audit Log</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2">
            {recentLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-gray-400 text-[11px]">
                    {new Date(log.createdAt).toLocaleTimeString("en-IN")}
                  </span>
                  <span className="font-bold text-gray-800">{log.user?.name ?? log.userName}</span>
                  <span className="px-2 py-0.5 rounded bg-orange-50 text-[10px] font-mono text-[#EB5425] border border-orange-200">
                    {log.action}
                  </span>
                  <span className="text-gray-500">{log.module}</span>
                </div>
                <div className="text-[11px] font-mono text-gray-400">IP: {log.ipAddress}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
    </div>
  );
}
