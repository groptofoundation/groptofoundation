import { requireAdminSection } from "@/lib/require-admin-section";

export default async function Layout({ children }: { children: React.ReactNode }) {
  await requireAdminSection("certificates");
  return children;
}
