import { canAccessAdminSection } from "@/lib/admin-access";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessAdminSection(user.roleName, "crm")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const leads = await prisma.crmLead.findMany({
      include: {
        contact: true,
        owner: { select: { id: true, name: true } },
        activities: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const contacts = await prisma.contact.findMany({
      include: {
        donations: true,
        leads: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ leads, contacts });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch CRM data" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canAccessAdminSection(user.roleName, "crm")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { leadId, stage, notes } = body;

    const existingLead = await prisma.crmLead.findUnique({
      where: { id: leadId },
    });

    if (!existingLead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const updated = await prisma.crmLead.update({
      where: { id: leadId },
      data: {
        stage: stage || existingLead.stage,
        notes: notes !== undefined ? notes : existingLead.notes,
      },
    });

    // Log activity
    await prisma.crmActivity.create({
      data: {
        contactId: existingLead.contactId,
        leadId: existingLead.id,
        type: "STATUS_CHANGE",
        description: `Lead moved from ${existingLead.stage} to ${stage} by ${user.name}`,
        performedBy: user.name,
      },
    });

    await logAudit({
      userId: user.userId,
      userName: user.name,
      action: "STATUS_CHANGE",
      module: "CRM",
      recordId: leadId,
      details: { from: existingLead.stage, to: stage },
    });

    return NextResponse.json({ success: true, lead: updated });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}

