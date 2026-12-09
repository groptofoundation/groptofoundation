import { canAccessAdminSection } from "@/lib/admin-access";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { generateSecureToken } from "@/lib/utils";
import { logAudit } from "@/lib/audit";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessAdminSection(user.roleName, "donations")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const donations = await prisma.donation.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        campaign: true,
        contact: true,
      },
    });

    return NextResponse.json({ donations });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch donations" }, { status: 500 });
  }
}

// Offline Donation Entry or Refund action (PRD Section 9)
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessAdminSection(user.roleName, "donations")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { action } = body;

    if (action === "OFFLINE_ENTRY") {
      const {
        amount,
        donorName,
        donorEmail,
        donorPhone,
        donorPan,
        campaignId,
        paymentMode, // OFFLINE_CASH, OFFLINE_CHEQUE, OFFLINE_BANK
        offlineProofUrl,
      } = body;

      const publicRef = generateSecureToken("GRP-DON");
      const receiptNumber = `REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

      // Find or create Contact in CRM
      let contact = await prisma.contact.findUnique({
        where: { email: donorEmail.toLowerCase().trim() },
      });
      if (!contact) {
        contact = await prisma.contact.create({
          data: {
            name: donorName.trim(),
            email: donorEmail.toLowerCase().trim(),
            phone: donorPhone.trim(),
            type: "DONOR",
          },
        });
      }

      const donation = await prisma.donation.create({
        data: {
          publicRef,
          campaignId: campaignId || null,
          contactId: contact.id,
          donorName: donorName.trim(),
          donorEmail: donorEmail.toLowerCase().trim(),
          donorPhone: donorPhone.trim(),
          donorPan: donorPan || null,
          amount: parseFloat(amount),
          status: "SUCCESSFUL", // Approved by maker/checker
          paymentMode: paymentMode || "OFFLINE_CHEQUE",
          offlineProofUrl: offlineProofUrl || null,
          offlineApproved: true,
          offlineApprovedBy: `${user.name} (${user.roleLabel})`,
          receiptNumber,
        },
      });

      await logAudit({
        userId: user.userId,
        userName: user.name,
        action: "CREATE",
        module: "DONATIONS",
        recordId: donation.id,
        details: { amount, donorName, paymentMode, publicRef },
      });

      return NextResponse.json({ success: true, donation });
    }

    if (action === "REFUND") {
      const { donationId, reason } = body;

      const donation = await prisma.donation.findUnique({
        where: { id: donationId },
      });

      if (!donation) {
        return NextResponse.json({ error: "Donation not found" }, { status: 404 });
      }

      const updated = await prisma.donation.update({
        where: { id: donationId },
        data: {
          status: "REFUNDED",
          refundReason: reason || "Donor requested cancellation",
          refundDate: new Date(),
        },
      });

      await logAudit({
        userId: user.userId,
        userName: user.name,
        action: "REFUND",
        module: "DONATIONS",
        recordId: donation.id,
        details: { amount: donation.amount, reason },
      });

      return NextResponse.json({ success: true, donation: updated });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Donation admin error:", error);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}

