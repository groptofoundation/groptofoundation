import { verifiedDonationFilter } from "@/lib/verified-donations";
import { canAccessAdminSection } from "@/lib/admin-access";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessAdminSection(user.roleName, "campaigns")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const rawCampaigns = await prisma.campaign.findMany({
      include: {
        donations: {
          where: verifiedDonationFilter,
          select: { amount: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const campaigns = rawCampaigns.map((camp) => {
      const verifiedRaised = camp.donations.reduce((acc, d) => acc + d.amount, 0);
      const progress = Math.min(Math.round((verifiedRaised / camp.goalAmount) * 100), 100);
      return {
        ...camp,
        verifiedRaised,
        progress,
      };
    });

    return NextResponse.json({ campaigns });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch campaigns" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessAdminSection(user.roleName, "campaigns")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { title, slug, category, description, story, goalAmount, image, useOfFunds } = body;

    const campaign = await prisma.campaign.create({
      data: {
        title,
        slug: slug.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        category,
        description,
        story: story || description,
        goalAmount: parseFloat(goalAmount),
        image: image || "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
        useOfFunds,
        status: "ACTIVE",
      },
    });

    await logAudit({
      userId: user.userId,
      userName: user.name,
      action: "CREATE",
      module: "CAMPAIGNS",
      recordId: campaign.id,
      details: { title, goalAmount },
    });

    return NextResponse.json({ success: true, campaign });
  } catch (error) {
    console.error("Create campaign error:", error);
    return NextResponse.json({ error: "Failed to create campaign" }, { status: 500 });
  }
}

