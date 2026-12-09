import { attemptVolunteerEmail, queueVolunteerEmail } from "@/lib/volunteer-email.mjs";
import { canAccessAdminSection } from "@/lib/admin-access";
import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateSecureToken } from "@/lib/utils";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessAdminSection(user.roleName, "certificates")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const certificates = await prisma.certificate.findMany({
      include: {
        application: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ certificates });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch certificates" }, { status: 500 });
  }
}

// Issue Certificate
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessAdminSection(user.roleName, "certificates")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json().catch(() => null);
    const { applicationId, recipientName, roleTitle, programmeName, hoursServed } = body ?? {};
    const hours = hoursServed == null || hoursServed === "" ? 24 : Number(hoursServed);
    if (typeof applicationId !== "string" || !/^[a-f0-9]{24}$/i.test(applicationId)
      || typeof recipientName !== "string" || !recipientName.trim()
      || !Number.isFinite(hours) || hours < 0) {
      return NextResponse.json({ error: "A valid application, recipient and service hours are required." }, { status: 400 });
    }

    // Generate unique, non-sequential token (PRD Section 10)
    const token = generateSecureToken("GRP-CRT");

    const { cert, emailJob } = await prisma.$transaction(async (tx) => {
      const application = await tx.volunteerApplication.update({
        where: { id: applicationId, stage: "APPROVED" },
        data: { hoursServed: hours },
        select: { id: true, applicantName: true, email: true },
      });
      const cert = await tx.certificate.create({
        data: {
          token,
          applicationId,
          recipientName: recipientName.trim(),
          roleTitle: roleTitle || "Community Volunteer",
          programmeName: programmeName || "Gropto Community Action",
          hoursServed: hours,
          status: "ISSUED",
          issuedByName: `${user.name} (${user.roleLabel})`,
        },
      });
      const emailJob = await queueVolunteerEmail(tx, "CERTIFICATE_ISSUED", application, cert.token);
      return { cert, emailJob };
    });
    await attemptVolunteerEmail(prisma, emailJob.id);

    await logAudit({
      userId: user.userId,
      userName: user.name,
      action: "CREATE",
      module: "VOLUNTEERS",
      recordId: cert.id,
      details: { token, recipientName, hoursServed },
    });

    return NextResponse.json({ success: true, certificate: cert });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") return NextResponse.json({ error: "Approve the volunteer application before issuing a certificate." }, { status: 409 });
      if (error.code === "P2002") return NextResponse.json({ error: "A certificate already exists for this application." }, { status: 409 });
    }
    console.error("Issue certificate error:", error);
    return NextResponse.json({ error: "Failed to issue certificate" }, { status: 500 });
  }
}

// Revoke Certificate
export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessAdminSection(user.roleName, "certificates")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { certificateId, reason } = await req.json();

    const cert = await prisma.certificate.update({
      where: { id: certificateId },
      data: {
        status: "REVOKED",
        revokeReason: reason || "Administrative compliance revocation",
        revokedAt: new Date(),
      },
    });

    await logAudit({
      userId: user.userId,
      userName: user.name,
      action: "STATUS_CHANGE",
      module: "VOLUNTEERS",
      recordId: certificateId,
      details: { action: "REVOKE", token: cert.token, reason },
    });

    return NextResponse.json({ success: true, certificate: cert });
  } catch (error) {
    return NextResponse.json({ error: "Failed to revoke certificate" }, { status: 500 });
  }
}

