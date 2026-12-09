import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const campaigns = await prisma.campaign.findMany({
    where: { status: "ACTIVE" },
    select: { id: true, slug: true, title: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ campaigns });
}
