"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SessionPayload } from "@/lib/auth";
import {
  LayoutDashboard,
  FileText,
  HeartHandshake,
  Heart,
  Users2,
  Award,
  Building2,
  BarChart3,
  UserCheck,
  ShieldAlert,
  Settings,
  LogOut,
  FolderKanban,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";

interface AdminSidebarProps {
  user: SessionPayload | null;
}

export default function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname();

  if (!user) return null;

  const role = user.roleName;

  // Determine visibility per PRD Section 15
  const canAccess = (requiredRoles: string[]) => {
    if (!role || role === "SUPER_ADMIN") return true;
    return requiredRoles.includes(role);
  };

  const navItems = [
    {
      title: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      allowed: true,
    },
    {
      title: "Website Content",
      href: "/admin/website-content",
      icon: FileText,
      allowed: canAccess(["CONTENT_MANAGER", "OPERATIONS_ADMIN"]),
    },
    {
      title: "Website CMS",
      href: "/admin/cms",
      icon: FileText,
      allowed: canAccess(["CONTENT_MANAGER", "OPERATIONS_ADMIN"]),
    },
    {
      title: "Programmes & Projects",
      href: "/admin/programmes",
      icon: FolderKanban,
      allowed: canAccess(["OPERATIONS_ADMIN", "CONTENT_MANAGER"]),
    },
    {
      title: "Campaigns & Goals",
      href: "/admin/campaigns",
      icon: Heart,
      allowed: canAccess(["FINANCE_MANAGER", "OPERATIONS_ADMIN"]),
    },
    {
      title: "Donations & Receipts",
      href: "/admin/donations",
      icon: HeartHandshake,
      allowed: canAccess(["FINANCE_MANAGER"]),
    },
    {
      title: "CRM Leads & Pipeline",
      href: "/admin/crm",
      icon: Users2,
      allowed: canAccess(["CRM_VOLUNTEER_MANAGER"]),
    },
    {
      title: "Volunteers & Interns",
      href: "/admin/volunteers",
      icon: UserCheck,
      allowed: canAccess(["CRM_VOLUNTEER_MANAGER", "OPERATIONS_ADMIN"]),
    },
    {
      title: "Certificates (Tamper-Proof)",
      href: "/admin/certificates",
      icon: Award,
      allowed: canAccess(["CRM_VOLUNTEER_MANAGER", "OPERATIONS_ADMIN"]),
    },
    {
      title: "CSR & Institutional",
      href: "/admin/csr",
      icon: Building2,
      allowed: canAccess(["CRM_VOLUNTEER_MANAGER", "OPERATIONS_ADMIN"]),
    },
    {
      title: "Impact & Evidence",
      href: "/admin/impact",
      icon: BarChart3,
      allowed: canAccess(["OPERATIONS_ADMIN"]),
    },
    {
      title: "Users & Roles",
      href: "/admin/users",
      icon: ShieldAlert,
      allowed: canAccess([]), // Super admin only
    },
    {
      title: "Audit Trail",
      href: "/admin/audit",
      icon: CheckCircle2,
      allowed: canAccess([]), // Super admin only
    },
    {
      title: "Settings & Gateway",
      href: "/admin/settings",
      icon: Settings,
      allowed: canAccess([]), // Super admin only
    },
  ];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  return (
    <aside className="w-64 bg-white text-gray-800 flex flex-col shrink-0 h-screen sticky top-0 border-r border-gray-200 shadow-sm z-30 select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white">
        <Link href="/admin" className="flex items-center gap-2">
          <img
            src="/logo.png"
            alt="Gropto Foundation"
            className="h-9 w-auto object-contain"
          />
        </Link>
        <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-[#EB5425] bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
          Admin
        </span>
      </div>

      {/* User Role Badge */}
      <div className="p-3.5 mx-3 my-3 rounded-xl bg-orange-50/70 border border-orange-200/60">
        <div className="text-[11px] font-medium text-gray-500">Signed in as:</div>
        <div className="text-xs font-bold text-gray-900 truncate">{user.name}</div>
        <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EB5425]/10 text-[#EB5425] text-[10px] font-bold border border-[#EB5425]/20">
          {user.roleLabel}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto py-1">
        {navItems
          .filter((item) => item.allowed)
          .map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                  isActive
                    ? "bg-[#EB5425] text-white shadow-sm shadow-[#EB5425]/30 font-bold"
                    : "text-gray-600 hover:text-[#EB5425] hover:bg-orange-50/70"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-gray-500 group-hover:text-[#EB5425]"}`} />
                <span className="truncate">{item.title}</span>
              </Link>
            );
          })}
      </nav>

      {/* Bottom Logout & View Public Site */}
      <div className="p-3.5 border-t border-gray-200 space-y-2 bg-white">
        <Link
          href="/"
          target="_blank"
          className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gray-50 hover:bg-orange-50 text-xs font-bold text-gray-700 hover:text-[#EB5425] border border-gray-200 transition-colors"
        >
          <span>View Public Site</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
