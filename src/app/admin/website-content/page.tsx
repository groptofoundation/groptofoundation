import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { contentPrefix, contentRoles, pages, parseContent } from "@/lib/website-content";
import WebsiteContentEditor from "./WebsiteContentEditor";

export default async function AdminWebsiteContentPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (!contentRoles.includes(user.roleName)) redirect("/admin");

  const settings = await prisma.setting.findMany({
    where: { key: { startsWith: contentPrefix } },
    select: { key: true, value: true },
  });
  const revisions = new Map(settings.map(({ key, value }) => [key, value]));
  const sections = pages.map((page) => {
    const revision = revisions.get(contentPrefix + page.id) ?? null;
    return { ...page, revision, values: parseContent(revision, page.fields.map(({ id }) => id)) };
  });

  return <WebsiteContentEditor sections={sections} role={user.roleName} />;
}
