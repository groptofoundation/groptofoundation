import { attemptVolunteerEmail, queueVolunteerEmail } from "@/lib/volunteer-email.mjs";
import { parseVolunteerCertificateDetails } from "@/lib/volunteer-certificate-details";
import { canAccessAdminSection } from "@/lib/admin-access";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessAdminSection(user.roleName, "volunteers")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");

  try {
    if (type === "opportunities") {
      const opportunities = await prisma.volunteerOpportunity.findMany({
        where: { status: "OPEN" },
      });
      return NextResponse.json({ opportunities });
    }

    const applications = await prisma.volunteerApplication.findMany({
      include: {
        opportunity: true,
        certificate: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ applications });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch volunteer applications" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessAdminSection(user.roleName, "volunteers")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json().catch(() => null) ?? {};
    const { applicationId, stage, hoursServed, notes } = body;
    const certificateDetails = parseVolunteerCertificateDetails(body);
    if (!certificateDetails.fields) return NextResponse.json({ error: certificateDetails.error }, { status: 400 });
    const stages = ["NEW", "SCREENING", "SHORTLISTED", "APPROVED", "REJECTED"];
    const hours = hoursServed === undefined ? undefined : Number(hoursServed);
    if (typeof applicationId !== "string" || !/^[a-f0-9]{24}$/i.test(applicationId)
      || (stage !== undefined && !stages.includes(stage))
      || (hours !== undefined && (!Number.isFinite(hours) || hours < 0))
      || (notes != null && typeof notes !== "string")) {
      return NextResponse.json({ error: "Invalid application update." }, { status: 400 });
    }

    const { updated, emailJob } = await prisma.$transaction(async (tx) => {
      const current = stage === "APPROVED" ? await tx.volunteerApplication.findUnique({
        where: { id: applicationId },
        select: { stage: true },
      }) : null;
      const updated = await tx.volunteerApplication.update({
        where: { id: applicationId },
        data: {
          stage,
          hoursServed: hours,
          notes,
          ...certificateDetails.fields,
        },
      });
      const emailJob = stage === "APPROVED" && current?.stage !== "APPROVED"
        ? await queueVolunteerEmail(tx, "APPLICATION_APPROVED", updated)
        : null;
      return { updated, emailJob };
    });
    if (emailJob) await attemptVolunteerEmail(prisma, emailJob.id);

    await logAudit({
      userId: user.userId,
      userName: user.name,
      action: "UPDATE",
      module: "VOLUNTEERS",
      recordId: applicationId,
      details: { stage, hoursServed, certificateDetailsUpdated: Object.keys(certificateDetails.fields).length > 0 },
    });

    return NextResponse.json({ success: true, application: updated });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to update application" }, { status: 500 });
  }
}

