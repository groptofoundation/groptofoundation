import { readPublicForm } from "@/lib/public-form";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

export async function POST(req: Request) {
  try {
    const body = await readPublicForm(req, ["name", "email", "phone", "subject", "message"]);
    if (!body) return NextResponse.json({ error: "Please enter valid form details." }, { status: 400 });
    const { name, email, phone, subject, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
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
          phone: phone?.trim() || null,
          type: "GENERAL_ENQUIRY",
          notes: `Contact form inquiry: ${subject || "General inquiry"}`,
        },
      });

      // 2. Create CRM Lead in Pipeline (PRD Section 13)
      const lead = await tx.crmLead.create({
        data: {
          contactId: contact.id,
          title: `Enquiry: ${subject || "General Inquiry"} - ${name}`,
          source: "CONTACT_PAGE",
          stage: "NEW",
          priority: "MEDIUM",
          notes: `Subject: ${subject}. Message: ${message}`,
        },
      });

      // 3. Log CRM activity
      await tx.crmActivity.create({
        data: {
          contactId: contact.id,
          leadId: lead.id,
          type: "EMAIL",
          description: `Contact form message received: "${message}"`,
          performedBy: "Contact Form",
        },
      });
    });

    // 4. Audit Log
    await logAudit({
      userName: name,
      action: "CREATE",
      module: "CRM",
      details: { subject, email },
    });

    return NextResponse.json({
      success: true,
      message: "Your message has been sent successfully. We will reply to your email shortly.",
    });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try again." },
      { status: 500 }
    );
  }
}

