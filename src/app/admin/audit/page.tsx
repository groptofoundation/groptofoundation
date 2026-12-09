import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { CheckCircle2, ShieldCheck, Filter, Clock } from "lucide-react";

export const revalidate = 0;

export default async function AdminAuditPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  const logs = await prisma.auditLog.findMany({
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="min-h-full flex flex-col bg-white text-gray-900">
      {/* Header - Sticky */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 px-6 sm:px-10 pt-6 pb-4 shadow-2xs">
        <div className="max-w-7xl mx-auto w-full">
          <div className="text-xs uppercase font-extrabold tracking-wider text-[#EB5425]">
            Compliance & System Accountability (PRD Section 19)
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-0.5">
            Immutable Audit Trail
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Logs all logins, refunds, data modifications, certificate actions, and financial events
          </p>
        </div>
      </header>

      {/* Scrollable Content */}
      <div className="flex-1 px-6 sm:px-10 py-6 max-w-7xl w-full mx-auto space-y-6">
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-700">
            <thead className="text-[11px] uppercase tracking-wider text-gray-500 bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="py-3 px-5">Timestamp</th>
                <th className="py-3 px-5">Actor / User</th>
                <th className="py-3 px-5">Action</th>
                <th className="py-3 px-5">Module</th>
                <th className="py-3 px-5">Details / Payload</th>
                <th className="py-3 px-5">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-orange-50/20">
                  <td className="py-3.5 px-5 font-mono text-gray-500 text-[11px]">
                    {new Date(l.createdAt).toLocaleString("en-IN")}
                  </td>

                  <td className="py-3.5 px-5 font-bold text-gray-900">
                    {l.user?.name ?? l.userName}
                  </td>

                  <td className="py-3.5 px-5">
                    <span className="px-2 py-0.5 rounded bg-orange-50 text-[10px] font-mono text-[#EB5425] font-bold border border-orange-200">
                      {l.action}
                    </span>
                  </td>

                  <td className="py-3.5 px-5 text-gray-800 font-semibold">
                    {l.module}
                  </td>

                  <td className="py-3.5 px-5 font-mono text-[10px] text-gray-500 max-w-xs truncate">
                    {l.details || "—"}
                  </td>

                  <td className="py-3.5 px-5 font-mono text-gray-400 text-[11px]">
                    {l.ipAddress}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
    </div>
  );
}
