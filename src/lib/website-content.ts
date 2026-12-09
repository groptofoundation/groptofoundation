import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import pages from "./website-content.json";

export { pages };
export const contentRoles = ["SUPER_ADMIN", "CONTENT_MANAGER", "OPERATIONS_ADMIN"];
export const contentPrefix = "website_content:";
export const contentTag = "website-content";
export const announcementKey = "MARQUEE_ANNOUNCEMENT";

export function parseContent(value: string | null, fieldIds: string[]): Record<string, string> {
  if (!value) return {};
  try {
    const decoded: unknown = JSON.parse(value);
    if (!decoded || typeof decoded !== "object") return {};
    const fields = decoded as Record<string, unknown>;
    return Object.fromEntries(fieldIds.flatMap((id) =>
      typeof fields[id] === "string" ? [[id, fields[id]]] : []
    ));
  } catch {
    return {};
  }
}

export const getWebsiteContent = unstable_cache(
  async () => {
    const entries = await prisma.setting.findMany({
      where: { OR: [{ key: { startsWith: contentPrefix } }, { key: announcementKey }] },
      select: { key: true, value: true },
    });
    const byKey = new Map(entries.map(({ key, value }) => [key, value]));
    return Object.assign({ announcement: byKey.get(announcementKey) ?? "" }, ...pages.map((page) =>
      parseContent(byKey.get(contentPrefix + page.id) ?? null, page.fields.map(({ id }) => id))
    )) as Record<string, string>;
  },
  ["website-content"],
  { tags: [contentTag], revalidate: 60 }
);
