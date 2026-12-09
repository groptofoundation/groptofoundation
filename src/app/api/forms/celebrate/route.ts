import { readPublicForm } from "@/lib/public-form";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

export async function POST(req: Request) {
  try {
    const body = await readPublicForm(req, ["name", "email", "phone", "occasion", "preferredDate", "packageChosen", "customMessage"]);
    if (!body) return NextResponse.json({ error: "Please enter valid form details." }, { status: 400 });
    const {
      name,
      email,
      phone,
      occasion,
      preferredDate,
      packageChosen,
      customMessage,
    } = body;

    if (!name || !email || !phone || !packageChosen) {
      return NextResponse.json(
        { error: "Name, email, phone, and package selection are required." },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      // 1. Find or create Contact in CRM
      const contact = await tx.contact.upsert({
        where: { email: email.toLowerCase() },
        update: {},
        create: {
          name: name.trim(),
          email: email.toLowerCase().trim(),
          phone: phone.trim(),
          type: "DONOR",
          notes: `Celebrate with Us enquiry: ${occasion} on ${preferredDate} (${packageChosen})`,
        },
      });

      // 2. Create CRM Lead in Pipeline
      const lead = await tx.crmLead.create({
        data: {
          contactId: contact.id,
          title: `Celebration Sponsorship: ${name} (${occasion})`,
          source: "WEBSITE_FORM",
          stage: "NEW",
          priority: "HIGH",
          notes: `Occasion: ${occasion}. Preferred Date: ${preferredDate}. Package: ${packageChosen}. Message: ${customMessage}`,
        },
      });

      // 3. Log CRM activity
      await tx.crmActivity.create({
        data: {
          contactId: contact.id,
          leadId: lead.id,
          type: "NOTE",
          description: `Sponsorship request for ${occasion} on ${preferredDate}. Package: ${packageChosen}`,
          performedBy: "Celebrate With Us Form",
        },
      });
    });

    // 4. Audit Log
    await logAudit({
      userName: name,
      action: "CREATE",
      module: "DONATIONS",
      details: { occasion, preferredDate, packageChosen },
    });

    return NextResponse.json({
      success: true,
      message: "Celebration booking request submitted! Our community manager will confirm dates with you.",
    });
  } catch (error) {
    console.error("Celebrate form error:", error);
    return NextResponse.json(
      { error: "Failed to submit celebration request." },
      { status: 500 }
    );
  }
}

