import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: { token: string } }
) {
  try {
    const { token } = params;
    if (!token) {
      return NextResponse.json({ error: "Missing token" }, { status: 400 });
    }

    const certificate = await prisma.certificate.findUnique({
      where: { token: token.trim() },
    });

    if (!certificate) {
      return NextResponse.json(
        { found: false, error: "Invalid or unrecognized certificate token." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      found: true,
      certificate: {
        token: certificate.token,
        recipientName: certificate.recipientName,
        roleTitle: certificate.roleTitle,
        programmeName: certificate.programmeName,
        hoursServed: certificate.hoursServed,
        issueDate: certificate.issueDate,
        status: certificate.status, // ISSUED or REVOKED
        revokeReason: certificate.status === "REVOKED" ? certificate.revokeReason : null,
        issuedByName: certificate.issuedByName,
      },
    });
  } catch (error) {
    console.error("Certificate verify API error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

