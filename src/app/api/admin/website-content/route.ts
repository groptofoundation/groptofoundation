import { Prisma } from "@prisma/client";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { contentPrefix, contentRoles, contentTag, pages } from "@/lib/website-content";

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user || !contentRoles.includes(user.roleName)) {
    return NextResponse.json({ error: "Website content access required." }, { status: user ? 403 : 401 });
  }

  const body = await request.json().catch(() => null);
  const page = pages.find(({ id }) => id === body?.pageId);
  if (!page || !body.values || typeof body.values !== "object" || Array.isArray(body.values)
    || !(body.revision === null || typeof body.revision === "string")) {
    return NextResponse.json({ error: "Invalid page or content." }, { status: 400 });
  }
  const allowed = new Map(page.fields.map(({ id, kind }) => [id, kind]));
  for (const [id, value] of Object.entries(body.values)) {
    const kind = allowed.get(id);
    if (!kind || typeof value !== "string" || value.length > 12000) {
      return NextResponse.json({ error: "Use the page’s listed fields and keep each under 12,000 characters." }, { status: 400 });
    }
    if (kind === "Image URL" && !/^(https?:\/\/[^\s]+|\/(?![\/\\])[^\s\\]*)$/i.test(value)) {
      return NextResponse.json({ error: "Use an HTTP(S) image URL or a site path." }, { status: 400 });
    }
    if (kind === "Price (INR)" && (!/^\d+(?:\.\d{1,2})?$/.test(value) || !Number.isFinite(Number(value)) || Number(value) <= 0)) {
      return NextResponse.json({ error: "Enter a positive package price." }, { status: 400 });
    }
  }

  const key = contentPrefix + page.id;
  const value = JSON.stringify(body.values);
  const conflict = () => NextResponse.json(
    { error: "This page was updated elsewhere. Reload before saving again." },
    { status: 409 }
  );
  try {
    if (body.revision === null) {
      await prisma.setting.create({ data: { key, value, description: "Website content for " + page.title } });
    } else {
      const updated = await prisma.setting.updateMany({ where: { key, value: body.revision }, data: { value } });
      if (!updated.count) return conflict();
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return conflict();
    return NextResponse.json({ error: "Could not save website content." }, { status: 500 });
  }

  revalidateTag(contentTag);
  revalidatePath("/", "layout");
  await logAudit({
    userId: user.userId,
    userName: user.name,
    action: "UPDATE",
    module: "CMS",
    recordId: page.id,
    details: { page: page.title },
  });
  return NextResponse.json({ revision: value });
}
