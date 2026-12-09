import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { canAccessAdminSection, type AdminSection } from "@/lib/admin-access";

export async function requireAdminSection(section: AdminSection) {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (!canAccessAdminSection(user.roleName, section)) redirect("/admin");
  return user;
}
