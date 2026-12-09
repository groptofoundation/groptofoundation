import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getSiteConfig } from "@/lib/site-config";
import { revalidatePath, revalidateTag } from "next/cache";
import { announcementKey, contentTag } from "@/lib/website-content";

const CMS_ROLES = ["SUPER_ADMIN", "CONTENT_MANAGER", "OPERATIONS_ADMIN"];
const CMS_OR_FINANCE_ROLES = ["SUPER_ADMIN", "CONTENT_MANAGER", "OPERATIONS_ADMIN", "FINANCE_MANAGER"];

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!CMS_OR_FINANCE_ROLES.includes(user.roleName)) {
    return NextResponse.json({ error: "Forbidden: Admin CMS access required" }, { status: 403 });
  }

  try {
    const [programmes, locations, testimonials, siteConfig, announcementSetting] = await Promise.all([
      prisma.programme.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.location.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } }),
      getSiteConfig(),
      prisma.setting.findUnique({ where: { key: announcementKey } }),
    ]);

    return NextResponse.json({
      programmes,
      locations,
      testimonials,
      announcement: announcementSetting?.value ?? "",
      socialLinks: siteConfig.socialLinks,
      workMedia: siteConfig.workMedia,
      donationInfo: siteConfig.donationInfo,
      contactInfo: siteConfig.contactInfo,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to load CMS data" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { type, data } = body;

    if (type === "DONATION_INFO") {
      if (!CMS_OR_FINANCE_ROLES.includes(user.roleName)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      await prisma.setting.upsert({
        where: { key: "SITE_DONATION_INFO" },
        update: { value: JSON.stringify(data) },
        create: {
          key: "SITE_DONATION_INFO",
          value: JSON.stringify(data),
          description: "Public donation instructions, payment details, and placement",
        },
      });
      await logAudit({
        userId: user.userId,
        userName: user.name,
        action: "UPDATE",
        module: "CMS",
        recordId: "SITE_DONATION_INFO",
        details: { headline: data.headline, placements: data.placements },
      });
      return NextResponse.json({ success: true });
    }

    if (!CMS_ROLES.includes(user.roleName)) {
      return NextResponse.json({ error: "Forbidden: Content management access required" }, { status: 403 });
    }

    if (type === "SOCIAL_LINKS") {
      await prisma.setting.upsert({
        where: { key: "SITE_SOCIAL_LINKS" },
        update: { value: JSON.stringify(data) },
        create: {
          key: "SITE_SOCIAL_LINKS",
          value: JSON.stringify(data),
          description: "Managed social media links and placement settings",
        },
      });
      await logAudit({
        userId: user.userId,
        userName: user.name,
        action: "UPDATE",
        module: "CMS",
        recordId: "SITE_SOCIAL_LINKS",
        details: { count: Array.isArray(data) ? data.length : 0 },
      });
      return NextResponse.json({ success: true });
    }

    if (type === "WORK_MEDIA") {
      await prisma.setting.upsert({
        where: { key: "SITE_WORK_MEDIA" },
        update: { value: JSON.stringify(data) },
        create: {
          key: "SITE_WORK_MEDIA",
          value: JSON.stringify(data),
          description: "Social work photos & videos with captions and page placements",
        },
      });
      await logAudit({
        userId: user.userId,
        userName: user.name,
        action: "UPDATE",
        module: "CMS",
        recordId: "SITE_WORK_MEDIA",
        details: { count: Array.isArray(data) ? data.length : 0 },
      });
      return NextResponse.json({ success: true });
    }

    if (type === "CONTACT_INFO") {
      const pairs = [
        { key: "office_address", value: String(data.officeAddress || "") },
        { key: "contact_phone", value: String(data.phone || "") },
        { key: "contact_whatsapp", value: String(data.phone || "") },
        { key: "contact_email", value: String(data.email || "") },
      ];
      for (const item of pairs) {
        await prisma.setting.upsert({
          where: { key: item.key },
          update: { value: item.value },
          create: { key: item.key, value: item.value },
        });
      }
      await logAudit({
        userId: user.userId,
        userName: user.name,
        action: "UPDATE",
        module: "CMS",
        recordId: "SITE_CONTACT_INFO",
        details: data,
      });
      return NextResponse.json({ success: true });
    }

    if (type === "PROGRAMME") {
      const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const programme = await prisma.programme.create({
        data: {
          title: data.title,
          slug,
          category: data.category || "Education",
          tagline: data.tagline || "",
          description: data.description || "",
          image: data.image || "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
          status: data.status || "PUBLISHED",
          featured: Boolean(data.featured),
        },
      });

      await logAudit({
        userId: user.userId,
        userName: user.name,
        action: "CREATE",
        module: "CMS",
        recordId: programme.id,
        details: { title: data.title },
      });

      return NextResponse.json({ success: true, item: programme });
    }

    if (type === "LOCATION") {
      const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const location = await prisma.location.create({
        data: {
          name: data.name,
          slug,
          state: data.state || "",
          address: data.address || "",
          phone: data.phone || "+91 98765 43210",
          email: data.email || "info@groptofoundation.org",
          leadPerson: data.leadPerson || "Chapter Lead",
          isActive: true,
        },
      });

      await logAudit({
        userId: user.userId,
        userName: user.name,
        action: "CREATE",
        module: "CMS",
        recordId: location.id,
        details: { name: data.name },
      });

      return NextResponse.json({ success: true, item: location });
    }

    if (type === "TESTIMONIAL") {
      const testimonial = await prisma.testimonial.create({
        data: {
          reviewerName: data.reviewerName,
          roleOrTitle: data.roleOrTitle || "Supporter",
          reviewText: data.reviewText,
          rating: Number(data.rating) || 5,
          source: data.source || "Direct",
          isApproved: true,
        },
      });

      await logAudit({
        userId: user.userId,
        userName: user.name,
        action: "CREATE",
        module: "CMS",
        recordId: testimonial.id,
        details: { reviewerName: data.reviewerName },
      });

      return NextResponse.json({ success: true, item: testimonial });
    }

    if (type === "ANNOUNCEMENT") {
      await prisma.setting.upsert({
        where: { key: announcementKey },
        update: { value: data.text },
        create: { key: announcementKey, value: data.text, description: "Website Top Marquee" },
      });
      revalidateTag(contentTag);
      revalidatePath("/", "layout");

      await logAudit({
        userId: user.userId,
        userName: user.name,
        action: "UPDATE",
        module: "CMS",
        recordId: "MARQUEE_ANNOUNCEMENT",
        details: { text: data.text },
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid CMS type" }, { status: 400 });
  } catch (error: any) {
    console.error("CMS POST error:", error);
    return NextResponse.json({ error: error.message || "Operation failed" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!CMS_ROLES.includes(user.roleName)) {
    return NextResponse.json({ error: "Forbidden: Content management access required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { type, id, data } = body;

    if (type === "PROGRAMME") {
      const updated = await prisma.programme.update({
        where: { id },
        data: {
          title: data.title,
          category: data.category,
          status: data.status,
          description: data.description,
        },
      });
      return NextResponse.json({ success: true, item: updated });
    }

    if (type === "LOCATION") {
      const updated = await prisma.location.update({
        where: { id },
        data: {
          name: data.name,
          state: data.state,
          address: data.address,
          leadPerson: data.leadPerson,
          isActive: data.isActive,
        },
      });
      return NextResponse.json({ success: true, item: updated });
    }

    if (type === "TESTIMONIAL") {
      const updated = await prisma.testimonial.update({
        where: { id },
        data: {
          isApproved: data.isApproved,
          reviewerName: data.reviewerName,
          roleOrTitle: data.roleOrTitle,
          reviewText: data.reviewText,
        },
      });
      return NextResponse.json({ success: true, item: updated });
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Update failed" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!CMS_ROLES.includes(user.roleName)) {
    return NextResponse.json({ error: "Forbidden: Content management access required" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const id = searchParams.get("id");

    if (!id || !type) return NextResponse.json({ error: "Missing parameters" }, { status: 400 });

    if (type === "PROGRAMME") {
      await prisma.programme.delete({ where: { id } });
    } else if (type === "LOCATION") {
      await prisma.location.delete({ where: { id } });
    } else if (type === "TESTIMONIAL") {
      await prisma.testimonial.delete({ where: { id } });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Delete failed" }, { status: 500 });
  }
}

